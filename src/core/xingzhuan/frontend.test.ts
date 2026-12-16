import { it, expect } from 'vitest';
import { renderFrontend } from './frontend';

const render = (template:string) => renderFrontend({template,message:'<小雨>',state:{好感:0,在场:false,背包:['伞','茶']}});
it('状态栏读取 0、false 和数组，保留 EJS 逻辑', async()=>{
  const r=await render("<% if (!stat_data.在场) { %><%= getvar('stat_data.好感') %><% } %><% for(const v of stat_data.背包){ %><%= v %><% } %>");
  expect(r).toEqual({html:'0伞茶',missing:[]});
});
it('消息接口与当前变量共用同一次模拟数据',async()=>{
  const r=await render("<%= getChatMessages(getCurrentMessageId())[0].message %><%= _.get(Mvu.getMvuData(),'stat_data.背包[1]') %>");
  expect(r.html).toBe('&lt;小雨&gt;茶');
  expect(r.missing).toEqual([]);
});
it('只标记实际访问的缺失字段并去重，支持默认值',async()=>{
  const r=await render("<%= getvar('stat_data.天气',{defaults:'阴'}) %><%= stat_data.天气 %><% if(false){ %><%= stat_data.雨 %><% } %>");
  expect(r).toEqual({html:'阴',missing:['stat_data.天气']});
});
it('深层缺失时保留路径和出错行',async()=>{
  const r=await render('第一行\n<%= stat_data.主角.年龄 %>');
  expect(r.error).toContain('preview.ejs:2');
  expect(r.missing).toEqual(['stat_data.主角']);
});
it('语法错误后下一次仍可正常运行，各次无共享变量',async()=>{
  expect((await render('<% if ( %>')).error).toBeTruthy();
  await render('<% stat_data.好感=9 %>');
  expect((await render('<%= stat_data.好感 %>')).html).toBe('0');
});
it('失控循环会被中断，之后仍可继续渲染',async()=>{
  await expect(render('<% while(true){} %>')).rejects.toMatchObject({message:'interrupted'});
  expect((await render('<%= stat_data.好感 %>')).html).toBe('0');
});
it('缺失的数组元素标出具体下标，未读取的分支不告警',async()=>{
  const r=await render("<%= _.has(getVariables(),'stat_data.背包[3]') %>");
  expect(r).toEqual({html:'false',missing:['stat_data.背包.3']});
});
it('方括号带点字段、嵌套路径与不存在的楼层',async()=>{
  const r=await renderFrontend({state:{人:{'a.b':2}},message:'本楼',
    template:`<%= _.get(stat_data.人,'["a.b"]') %>/<%= _.get(stat_data.人,'未设',0) %>/<%= getChatMessages(10).length %>`});
  expect(r).toEqual({html:'2/0/0',missing:['stat_data.人.未设']});
});
