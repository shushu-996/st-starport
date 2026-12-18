import { useId, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { detectLukerNai, naiHostCheck, lukerNaiV5, usesAstraNai, naiTransportNames, type NaiTransport } from '../core/naiTransport';
import { updateIllustConfig } from '../tools/illust/engine';

function NaiTransportHelp({ id, value }: { id: string; value: NaiTransport }) {
  const choose = (mode: NaiTransport) => <button type="button" class="stn-btn stn-btn-small"
    disabled={mode === value} onClick={() => updateIllustConfig({ naiTransport: mode })}>
    {mode === value ? '已选用' : '使用'}「{naiTransportNames[mode]}」
  </button>;
  const astra = usesAstraNai({ naiTransport: 'server' });
  const check = naiHostCheck.value;
  const supported = check.state === 'luker' && lukerNaiV5.value;
  return <aside class="stm-nai-help" id={id} aria-label="NAI 发送方式说明">
    <b>本地酒馆推荐先用「仅浏览器直连」。</b>
    <p>使用原版酒馆、TRT 或本机/本地 Luker 时，在星绘填写 NAI 密钥，无需开启酒馆的明文密钥设置。</p>
    <p><b>平时访问 NovelAI 需要开梯子，直连生图时也要在当前设备上开。</b> 能直接访问就不用开。</p>
    {choose('direct')}
    {astra ? <details open>
      <summary>用 Astra 代发</summary>
      <p>选择「自动」或「仅酒馆代发」时，Astra 会用当前连接代发生图请求。V5 不支持 Vibe，V4.5 可选精准参考或 Vibe。</p>
      {choose('server')}
    </details> : <details open={check.state === 'luker' || check.state === 'failed' || value === 'server'}>
      <summary>用 Luker 代发（VPS）</summary>
      <b>使用完整的 NAI 原生代发，请先将 Luker 更新到最新开发版。</b>
      <p aria-live="polite">
        {check.state === 'checking' ? '正在读取酒馆版本…'
          : check.state === 'failed' ? '这次检测失败，请重新检测。'
          : supported ? '已识别支持完整代发的 Luker。'
          : check.state === 'luker' && check.protocol === 'unknown' ? '暂时无法确认当前酒馆是否支持完整代发。'
          : '未检测到所需接口，当前不支持完整代发。'}
        {check.state === 'luker' && <><br/>Luker {check.version}{check.revision && <> · 提交 <code>{check.revision}</code></>}</>}
      </p>
      {check.state !== 'checking' && <button data-stn-intent="check" type="button" class="stn-linkbtn" onClick={()=>void detectLukerNai()}>重新检测版本</button>}
      <p>版本检测仅供参考。即使无法确认的情况下，本机LUKER也可能支持VPS代发。总之想使用本功能，一定要更新到Luker最新的开发版！更新后请重启酒馆并刷新页面。Docker 用户请拉取最新 <code>:dev</code> 镜像并重建容器。</p>
      <ol>
        <li>确认运行 Luker 的设备能访问 NovelAI，在酒馆保存 NovelAI 密钥。</li>
        <li>在星绘选择酒馆已保存的 NAI 连接，或使用官方地址并留空独立密钥。</li>
        <li>选择「仅酒馆代发」。手机或电脑只需能访问酒馆。</li>
      </ol>
      <p><b>无需开启明文密钥或通用代理。</b> 保留登录弹窗即可，<code>allowKeysExposure</code> 和 <code>enableCorsProxy</code> 均可保持关闭。</p>
      {choose('server')}
    </details>}
    <details>
      <summary>自动模式什么时候会直连？</summary>
      <p>酒馆优先。明确无法代发时，若浏览器有可用密钥且能访问生图站，星绘可自动改用直连。只在酒馆保存密钥时，浏览器未必能直连。</p>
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
      <button type="button" class="stn-linkbtn stm-nai-help-button" aria-label="NAI 代发说明"
        aria-expanded={open} aria-controls={open ? helpId : undefined} onClick={() => setOpen(!open)}>
        代发说明<span aria-hidden="true">?</span>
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
