import { afterEach, expect, it, vi } from 'vitest';
import { keyboardEdge, watchPaperKeyboard } from './paperKeyboard';

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

it('uses the visible bottom without subtracting the keyboard twice', () => {
  expect(keyboardEdge(844, 395, 31, 1)).toBe(426);
  expect(keyboardEdge(844, 395, -7, 1)).toBe(395);
  expect(keyboardEdge(844, 395, 470, 1)).toBe(844);
  expect(keyboardEdge(395, 395, 0, 1)).toBeNull();
  expect(keyboardEdge(844, 800, 0, 1)).toBeNull();
  expect(keyboardEdge(844, 395, 0, 1.5)).toBeNull();
  expect(keyboardEdge(844, 0, 0, 1)).toBeNull();
  expect(keyboardEdge(844, NaN, 0, 1)).toBeNull();
});

function setup(gap=0) {
  vi.useFakeTimers();
  const style=()=>{
    const data=new Map<string,string>();
    return {getPropertyValue:(name:string)=>data.get(name),setProperty:(name:string,v:string)=>data.set(name,v),
      removeProperty:(name:string)=>data.delete(name)};
  };
  const shell={style:style()};
  const editor=Object.assign(new EventTarget(),{style:style(),closest:()=>shell});
  const vv=Object.assign(new EventTarget(),{height:844,offsetTop:0,scale:1});
  const win=Object.assign(new EventTarget(),{visualViewport:vv,innerHeight:844,scrollY:0,setTimeout,clearTimeout});
  const chat=Object.assign(new EventTarget(),{lastElementChild:{},isConnected:true,clientHeight:700,
    scrollHeight:5200,scrollTop:4500-gap,scrollTo:vi.fn(({top})=>{chat.scrollTop=top;})});
  vi.stubGlobal('window',win);
  vi.stubGlobal('document',{activeElement:null});
  vi.stubGlobal('requestAnimationFrame',(fn:()=>void)=>setTimeout(fn,16));
  vi.stubGlobal('cancelAnimationFrame',clearTimeout);
  let resize=()=>{};
  vi.stubGlobal('ResizeObserver',class {
    constructor(private callback: ResizeObserverCallback){}
    observe(){resize=()=>this.callback([],this as unknown as ResizeObserver);}
    disconnect(){resize=()=>{};}
  });
  const cleanup=watchPaperKeyboard(editor as unknown as HTMLTextAreaElement,chat as unknown as HTMLElement)!;
  const focus=()=>editor.dispatchEvent(new Event('focus'));
  const blur=()=>editor.dispatchEvent(new Event('blur'));
  const height=(h:number)=>{chat.clientHeight=h;resize();};
  focus();
  return {editor,chat,vv,shell,win,focus,blur,height,cleanup};
}

it('keeps the last line visible only while the reader has not taken over',()=>{
  const {chat,height,cleanup}=setup();
  height(400);
  expect(chat.scrollTop).toBe(4800);
  height(300);
  expect(chat.scrollTop).toBe(4900);
  chat.dispatchEvent(new Event('touchstart'));
  height(200);
  expect(chat.scrollTo).toHaveBeenCalledTimes(2);
  cleanup();
});

it('leaves history, host-managed alignment and a new conversation alone',()=>{
  const reading=setup(500);
  reading.height(380);
  expect(reading.chat.scrollTo).not.toHaveBeenCalled();
  reading.cleanup();
  const pinned=setup();
  pinned.chat.scrollTop=4800;
  pinned.height(400);
  pinned.chat.lastElementChild={};
  pinned.height(290);
  expect(pinned.chat.scrollTo).not.toHaveBeenCalled();
  pinned.cleanup();
});

it('tracks a panned viewport, handles back without blur and stops on theme changes',()=>{
  const {vv,shell,editor,blur,focus,cleanup}=setup();
  function update(h:number) {
    vv.height=h;vv.offsetTop=31;
    vv.dispatchEvent(new Event('resize'));vv.dispatchEvent(new Event('scroll'));
    vi.advanceTimersByTime(20);
  }
  const edge=()=>shell.style.getPropertyValue('--stn-ime-bottom');
  update(395);
  expect(edge()).toBe('426px');
  expect(editor.style.getPropertyValue('--stn-ime-limit')).toBe('158px');
  update(844);
  expect(edge()).toBeUndefined();
  blur();focus();update(390);vi.advanceTimersByTime(400);
  expect(edge()).toBe('421px');
  blur();vi.advanceTimersByTime(400);
  expect(edge()).toBeUndefined();
  focus();update(375);cleanup();update(300);
  expect(edge()).toBeUndefined();
  expect(editor.style.getPropertyValue('--stn-ime-limit')).toBeUndefined();
  expect(vi.getTimerCount()).toBe(0);
});
