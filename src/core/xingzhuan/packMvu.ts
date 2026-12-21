/// <reference types="vite/client" />
import { parse } from 'acorn';
import ejs from 'ejs/ejs.min.js?raw';
import runtime from './previewRuntime.js?raw';
import frame from './statusFrame.js?raw';
import {createBlankRegexRule,createBlankWorldEntry,normalizeCardToDraft,projectDraftToCardJson,type XingZhuanDraft} from './cardModel';
import {simulate} from './mvu';

type Obj=Record<string,unknown>;
const marker='xz_mvu_v1';
const titles=['[initvar]变量初始化勿开','[mvu_update]变量更新规则','变量列表','[mvu_update]变量输出格式'];
const cdn='https://testingcf.jsdelivr.net/gh/';
const loader=cdn+'MagicalAstrogy/MagVarUpdate/artifact/bundle.js';
const helper=cdn+'StageDog/tavern_resource/dist/util/mvu_zod.js';

function registration(text:string) {
  const source=text.trim().replace(/^\x60{3}\w*\s*|\s*\x60{3}$/g,'');
  const declarations:string[]=[];
  for(const s of parse(source,{ecmaVersion:'latest',sourceType:'module'}).body) {
    const n=s.type==='ExportNamedDeclaration'?s.declaration:s;
    if(n?.type==='VariableDeclaration') declarations.push(source.slice(n.start,n.end)+';');
    if(n?.type==='ExpressionStatement'){
      const e=n.expression;
      if(e.type==='CallExpression' && e.callee.type==='Identifier') continue;
      declarations.push('const Schema = '+source.slice(e.start,e.end)+';');
    }
  }
  const code="import {registerMvuSchema} from '"+helper+"';\n"+declarations.join('\n')+'\n$(()=>registerMvuSchema(Schema));';
  parse(code,{ecmaVersion:'latest',sourceType:'module'});
  return code;
}

function statusHtml(template:string) {
  const encoded=(value:string)=>JSON.stringify(value).replaceAll('<','\\u003c').replaceAll('$','\\u0024').replaceAll('{','\\u007b').replaceAll('\x60','\\u0060');
  const source=ejs+'\n'+runtime+'\nself.onmessage=e=>self.postMessage(renderPreview(e.data));';
  return '\x60\x60\x60html\n<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\';worker-src blob:;script-src \'unsafe-inline\' \'unsafe-eval\';style-src \'unsafe-inline\';img-src data:;frame-src \'self\';base-uri \'none\'"><body style="margin:0;background:transparent"><output></output><iframe sandbox="" style="display:block;width:100%;height:240px;border:0;background:transparent"></iframe><script type="module">\nconst template='+encoded(template)+',source='+encoded(source)+';\n'+frame+'\n</script></body>\n\x60\x60\x60';
}

