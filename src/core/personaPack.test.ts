import { it,expect } from 'vitest';
import { personaPack } from './personaPack';
import { detectJson } from './importKind';

it('recognizes a wardrobe pack and preserves avatar, nested groups and shared assets',()=>{
  const pack={format:'st-persona-wardrobe-share-pack',version:1,rotationImages:[{name:'one'}],
    personas:[{name:'甲',avatarDataUri:'data:image/png;base64,AAAA',profile:{groups:['古代/公主','收藏']}}]};
  expect(detectJson(pack)).toBe('persona');
  expect(personaPack(pack)).toEqual(pack);
});
it('accepts native User JSON without inheriting old card links or the default identity',()=>{
  const pack={personas:{a:'用户',b:'用户'},persona_descriptions:{a:{description:'示例',title:'标题',connections:[{id:'old'}]}},default_persona:'a'};
  expect(detectJson(pack)).toBe('persona');
  const data=personaPack(pack);
  expect(data?.personas).toHaveLength(2);
  expect(data?.personas[0]).toMatchObject({name:'用户',description:'示例',title:'标题'});
  expect(JSON.stringify(data)).not.toContain('old');
  expect(data).not.toHaveProperty('default_persona');
  expect(personaPack({personas:[null]})).toBeNull();
});
