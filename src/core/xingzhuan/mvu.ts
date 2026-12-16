import { parse, type Node } from 'acorn';
import { parse as yaml } from 'yaml';
import { z } from 'zod';

export interface MvuDraft { schema: string; initial: string; rules: string; patch: string }
export type State = Record<string, unknown>;
export interface Simulation { input: MvuDraft; current?: State; rounds: number }
export interface SimulationResult { before: State; after: State; changes: string[]; warnings: string[] }

function fail(message: string): never { throw new Error(message); }
function object(v: unknown): v is State { return !!v && typeof v === 'object' && !Array.isArray(v); }
function name(n: Node): string {
  if (n.type === 'Identifier') return (n as import('acorn').Identifier).name;
  return fail('需要普通名称，位置 ' + n.start);
}
function literal(n: Node): unknown {
  if (n.type === 'Literal') {
    const value = (n as import('acorn').Literal).value;
    if (value === null || ['string','number','boolean'].includes(typeof value)) return value;
  }
  if (n.type === 'UnaryExpression') {
    const u = n as import('acorn').UnaryExpression;
    const value = literal(u.argument);
    if (u.operator === '-' && typeof value === 'number') return -value;
  }
  if (n.type === 'ArrayExpression') return (n as import('acorn').ArrayExpression).elements.map(e => e ? literal(e) : fail('数组不能留空位'));
  if (n.type === 'ObjectExpression') return fields(n, literal);
  return fail('此处仅支持字面量，位置 ' + n.start);
}
function fields(n: Node, read: (node: Node) => unknown) {
  return Object.fromEntries((n as import('acorn').ObjectExpression).properties.map(p => {
    if (p.type !== 'Property' || p.computed || p.kind !== 'init') return fail('不支持动态字段，位置 ' + p.start);
    const key = p.key.type === 'Literal' ? String(p.key.value) : name(p.key);
    if (key === '__proto__') fail('不支持字段 ' + key);
    return [key,read(p.value)];
  }));
}

const program = (text: string) => parse(text.trim().replace(/^\x60{3}\w*\s*|\s*\x60{3}$/g,''), { ecmaVersion:'latest',sourceType:'module' }).body;

// 只解释声明式 Zod 调用，绝不运行卡片脚本、导入或注册回调。
function schemaFor(text: string): z.ZodType {
  const definitions = new Map<string,z.ZodType>();
  function read(n: Node): unknown {
    if (n.type === 'ObjectExpression') return fields(n,read);
    if (n.type === 'Identifier' && definitions.has(name(n))) return definitions.get(name(n));
    if (n.type !== 'CallExpression') return literal(n);
    const call = n as import('acorn').CallExpression;
    const method = call.callee;
    if (method.type !== 'MemberExpression' || method.computed) return fail('仅支持 Zod 调用，位置 ' + n.start);
    const key = name(method.property);
    const parent = method.object;
    const root = parent.type === 'Identifier' && parent.name === 'z';
    const coerce = parent.type === 'MemberExpression' && !parent.computed && name(parent.object)==='z' && name(parent.property)==='coerce';
    const target = root ? z : coerce ? z.coerce : read(parent);
    if (key==='transform' && target instanceof z.ZodNumber) {
      const arrow=call.arguments[0];
      if (call.arguments.length!==1 || arrow?.type!=='ArrowFunctionExpression' || arrow.params.length!==1 ||
          arrow.body.type!=='CallExpression' || arrow.body.callee.type!=='MemberExpression' ||
          arrow.body.callee.computed || name(arrow.body.callee.object)!=='_' ||
          name(arrow.body.callee.property)!=='clamp' || arrow.body.arguments.length!==3 ||
          name(arrow.body.arguments[0])!==name(arrow.params[0]))
        fail('transform 仅支持 n => _.clamp(n, 最小值, 最大值)');
      const min=literal(arrow.body.arguments[1]), max=literal(arrow.body.arguments[2]);
      if (typeof min!=='number' || typeof max!=='number' || min>max) fail('clamp 上下限无效');
      return target.transform(n=>Math.min(max,Math.max(min,n)));
    }
    const allowed = root ? ['object','strictObject','string','number','boolean','array','record','literal','enum','union','null','int']
      : coerce ? ['number','string','boolean'] : ['min','max','int','positive','nonnegative','optional','nullable','default','prefault','describe','array','finite','trim','length'];
    if (!allowed.includes(key) || (!root && !coerce && !(target instanceof z.ZodType)))
      return fail('不支持 .' + key + '，位置 ' + n.start);
    const args = call.arguments.map(read);
    if (root && key === 'record' && args.length === 1) args.unshift(z.string());
    const fn = Reflect.get(target as object,key);
    if (typeof fn !== 'function') return fail('字段类型不支持 .' + key);
    const result = Reflect.apply(fn,target,args);
    return root && key === 'object' ? (result as z.ZodObject).strict() : result;
  }
  let schema: unknown;
  for (const statement of program(text)) {
    const node = statement.type === 'ExportNamedDeclaration' ? statement.declaration : statement;
    if (node?.type === 'VariableDeclaration') {
      for (const d of node.declarations) {
        if (!d.init) fail('变量声明缺少初值');
        const result = read(d.init);
        if (!(result instanceof z.ZodType)) fail('只支持 Zod 类型声明');
        definitions.set(name(d.id),result);
      }
    } else if (node?.type === 'ExpressionStatement') {
      const e = node.expression;
      if (e.type === 'CallExpression' && e.callee.type === 'Identifier' && ['$','registerMvuSchema'].includes(e.callee.name)) continue;
      schema = read(e);
    } else if (node?.type !== 'ImportDeclaration' && node?.type !== 'EmptyStatement') fail('不支持该结构声明');
  }
  schema = definitions.get('Schema') ?? schema;
  if (!(schema instanceof z.ZodType)) fail('请填写 z.object(...) 或 const Schema = ...');
  return schema;
}

