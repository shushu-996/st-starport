import { useEffect, useState } from 'preact/hooks';
import { activeVoiceCatalog, ttsTick } from '../../tools/tts/engine';

/** 设备列表常在页面打开后才就绪。按稳定 ID 恢复，不在列表尚空时重写用户偏好。 */
export function useVoiceCatalog(avatar?: string) {
  void ttsTick.value;
  const [, refresh] = useState(0);
  const catalog = activeVoiceCatalog(avatar);
  const listen = catalog.cfg.provider === 'browser' && catalog.supported;
  useEffect(() => {
    if (!listen) return;
    const synth = window.speechSynthesis;
    const onChange = () => refresh(v => v + 1);
    synth.addEventListener?.('voiceschanged', onChange);
    // 首次读取和注册事件之间也可能刚好加载完。
    onChange();
    return () => synth.removeEventListener?.('voiceschanged', onChange);
  }, [listen]);
  return catalog;
}
