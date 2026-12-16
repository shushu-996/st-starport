import { useId, useState } from 'preact/hooks';
import { naiTransportNames, type NaiTransport } from '../core/naiTransport';
import { updateIllustConfig } from '../tools/illust/engine';

function NaiTransportHelp({ id, value }: { id: string; value: NaiTransport }) {
  const choose = (mode: NaiTransport) => <button type="button" class="stn-btn stn-btn-small"
    disabled={mode === value} onClick={() => updateIllustConfig({ naiTransport: mode })}>
    {mode === value ? '已选用' : '使用'}「{naiTransportNames[mode]}」
  </button>;
  return <aside class="stm-nai-help" id={id} aria-label="NAI 发送方式说明">
    <b>你用的是哪种酒馆？</b>
    <p>用 TRT 或电脑本地酒馆，推荐「仅浏览器直连」。填好密钥，用手机或电脑自己的网络生图。平时用 NAI 要开梯子，生图时也要开。</p>
    {choose('direct')}
    <details>
      <summary>我用 VPS，或在国外，想让酒馆代发</summary>
      <p>VPS 能访问生图站、你能打开酒馆，就可以让 VPS 代发，手机或电脑不用开梯子。肉身在国外、可以直连 NAI 生图的玩家，也可以用本地酒馆代发。</p>
      <ol>
        <li>在星绘选 NovelAI，点「选择 NAI 副 API」选好连接，或直接填写站点和密钥。</li>
        <li>选「仅酒馆代发」。看到「补填密钥」时，填入生图站的密钥。</li>
        <li>点「试画样图」，能出图就设置好了。</li>
      </ol>
      {choose('server')}
    </details>
    <details>
      <summary>我想让星绘自动选</summary>
      <p>优先由酒馆代发。酒馆没开代发时，星绘会用本机网络生图。两种方式都想用，请在星绘填好密钥。</p>
      {choose('auto')}
    </details>
    <details>
      <summary>我是管理员，怎么开启 VPS 代发？</summary>
      <p>酒馆原生生图可以直接用。要代发 V5、精准参考、Vibe 或其他站点的请求，再按以下步骤设置。</p>
      <ol>
        <li>确认 VPS 能访问生图站，酒馆只允许可信用户登录，代理已限制访问内网。</li>
        <li>打开酒馆正在使用的 <code>config.yaml</code>，找到 <code>enableCorsProxy</code>，改为 <code>enableCorsProxy: true</code>，保存并重启酒馆。</li>
        <li>回到星绘，选「仅酒馆代发」，点「试画样图」。</li>
      </ol>
      <p>如果打开酒馆时浏览器先弹出账号密码框，HTTP Basic 登录可能占用生图密钥的位置。保留登录保护，改用酒馆账号登录后再试。</p>
    </details>
  </aside>;
}

export function NaiTransportSelect({ value, mobile = false }: { value: NaiTransport; mobile?: boolean }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const fieldId = mobile ? 'sp-nai-mode' : id;
  const helpId = id + '-help';
  const fields = <>
    <div class={mobile ? 'stm-nai-mode-head' : 'stn-field-head stm-nai-mode-head'}>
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
