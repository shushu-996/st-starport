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
    <p>保留这个弹窗时，V5、精准参考和 Vibe 编码所需的生图密钥会和弹窗登录冲突。建议选「仅浏览器直连」，用本机网络生图。</p>
    <p>普通生图仍可用酒馆原生代发。在酒馆页面里登录的账号密码也可以保留。</p>
    {choose('direct')}
    <p><b>3. 我的酒馆只有自己能访问，想关闭弹窗密码，怎么用 VPS 代发？</b></p>
    <p><b>关闭后会失去这层密码保护。</b>请先确认即使没有弹窗，也只有你自己能访问酒馆，例如已用防火墙限制为自己的设备或 IP。公网能直接打开酒馆的话，请保留弹窗，选浏览器直连。</p>
    <ol>
      <li>打开 VPS 上酒馆目录里的 <code>config.yaml</code>。Luker 默认 Docker 部署用 <code>config/config.yaml</code>。</li>
      <li>如果弹窗由酒馆开启，把 <code>basicAuthMode</code> 改为 <code>basicAuthMode: false</code>。没有弹窗就跳过这一步。若弹窗由反向代理提供，改酒馆配置不会关掉它。</li>
      <li>限制代理访问内网后，把代发开关改为 <code>enableCorsProxy: true</code>，保存并重启酒馆。</li>
      <li>回到星绘，选好 NAI 连接和「仅酒馆代发」。提示补填密钥时填生图站的密钥，再点「试画样图」。</li>
    </ol>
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
        {astra ? 'Astra 代发说明' : '一般选浏览器直连 · VPS 教程'}<span aria-hidden="true">?</span>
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
