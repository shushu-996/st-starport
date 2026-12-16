import { describe, expect, it } from 'vitest';
import { simulate } from './mvu';

const base = {
  schema: "const Schema=z.object({好感:z.number().int().min(0).max(100),背包:z.array(z.string()),属性:z.record(z.string(),z.number()),_标记:z.boolean().default(false)}); $(()=>registerMvuSchema(Schema));",
  initial: 'stat_data:\n  好感: 0\n  背包: [信]\n  属性: {a/b: 1}',
  rules: '变量更新规则:\n  好感:\n    type: number\n    check: [信守承诺]',
  patch: '[{"op":"delta","path":"/好感","value":1}]',
};
describe('MVU 草稿隔离试跑',()=>{
  it('解开 stat_data、应用默认值并连续执行 100 轮',()=>{
    const r=simulate({input:base,rounds:100});
    expect(r.before._标记).toBe(false);
    expect(r.after.好感).toBe(100);
    expect(r.changes).toEqual(['/好感  0 → 100']);
    expect(r.warnings).toEqual([]);
  });
  it('整批失败不覆盖上次结果，定位轮次与路径',()=>{
    const current=simulate({input:base,rounds:64}).after;
    expect(()=>simulate({input:base,current,rounds:100})).toThrow(/第 37 轮.*好感/);
    expect(current.好感).toBe(64);
  });
  it('试跑回复提取补丁、转义、移动与删除',()=>{
    const patch='正文<UpdateVariable><Analysis>检查</Analysis><JSONPatch>'+JSON.stringify([
      {op:'insert',path:'/背包/-',value:'花'}, {op:'move',from:'/背包/1',to:'/背包/0'},
      {op:'remove',path:'/背包/1'}, {op:'replace',path:'/属性/a~1b',value:9},
    ])+'</JSONPatch></UpdateVariable>';
    const r=simulate({input:{...base,patch},rounds:1});
    expect(r.after.背包).toEqual(['花']);
    expect(r.after.属性).toEqual({'a/b':9});
  });
  it('旧版 set、add、insert、remove 与连续接续',()=>{
    const patch="_.set('好感',0,12); _.add('好感',-3); _.insert('背包','雨伞'); _.remove('背包[0]');";
    const current=simulate({input:{...base,patch},rounds:1}).after;
    expect(current.背包).toEqual(['雨伞']);
    expect(simulate({input:base,current,rounds:1}).after.好感).toBe(10);
  });
  it('不执行自定义脚本和动态参数',()=>{
    expect(()=>simulate({input:{...base,schema:'const Schema = z.object({x:z.number().transform(x=>x)})'},rounds:0})).toThrow(/transform/);
    expect(()=>simulate({input:{...base,patch:"_.set('好感',getValue())"},rounds:1})).toThrow(/字面量/);
  });
  it('无效初值、无效更新、只读变量和数组越界',()=>{
    expect(()=>simulate({input:{...base,initial:'好感: -1'},rounds:0})).toThrow(/好感/);
    for(const path of ['/_标记','/不存在','/背包/5']) {
      const patch=JSON.stringify([{op:'replace',path,value:0}]);
      expect(()=>simulate({input:{...base,patch},rounds:1})).toThrow(path);
    }
  });
  it('规则检查区分未知路径、类型错误和空 check',()=>{
    const r=simulate({input:{...base,rules:'好感: {type: string, check: []}\n生命: {check: [受伤]}'},rounds:0});
    expect(r.warnings).toHaveLength(3);
  });
});

it('仅按显式声明限幅，支持回复内的旧版更新片段',()=>{
  const schema='z.object({好感:z.coerce.number().transform(n=>_.clamp(n,-10,10))})';
  const patch="角色回复<UpdateVariable><Analysis>分析</Analysis>_.add('好感',15);</UpdateVariable>";
  expect(simulate({input:{schema,patch,initial:'好感: 0',rules:''},rounds:1}).after.好感).toBe(10);
});
