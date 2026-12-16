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
    <p>VPS 能访问生图站，你就能通过酒馆出图，手机或电脑不用开梯子。</p>
    <p>打开酒馆目录下的 <code>config.yaml</code>，使用 Luker 默认 Docker 部署时打开 <code>config/config.yaml</code>。</p>
    <p>把代发开关改为 <code>enableCorsProxy: true</code>，保存并重启酒馆。只用酒馆原生普通生图可跳过。</p>
    <p><b>酒馆有密码怎么办？</b></p>
    <p><b>在酒馆页面里登录</b>，保留原密码即可。</p>
    <p><b>进酒馆前浏览器先弹出账号密码框</b>，会和生图密钥冲突。即使打开上面的开关，V5、精准参考或 Vibe 也可能发不出去。</p>
    <ol>
      <li>在同一文件里，若 <code>basicAuthMode</code> 为 <code>true</code>，先设 <code>enableUserAccounts: true</code>，保存并重启。</li>
      <li>给所有启用的酒馆账号设好密码，确认能用账号登录，再设 <code>basicAuthMode: false</code>，保存并重启。</li>
    </ol>
    <p>若弹窗来自反向代理，需在反向代理里更换登录方式。</p>
    <p>仅在酒馆限可信用户登录、代理已限制访问内网时开启通用代发。</p>
    <p><b>回到星绘</b>，选好 NAI 连接和「仅酒馆代发」。提示补填密钥时填生图站的密钥，再点「试画样图」。</p>
    {choose('server')}
    <details>
      <summary>我用 TRT 或电脑本地酒馆</summary>
      <p>推荐「仅浏览器直连」。填好密钥，用手机或电脑自己的网络生图。平时用 NAI 要开梯子，生图时也要开。</p>
      <p>肉身在国外、可以直连 NAI 生图的玩家，也可以按上面的步骤用本地酒馆代发。</p>
      {choose('direct')}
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