type Op = { op: string; path: string[]; value?: unknown; from?: string[] };
function pathOf(raw: unknown, legacy=false): string[] {
  if (typeof raw !== 'string' || !raw || (!legacy && !raw.startsWith('/'))) fail('无效路径 ' + String(raw));
  const path = raw.startsWith('/') ? raw.slice(1).split('/').map(k=>k.replaceAll('~1','/').replaceAll('~0','~'))
    : raw.replace(/\[(\d+)\]/g,'.$1').split('.');
  if (path[0] === 'stat_data') path.shift();
  if (!path.length || path.some(k=>!k || k.startsWith('_') || k==='constructor' || k==='prototype'))
    fail('只读或无效路径 ' + raw);
  return path;
}
function commands(text: string): Op[] {
  const blocks = [...text.matchAll(/<JSONPatch>\s*([\s\S]*?)\s*<\/JSONPatch>/gi)];
  const updates=[...text.matchAll(/<UpdateVariable>([\s\S]*?)<\/UpdateVariable>/gi)];
  if (!blocks.length && updates.length) return updates.flatMap(m=>commands(m[1]));
  const chunks = blocks.length ? blocks.map(m=>m[1]) : [text.replace(/<Analysis>[\s\S]*?<\/Analysis>/gi,'').replace(/<\/?UpdateVariable>/gi,'')];
  return chunks.flatMap(chunk=>{
    const source = chunk.trim().replace(/^\x60{3}\w*\s*|\s*\x60{3}$/g,'');
    if (source.startsWith('[')) {
      const rows: unknown[] = JSON.parse(source);
      return rows.map((r,i)=>{
        if (!object(r) || typeof r.op !== 'string') return fail('第 '+(i+1)+' 条操作格式错误');
        return {op:r.op, path:pathOf(r.op==='move' ? r.to ?? r.path : r.path), value:r.value,
          from:r.op==='move' ? pathOf(r.from) : undefined};
      });
    }
    return program(source).map(stmt=>{
      if (stmt.type!=='ExpressionStatement' || stmt.expression.type!=='CallExpression') return fail('需要 JSONPatch 或 _.set 等更新指令');
      const call=stmt.expression, m=call.callee;
      if (m.type!=='MemberExpression' || m.computed || name(m.object)!=='_') return fail('只支持 MVU 更新指令');
      const op=name(m.property), args=call.arguments.map(literal);
      const path=pathOf(args[0],true);
      if(op==='set' && [2,3].includes(args.length)) return {op:'replace',path,value:args.at(-1)};
      if(op==='add' && args.length===2) return {op:'delta',path,value:args[1]};
      if(['insert','assign'].includes(op) && [2,3].includes(args.length))
        return {op:'insert',path:pathOf('/'+[...path,args.length===3 ? String(args[1]) : '-'].map(k=>k.replaceAll('~','~0').replaceAll('/','~1')).join('/')),value:args.at(-1)};
      if(['remove','delete'].includes(op) && args.length===1) return {op:'remove',path};
      return fail('不支持的操作或参数数量 _.'+op);
    });
  });
}

