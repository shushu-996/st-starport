import { archiveVersion } from '../../tools/cards/cards';
import { useEffect, useState } from 'preact/hooks';
import { cardDirectorChoice, getIllustConfig, illustTick, resolveSubApiEndpoint, setCardDirectorChoice } from '../../tools/illust/engine';
import { apiLiveTick, apiVaultEntries, ensureApiVaultLoaded, getLiveApiState } from '../../tools/studio/apiVault';
import { missingShared, sharedUrl, vaultRef } from '../../tools/studio/sharedApi';
import { ApiChoices } from './StudioConnections';

/** 这里改的是当前角色的导演，不切换酒馆主连接，也不影响别的卡。 */
export function CardDirectorConnection({ avatar, onManage }: { avatar?: string; onManage: () => void }) {
  void illustTick.value;
  void archiveVersion.value;
  void apiLiveTick.value;
  const [open, setOpen] = useState(false);
  useEffect(() => { void ensureApiVaultLoaded(); }, []);
  useEffect(() => { setOpen(false); }, [avatar]);
  const cfg = getIllustConfig();
  const choice = cardDirectorChoice(avatar || '');
  const { model } = getLiveApiState();
  const main = '酒馆主连接' + (model ? ' · ' + model : '');
  const inherited = cfg.directorSource === 'st' ? main : resolveSubApiEndpoint('illust-custom')?.label;
  const label = choice ? choice === 'st-main' ? main : resolveSubApiEndpoint(choice)?.label : inherited;
  const pick = (id: string) => {
    if (avatar) { setCardDirectorChoice(avatar, id); archiveVersion.value++; }
    setOpen(false);
  };
  const connections = apiVaultEntries.value.filter(e => sharedUrl(e, 'director')).map(e => ({
    name: e.name, detail: [e.group, e.model || '默认模型'].filter(Boolean).join(' · '), select: () => pick(vaultRef(e)),
  }));
  const channels = (cfg.directorChannels || []).filter(ch => ch.url && (!ch.vaultRef || ch.modelOverride)).map(ch => ({
    name: ch.name, detail: ch.model || '默认模型', select: () => pick(ch.id),
  }));
  return <div style={{minWidth:0, display:'flex', alignItems:'center', gap:'8px', width:'100%'}}>
    <button type="button" class="stn-linkbtn" style={{minWidth:0, flex:'1 1 0', textAlign:'left', display:'grid', gap:'3px', whiteSpace:'normal'}}
      disabled={!avatar} aria-haspopup="dialog" onClick={()=>setOpen(true)}>
      <span>配图导演 · {choice ? '本卡单独选' : '跟随全局'} {avatar && '›'}</span>
      <small class="stn-muted" style={{overflowWrap:'anywhere'}}>{label || (choice || cfg.directorApiRef ? missingShared : '尚未选择副 API')}</small>
    </button>
    <button type="button" class="stn-linkbtn" style={{flexShrink:0}} onClick={onManage}>API 管理</button>
    {open && <ApiChoices title="本卡 · 配图导演" onClose={()=>setOpen(false)}
      footer={<button type="button" onClick={()=>{setOpen(false);onManage();}}>API 管理</button>}
      groups={[
        {label:'文字模型',items:[
          {name:'跟随全局', detail:inherited || '尚未选择副 API', select:()=>pick('')},
          {name:'跟随酒馆主连接', detail:main, select:()=>pick('st-main')},
        ]},
        {label:'已保存的副 API',items:connections},
        {label:'星绘独立渠道',items:channels},
      ]}>
      <small class="stn-muted">只改本卡的配图导演。选择副 API 后跟随连接库中的地址、认证和模型，不切换主聊天。</small>
    </ApiChoices>}
  </div>;
}
