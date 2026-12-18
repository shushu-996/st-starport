import type { ComponentChildren } from 'preact';
import { useMemo, useState } from 'preact/hooks';
import { normalizeRosterKeyName } from '../core/charRoster';
import { ctx, currentCharacter } from '../st/st';
import {
  activeCardScopeKey, getCardRosterEntries, getChatRosterEntries,
  illustTick, listCurrentChatGalleryIllustrations,
} from '../tools/illust/engine';
import { Section } from './pages/parts';
import './illustRosterMobile.css';

export type RosterTabChange = (tab: 'roster' | 'gallery') => void;

/** 本卡档案优先，同名的旧聊天档案只计一次。列表和页签共用这个口径。 */
export function cardRosterSnapshot(cardKey: string) {
  const seenCardKeys = new Set<string>();
  const dedupCardList = cardKey ? [...getCardRosterEntries(cardKey), ...getChatRosterEntries()].filter(entry => {
    const key = normalizeRosterKeyName(entry.name);
    if (!key || seenCardKeys.has(key)) return false;
    seenCardKeys.add(key);
    return true;
  }) : [];
  return { dedupCardList, seenCardKeys };
}

export function RosterGalleryTabs({ tab, onChange, count }: {
  tab: 'roster' | 'gallery';
  onChange: RosterTabChange;
  count: number;
}) {
  const c = ctx();
  const cardKey = currentCharacter() ? activeCardScopeKey() : '';
  // 已打开的一侧直接复用已读列表，另一侧按数据变更统计，不在搜索时反复扫描聊天或请求相册。
  const otherCount = useMemo(() => tab === 'roster'
    ? listCurrentChatGalleryIllustrations().length
    : cardRosterSnapshot(cardKey).dedupCardList.length,
    [tab, illustTick.value, c.chatId, c.chat, cardKey]);
  return (
    <div data-stn-part="segments" class="sp-rg-tabs" role="tablist" aria-label="角色与画廊">
      <button type="button" role="tab" aria-selected={tab === 'roster'} onClick={() => onChange('roster')}>
        本卡角色库 ({tab === 'roster' ? count : otherCount})
      </button>
      <button type="button" role="tab" aria-selected={tab === 'gallery'} onClick={() => onChange('gallery')} title="当前对话中的插图数">
        插图画廊 ({tab === 'gallery' ? count : otherCount})
      </button>
    </div>
  );
}

export function RosterGalleryCard({ title, summary, actions, children, collapsed, onToggle }: {
  title: string;
  summary: string;
  actions?: ComponentChildren;
  children: ComponentChildren;
  collapsed: boolean;
  onToggle: () => void;
}) {
  return (
    <section data-stn-part="card" class="sp-rg-card" aria-label={title}>
      <div data-stn-part="tools" class="sp-rg-heading">
        <button data-stn-part="fold-trigger" type="button" class="sp-rg-title" aria-expanded={!collapsed} onClick={onToggle}>
          <span aria-hidden="true">▸</span>{title}{collapsed && <small>{summary}</small>}
        </button>
        {!collapsed && actions}
      </div>
      {!collapsed && children}
    </section>
  );
}

export function LegacyRosterCard({ mobile, count, children, summary }: {
  mobile: boolean;
  count: number;
  children: ComponentChildren;
  summary: ComponentChildren;
}) {
  const [collapsed, setCollapsed] = useState(true);
  if (mobile) return (
    <RosterGalleryCard title="历史旧版外貌底包（兼容兜底）" summary={`${count} 条记录`}
      collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)}>
      <small class="sp-rg-note">只迁移没有同名冲突且不含负面词的旧角色，其余记录仍保留在这里。</small>
      {children}
    </RosterGalleryCard>
  );
  return (
    <Section title="历史旧版外貌底包" hint="新版已统一合并进上方「角色库」；此处仅展示早期遗留单槽记录，可按需清理">
      <details class="stm-fold">
        <summary>{summary}</summary>
        {children}
      </details>
    </Section>
  );
}