function attachScripts(ext:Obj,schema:string) {
  const th=ext.tavern_helper ??= {};
  if(!th || typeof th!=='object') throw Error('原卡酒馆助手格式不支持，已停止打包');
  let scripts:Obj[];
  if(Array.isArray(th)){
    let pair=th.find(p=>Array.isArray(p)&&p[0]==='scripts');
    if(!pair){pair=['scripts',[]];th.push(pair);}
    scripts=pair[1];
  } else scripts=((th as Obj).scripts ??= []) as Obj[];
  if(!Array.isArray(scripts)) throw Error('原卡脚本列表格式无效');
  const own=(name:string,content:string)=>{
    const old=scripts.find(s=>s[marker]===name);
    if(old) { old.content=content; return; }
    scripts.push({type:'script',name,content,enabled:true,id:crypto.randomUUID(),[marker]:name,
      info:'星撰 MVU',button:{enabled:false,buttons:[]},data:{}});
  };
  if(scripts.some(s=>!s[marker] && /\bregisterMvuSchema\s*\(/.test(String(s.content))))
    throw Error('原卡已有独立变量注册脚本，请先确认冲突，未覆盖原脚本。');
  const existing=scripts.find(s=>!s[marker] && String(s.content).includes('MagVarUpdate/artifact/bundle.js'));
  if(existing?.enabled===false) throw Error('原卡 MVU 加载器已停用，请先确认原配置。');
  if(!existing)
    own('MVU',"import '"+loader+"';");
  own('星撰 · 变量结构',registration(schema));
}

export function packMvu(draft:XingZhuanDraft):XingZhuanDraft {
  const input=draft.mvu;
  if(!input) throw Error('缺少变量结构和初值');
  const {after,warnings}=simulate({input,rounds:0});
  if(warnings.length) throw Error(warnings.join('；'));
  const status=draft.frontend?.status?.trim() ?? '';
  const entries=draft.worldbook.entries.filter(e=>!(e.raw?.extensions as Obj)?.[marker]);
  if(entries.some(e=>/^\[initvar\]/i.test(e.comment)||titles.includes(e.comment)))
    throw Error('原世界书已有 MVU 条目，请先处理冲突，未覆盖原条目。');
  let uid=draft.worldbook.entries.reduce((m,e)=>Math.max(m,e.uid),-1)+1;
  const texts=[
    JSON.stringify(after,null,2),input.rules,'<status_current_variable>\n{{format_message_variable::stat_data}}\n</status_current_variable>',
    '每次回复末尾输出 <UpdateVariable><JSONPatch>合法 JSON 数组</JSONPatch></UpdateVariable>。依照变量更新规则，路径从 / 开始，省略 stat_data，支持 replace、delta、insert、remove、move，无变化使用 []。'+(status?'在更新块之前另起一行输出 <StatusPlaceHolderImpl/>。':''),
  ];
  texts.forEach((content,i)=>{
    if(!content.trim()) return;
    entries.push({...createBlankWorldEntry(uid++),comment:titles[i],content,enabled:i!==0,
      mode:'always',order:14720,position:i?'at_depth':'before_char',depth:0,raw:{extensions:{[marker]:true}}});
  });
  const regexScripts=draft.regexScripts.filter(r=>!r.raw?.[marker]);
  if(regexScripts.some(r=>!r.disabled && /StatusPlaceHolderImpl|UpdateVariable/i.test(r.findRegex)))
    throw Error('原卡已有状态栏或变量清洗正则，未覆盖原配置。');
  const rule=(scriptName:string,findRegex:string,promptOnly:boolean,replaceString='')=>{
    regexScripts.push({...createBlankRegexRule(),scriptName,findRegex,promptOnly,markdownOnly:!promptOnly,replaceString,raw:{[marker]:true}});
  };
  const update='/<UpdateVariable>[\\s\\S]*?(?:<\\/UpdateVariable>|$)/gi';
  rule('星撰 · 清除提示中的更新',update,true);
  rule('星撰 · 隐藏更新',update,false);
  const tag='/<StatusPlaceHolderImpl\\s*\\/>/g';
  if(status) {
    rule('星撰 · 清除提示中的占位符',tag,true);
    rule('星撰 · 状态栏',tag,false,statusHtml(status));
  }
  const greet=(text:string)=>{
    const previous=draft.rawOriginal?.data as Obj | undefined;
    const old=((previous?.extensions as Obj | undefined)?.[marker] as Obj | undefined)?.status;
    if(!status && old) return text.replace(/\n\n<StatusPlaceHolderImpl\s*\/>$/,'');
    return status && text.trim() && !/<StatusPlaceHolderImpl\s*\/>/.test(text) ? text+'\n\n<StatusPlaceHolderImpl/>' : text;
  };
  const json=projectDraftToCardJson({...draft,worldbook:{...draft.worldbook,entries},regexScripts,
    greetings:{firstMes:greet(draft.greetings.firstMes),alternateGreetings:draft.greetings.alternateGreetings.map(greet)}},
    {forceCcv3:true});
  const ext=(json.data as Obj).extensions as Obj;
  attachScripts(ext,input.schema);
  ext[marker]={schema:input.schema,initial:input.initial,rules:input.rules,status};
  return normalizeCardToDraft(json);
}
