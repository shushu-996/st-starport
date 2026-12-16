import { useId, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { naiTransportNames, type NaiTransport } from '../core/naiTransport';
import { updateIllustConfig } from '../tools/illust/engine';

function NaiTransportHelp({ id, value }: { id: string; value: NaiTransport }) {
  const choose = (mode: NaiTransport) => <button type="button" class="stn-btn stn-btn-small"
    disabled={mode === value} onClick={() => updateIllustConfig({ naiTransport: mode })}>
    {mode === value ? '已选用' : '使用'}「{naiTransportNames[mode]}」
  </button>;
  return <aside class="stm-nai-help" id={id} aria-label="NAI 发送方式说明">
    <b>VPS 代发怎么开？</b>
    <p>先看酒馆怎么登录。VPS 能访问生图站、代发成功时，手机或电脑不用开梯子。</p>
    <p><b>进酒馆前，浏览器先弹出账号密码框</b></p>
    <p>保留密码框。普通生图可用酒馆原生代发。V5、精准参考或 Vibe 需要的密钥会和弹窗登录冲突，开下面的开关也解决不了。建议选「仅浏览器直连」，用本机网络生图。</p>
    {choose('direct')}
    <p><b>在酒馆页面里登录，怎么用 VPS 代发？</b></p>
    <p>保留原来的登录保护。只用酒馆原生普通生图可直接试画。</p>
    <p>要代发 V5、精准参考或 Vibe，先确认只有可信用户能访问酒馆，且已限制代理访问内网。</p>
    <p>打开酒馆目录下的 <code>config.yaml</code>（Luker 默认 Docker 部署用 <code>config/config.yaml</code>），把开关改为 <code>enableCorsProxy: true</code>，保存并重启酒馆。</p>
    <p>回到星绘，选好 NAI 连接和「仅酒馆代发」。提示补填密钥时填生图站的密钥，再点「试画样图」。</p>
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
  const fields = <>
    <div ref={header} class={mobile ? 'stm-nai-mode-head' : 'stn-field-head stm-nai-mode-head'}>
      <label class={mobile ? undefined : 'stn-field-label'} for={fieldId}>NAI 发送方式</label>
      <button type="button" class="stn-linkbtn stm-nai-help-button" aria-label="NAI 发送方式帮助"
        aria-expanded={open} aria-controls={open ? helpId : undefined} onClick={() => setOpen(!open)}>
        一般选浏览器直连 · VPS 教程<span aria-hidden="true">?</span>
      </button>
    </div>
    <select class="text_pole stn-select" id={fieldId} aria-label="NAI 发送方式" value={value}
      onChange={e => updateIllustConfig({ naiTransport: e.currentTarget.value as NaiTransport })}>
      {Object.entries(naiTransportNames).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
    </select>
  </>;
  return <>
    {mobile ? fields : <div class="stn-field">{fields}</div>}
    {open && <NaiTransportHelp id={helpId} value={value} />}
  </>;
}
