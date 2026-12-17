import { lukerNaiV5 } from '../core/naiTransport';
import { useId, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { usesAstraNai, naiTransportNames, type NaiTransport } from '../core/naiTransport';
import { updateIllustConfig } from '../tools/illust/engine';

function NaiTransportHelp({ id, value }: { id: string; value: NaiTransport }) {
  const choose = (mode: NaiTransport) => <button type="button" class="stn-btn stn-btn-small"
    disabled={mode === value} onClick={() => updateIllustConfig({ naiTransport: mode })}>
    {mode === value ? '已选用' : '使用'}「{naiTransportNames[mode]}」
  </button>;
  return <aside class="stm-nai-help" id={id} aria-label="NAI 发送方式说明">
    <b>1. VPS 代发有什么好处？</b>
    <p>只要 VPS 能直接访问生图站并成功代发，手机和电脑就不用开梯子也能生图。</p>
    <b>2. 打开酒馆时，浏览器先弹出账号和密码框怎么办？</b>
    <p>{lukerNaiV5.value ? '已识别支持 V5 的 Luker。使用酒馆已保存的 NovelAI 密钥，选「仅酒馆代发」即可使用 V5 和精准参考，保留登录弹窗。' : '尚未识别到支持 V5 的 Luker。普通生图可用酒馆原生代发，V5 和精准参考可更新 Luker 后重试，或填入密钥使用浏览器直连。'}</p>
    <p>支持新版 Luker 代发时，V4.5 可在生图时由酒馆编码并缓存 Vibe。V5 不支持 Vibe。通用代理与弹窗登录冲突时，请保留登录保护，使用浏览器直连。</p>
    {choose('direct')}
    {choose('server')}
    <details>
      <summary>我用 TRT 或电脑本地酒馆</summary>
      <p>推荐「仅浏览器直连」。填好密钥，用手机或电脑自己的网络生图。平时用 NAI 要开梯子，生图时也要开。</p>
      <p>肉身在国外、可以直连 NAI 生图的玩家，也可以按上面的步骤用本地酒馆代发。</p>
    </details>
    <details>
      <summary>我想让星绘自动选</summary>
      <p>优先由酒馆代发。酒馆没开代发时，星绘会用本机网络生图。两种方式都想用，请在星绘填好密钥。</p>
      {choose('auto')}
    </details>
  </aside>;
}

export function NaiTransportSelect({ value, mobile = false }: { value: NaiTransport; mobile?: boolean }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const fieldId = mobile ? 'sp-nai-mode' : id;
  const helpId = id + '-help';
  const header = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (open) header.current?.scrollIntoView({ block: 'start', inline: 'nearest' });
  }, [open]);
  const astra = usesAstraNai({ naiTransport: 'server' });
  const fields = <>
    <div ref={header} class={mobile ? 'stm-nai-mode-head' : 'stn-field-head stm-nai-mode-head'}>
      <label class={mobile ? undefined : 'stn-field-label'} for={fieldId}>NAI 发送方式</label>
      <button type="button" class="stn-linkbtn stm-nai-help-button" aria-label="NAI 发送方式帮助"
        aria-expanded={open} aria-controls={open ? helpId : undefined} onClick={() => setOpen(!open)}>
        {astra ? 'Astra 代发说明' : 'VPS 代发说明'}<span aria-hidden="true">?</span>
      </button>
    </div>
    <select class="text_pole stn-select" id={fieldId} aria-label="NAI 发送方式" value={value}
      onChange={e => updateIllustConfig({ naiTransport: e.currentTarget.value as NaiTransport })}>
      {Object.entries(naiTransportNames).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
    </select>
  </>;
  return <>
    {mobile ? fields : <div class="stn-field">{fields}</div>}
    {open && (astra
      ? <aside class="stm-nai-help" id={helpId} aria-label="NAI 发送方式说明">
          选择「自动」或「仅酒馆代发」时，Astra 会用当前连接代发 V5、精准参考和 Vibe。要用本机网络，请选「仅浏览器直连」。
        </aside>
      : <NaiTransportHelp id={helpId} value={value} />)}
  </>;
}
