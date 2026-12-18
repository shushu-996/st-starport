import { SearchField } from './SearchField';
import { useEffect, useRef, useState } from 'preact/hooks';
import { mountNativeExtensionSettings, type ExtSettingsMountSession } from '../core/extSettingsMount';

export function ExtensionSettingsHost({
  focusTarget,
  onFocusHandled,
}: {
  focusTarget?: string | HTMLElement | null;
  onFocusHandled?: () => void;
}) {
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const sessionRef = useRef<ExtSettingsMountSession | null>(null);
  const [query, setQuery] = useState('');
  const [matchCount, setMatchCount] = useState<number | null>(null);

  useEffect(() => {
    if (!leftRef.current || !rightRef.current) return;
    const session = mountNativeExtensionSettings(leftRef.current, rightRef.current);
    sessionRef.current = session;
    setMatchCount(session.filter(''));
    return () => {
      session.restore();
      sessionRef.current = null;
    };
  }, []);

  useEffect(() => {
    const session = sessionRef.current;
    if (!session) return;
    setMatchCount(session.filter(query));
  }, [query]);

  useEffect(() => {
    if (!focusTarget || !sessionRef.current) return;
    setQuery('');
    sessionRef.current.filter('');
    const el = sessionRef.current.expandTarget(focusTarget);
    onFocusHandled?.();
    if (el) {
      setTimeout(() => {
        el.scrollIntoView({ block: 'start', behavior: 'smooth' });
        el.classList.remove('stn-flash');
        void el.offsetWidth;
        el.classList.add('stn-flash');
        setTimeout(() => el.classList.remove('stn-flash'), 1600);
      }, 140);
    }
  }, [focusTarget]);

  return (
    <div class="stm-ext-settings-host">
      <div data-stn-part="tools" class="stm-ext-settings-toolbar">
        <SearchField type="search"
          class="text_pole stn-input"
          placeholder="搜索扩展功能设置（如：酒馆助手、总结、向量、正则、快速回复）…"
          value={query}
          onSearch={setQuery}
        />
        {query.trim() && matchCount !== null && (
          <small class="stn-muted">匹配 {matchCount} 项</small>
        )}
      </div>
      {query.trim() && matchCount === 0 && (
        <div class="stn-empty">没有名称匹配「{query.trim()}」的已启用扩展面板。</div>
      )}
      <div class="stm-ext-settings-cols">
        <div ref={leftRef} class="stm-ext-settings-col" />
        <div ref={rightRef} class="stm-ext-settings-col" />
      </div>
    </div>
  );
}
