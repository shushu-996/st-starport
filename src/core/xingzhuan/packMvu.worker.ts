import {packMvu} from './packMvu';
import {renderFrontend} from './frontend';
import type {XingZhuanDraft} from './cardModel';

self.onmessage=async ({data}:MessageEvent<XingZhuanDraft>)=>{
  try {
    const card=packMvu(data);
    const template=data.frontend?.status;
    if(template?.trim()) {
      if(/<script\b/i.test(template)) throw Error('状态栏包含页面脚本。请改用静态 HTML 或同步 EJS。');
      const initial=card.worldbook.entries.find(e=>e.comment==='[initvar]变量初始化勿开')!;
      const r=await renderFrontend({template,state:JSON.parse(initial.content),message:card.greetings.firstMes});
      if(r.error) throw Error(r.error);
      if(r.missing.length) throw Error('初始状态缺少变量：'+r.missing.join('、'));
    }
    self.postMessage({card});
  }catch(err){
    self.postMessage({error:err && typeof err==='object' && 'message' in err ? String(err.message) : String(err)});
  }
};
