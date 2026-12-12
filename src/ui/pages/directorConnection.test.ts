import { describe, expect, it } from 'vitest';
import { matchDirectorEntry } from './directorConnection';

const primary = {id:'A',name:'Primary',url:'https://example.org/v1',source:'custom',model:'one',group:'',apiKey:'',secretId:'a',updatedAt:0};
const secondary = {...primary,id:'B',name:'Secondary',secretId:'b'};
const draft = {name:secondary.name,url:secondary.url,model:secondary.model,key:'second'};

describe('星绘移动端编辑导演渠道',()=>{
  it('相同 URL 和模型的不同连接只能打开所选渠道',()=>{
    expect(matchDirectorEntry(draft,[primary,secondary])?.id).toBe('B');
    expect(matchDirectorEntry(draft,[secondary,primary])?.id).toBe('B');
    expect(matchDirectorEntry(draft,[primary])).toBeUndefined();
  });
  it('同名多条、明文密钥不符或没有来源时只编辑私有副本',()=>{
    expect(matchDirectorEntry(draft,[{...primary,name:draft.name},secondary])).toBeUndefined();
    expect(matchDirectorEntry(draft,[{...secondary,apiKey:'other'}])).toBeUndefined();
    expect(matchDirectorEntry({...draft,name:''},[{...secondary,name:''}])).toBeUndefined();
  });
  it('明确的来源 ID 优先于同名渠道，连接被删后不误认重建的同名连接',()=>{
    const duplicate = {...secondary,name:'Secondary (2)',id:'C'};
    const linked = {...draft,name:duplicate.name,vaultEntryId:'B'};
    expect(matchDirectorEntry(linked,[duplicate,secondary])?.id).toBe('B');
    expect(matchDirectorEntry(linked,[duplicate])).toBeUndefined();
  });
  it('官方直连按选用时实际带入的地址匹配',()=>{
    const official={...secondary,source:'openai',url:''};
    expect(matchDirectorEntry({...draft,url:'https://api.openai.com/v1'},[official])).toBe(official);
  });
});