function apply(root: State, op: Op): unknown {
  const path = op.path;
  let node: unknown = root;
  for(const key of path.slice(0,-1)) {
    if (!node || typeof node!=='object' || !Object.hasOwn(node,key)) fail('找不到父路径 '+key);
    node=(node as State)[key];
  }
  const key=path.at(-1)!;
  if (!object(node) && !Array.isArray(node)) fail('父节点无法写入');
  const insert=['insert','add','move'].includes(op.op);
  const target=node as State;
  const exists=Object.hasOwn(node,key);
  if(!insert && !exists) fail('路径不存在');
  if(Array.isArray(node) && !(insert && key==='-') && (!/^(0|[1-9]\d*)$/.test(key) || Number(key)>node.length)) fail('数组下标越界');
  const old=target[key];
  if(op.op==='remove') {
    if(Array.isArray(node)) node.splice(Number(key),1);
    else delete target[key];
    return old;
  }
  if(op.value===undefined) fail('缺少 value');
  if(op.op==='delta') {
    if(typeof old!=='number' || typeof op.value!=='number') fail('增量和原值必须为数字');
    target[key]=old+op.value;
  } else if(insert && Array.isArray(node)) node.splice(key==='-' ? node.length : Number(key),0,op.value);
  else if(insert || op.op==='replace') target[key]=op.value;
  else fail('未知操作 '+op.op);
}

function checkRules(text:string, state: State): string[] {
  if(!text.trim()) return [];
  const rules: unknown=yaml(text);
  if(!object(rules)) fail('更新规则需要 YAML 对象');
  const warnings:string[]=[];
  function walk(rule: unknown, data: unknown, path:string) {
    if(!object(rule)) return fail('规则应按变量层级填写 '+path);
    if(Object.hasOwn(rule,'check') || Object.hasOwn(rule,'type')) {
      if(!rule.check || (Array.isArray(rule.check) && !rule.check.length)) warnings.push(path+' 缺少 check');
      if(['number','boolean','string'].includes(String(rule.type)) && typeof data!==rule.type) warnings.push(path+' 类型不匹配');
      return;
    }
    for(const [key,child] of Object.entries(rule)) {
      const label=path+'/'+key;
      if(!data || typeof data!=='object' || !Object.hasOwn(data,key)) warnings.push(label+' 未在初值中找到');
      else walk(child,(data as State)[key],label);
    }
  }
  walk(rules['变量更新规则'] ?? rules,state,'');
  return warnings;
}

export function simulate({input,current,rounds}: Simulation): SimulationResult {
  const schema=schemaFor(input.schema);
  function validate(value:unknown):State {
    const result=schema.safeParse(value);
    if(!result.success) fail(result.error.issues.map(i=>'/'+i.path.join('/')+' '+i.message).join('；'));
    if(!object(result.data)) fail('变量根节点必须为对象');
    return result.data;
  }
  const raw:unknown=yaml(input.initial);
  const initial=validate(object(raw) && Object.hasOwn(raw,'stat_data') ? raw.stat_data : raw);
  const warnings=checkRules(input.rules,initial);
  const before=current ? validate(current) : initial;
  let after=structuredClone(before);
  const ops=rounds ? commands(input.patch) : [];
  if(rounds && !ops.length) fail('请填写更新指令');
  for(let i=1;i<=rounds;i++) {
    for(const [idx,op] of ops.entries()) {
      try {
        const value=op.from ? apply(after,{op:'remove',path:op.from}) : structuredClone(op.value);
        apply(after,{...op,value});
      } catch(err) { fail('第 '+i+' 轮第 '+(idx+1)+' 条 /'+op.path.join('/')+' · '+String(err)); }
    }
    try { after=validate(after); }
    catch(err) { fail('第 '+i+' 轮 · '+String(err)); }
  }
  const changes:string[]=[];
  function diff(a:unknown,b:unknown,path:string) {
    if(a===b) return;
    if(a && b && typeof a==='object' && typeof b==='object') {
      for(const key of new Set([...Object.keys(a),...Object.keys(b)])) diff((a as State)[key],(b as State)[key],path+'/'+key);
    } else changes.push(path+'  '+(JSON.stringify(a) ?? '未设置')+' → '+(JSON.stringify(b) ?? '已删除'));
  }
  diff(before,after,'');
  return {before,after,changes,warnings};
}
