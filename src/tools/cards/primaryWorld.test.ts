import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { loaded, settings, type Any } from '../../st/st';

let cards: typeof import('./cards');
const original = { name: '原稿', entries: [{ keys: ['森林'], content: '保留' }] };
const makeCard = (avatar: string) => ({ avatar, name: '同名', data: {
  name: '同名', extensions: { world: '旧书', other: 1 }, character_book: structuredClone(original),
} });
let room: Any;
beforeEach(async () => {
  room = { characters:[makeCard('current.png'),makeCard('other.png')], characterId:0, chat:[], chatMetadata:{},
    extensionSettings:{}, getRequestHeaders:()=>({}), saveSettingsDebounced:vi.fn() };
  vi.stubGlobal('window',{ SillyTavern:{getContext:()=>room}, addEventListener:vi.fn() });
  vi.stubGlobal('document',{ getElementById:()=>null, querySelector:()=>null, querySelectorAll:()=>[], addEventListener:vi.fn() });
  vi.stubGlobal('fetch',vi.fn(async()=>new Response('OK')));
  loaded.worldInfo={ world_names:['新书','其他'], world_info:{charLore:[{name:'other',extraBooks:['新书','其他']}]},
    selected_world_info:['全局'], loadWorldInfo:async()=>({entries:{}}) };
  cards=await import('./cards');
},15000);
afterEach(()=>{ loaded.worldInfo=undefined; vi.unstubAllGlobals(); });

it('从未打开的同名卡解绑，不动聊天、卡内原稿、附加书或全局书，自动导入不会绑回',async()=>{
  const target=room.characters[1];
  target.shallow=true;
  room.unshallowCharacter=vi.fn(async(i:number)=>{room.characters[i].shallow=false;});
  expect(await cards.setPrimaryWorld('other.png','旧书','')).toBe(true);
  expect(room.unshallowCharacter).toHaveBeenCalledWith(1);
  expect(JSON.parse(String(vi.mocked(fetch).mock.calls[0][1]?.body))).toEqual({avatar:'other.png',data:{extensions:{world:''}}});
  expect(room.characters[0]).toEqual(makeCard('current.png'));
  expect(room.characterId).toBe(0);
  expect(target.data.character_book).toEqual(original);
  expect(cards.cardInfo(target).world).toMatchObject({state:'detached',name:'',extra:['新书','其他']});
  expect(cards.cardsMissingWorld().map(c=>c.avatar)).not.toContain(target.avatar);
  expect(loaded.worldInfo?.selected_world_info).toEqual(['全局']);
  expect(await cards.setPrimaryWorld('other.png','','新书')).toBe(true);
  expect(settings().cards[target.avatar]?.worldDetached).toBeFalsy();
  expect(cards.cardInfo(target).world).toMatchObject({state:'ok',name:'新书',extra:['其他']});
  expect(target.data.character_book).toEqual(original);
});

it('保存失败或记录已过期时不移除附加书，不修改绑定',async()=>{
  vi.mocked(fetch).mockResolvedValueOnce(new Response(null,{status:409}));
  expect(await cards.setPrimaryWorld('other.png','旧书','新书')).toBe(false);
  expect(await cards.setPrimaryWorld('other.png','过期','新书')).toBe(false);
  expect(await cards.setPrimaryWorld('other.png','旧书','不存在')).toBe(false);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(cards.cardInfo(room.characters[1]).world).toMatchObject({name:'旧书',extra:['新书','其他']});
});

it('首次绑定无原稿的卡时保留嵌入副本的行为，单次写入',async()=>{
  delete room.characters[1].data.character_book;
  room.characters[1].data.extensions.world='';
  expect(await cards.setPrimaryWorld('other.png','','新书')).toBe(true);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(room.characters[1].data.character_book).toEqual({name:'新书',entries:[]});
});

it('Luker 当前角色使用宿主确认的绑定结果',async()=>{
  vi.stubGlobal('Luker',{});
  const write=vi.fn(async(name:string,char:Any)=>{char.data.extensions.world=name;return true;});
  loaded.worldInfo!.charUpdatePrimaryWorld=write;
  expect(await cards.setPrimaryWorld('current.png','旧书','新书')).toBe(true);
  expect(write).toHaveBeenCalledWith('新书',room.characters[0]);
  expect(fetch).not.toHaveBeenCalled();
});
