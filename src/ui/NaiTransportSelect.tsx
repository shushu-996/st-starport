import { naiTransportNames, type NaiTransport } from '../core/naiTransport';
import { updateIllustConfig } from '../tools/illust/engine';

const hints = {
  auto: '优先由酒馆发送。代理未开启或明确拒收时改用浏览器直连。超时、断线不会重发。',
  server: '只通过酒馆发送。V5、多图参考和自定义站点需要酒馆开启通用代理（enableCorsProxy）。',
  direct: '用当前设备的网络访问生图站点，保留参考图分包上传。请在星绘填写密钥。',
};

export function NaiTransportSelect({ value, mobile = false }: { value: NaiTransport; mobile?: boolean }) {
  const select = <select class="text_pole stn-select" id={mobile ? 'sp-nai-mode' : undefined}
    aria-label="NAI 发送方式" value={value}
    onChange={e => updateIllustConfig({ naiTransport: e.currentTarget.value as NaiTransport })}>
    {Object.entries(naiTransportNames).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
  </select>;
  const help = <small class="stn-muted">{hints[value]}</small>;
  return mobile ? <>{select}{help}</> : <label class="stn-field">
    <span class="stn-field-head"><span class="stn-field-label">NAI 发送方式</span></span>
    {select}{help}
  </label>;
}
