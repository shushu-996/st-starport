import { createPortal } from 'preact/compat';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { registerHubMenu } from './hubBack';
import { APP_NAME, ILLUSTRATION_NAME, MEMORY_NAME, VOICE_NAME } from '../core/name';
import { charsTick } from '../shell/characters';
import { ctx, currentCharacter } from '../st/st';
import { activeTab, panelOpen } from './Panel';
import {
  closeSheet,
  detailStack,
  openGlobal,
  openStarMemory,
  openStarPaint,
  openStarVoice,
  openView,
  sheetOpen,
  sheetStandaloneIllust,
  sheetStandaloneMemory,
  sheetStandaloneVoice,
  shellActive,
} from './views';

export type HubTargetId = 'hub' | 'paint' | 'voice' | 'memory' | 'chat';

const HUB_ITEMS: ReadonlyArray<{
  id: HubTargetId;
  label: string;
  desc: string;
  icon: string;
}> = [
  {
    id: 'hub',
    label: '星航台',
    desc: '角色、预设、世界书与全局设置',
    icon: 'fa-compass',
  },
  {
    id: 'paint',
    label: ILLUSTRATION_NAME,
    desc: '剧情生图、角色与画廊',
    icon: 'fa-wand-magic-sparkles',
  },
  {
    id: 'voice',
    label: VOICE_NAME,
    desc: '配音朗读、音色与自动播报',
    icon: 'fa-microphone-lines',
  },
  {
    id: 'memory',
    label: MEMORY_NAME,
    desc: '五维防天眼活档案 · 后台自动记录 · 保缓存召回',
    icon: 'fa-diagram-project',
  },
  {
    id: 'chat',
    label: '当前对话',
    desc: '本卡配套、星忆档案、手账与用量',
    icon: 'fa-comments',
  },
];

export function switchStarPortHub(target: HubTargetId): void {
  if (target === 'hub') {
    if (sheetOpen.value) {
      // 已在大面板中（如独立星绘或单卡详情）时原地无缝切至完整星航台
      sheetStandaloneIllust.value = false;
      sheetStandaloneVoice.value = false;
      sheetStandaloneMemory.value = false;
      detailStack.value = [];
      return;
    }
    if (shellActive.value && (window.innerWidth || 1280) <= 1000) {
      panelOpen.value = false;
    }
    openGlobal();
    return;
  }

  if (target === 'paint') {
    if ((window.innerWidth || 1280) <= 1000) {
      panelOpen.value = false;
    }
    openStarPaint();
    return;
  }

  if (target === 'voice') {
    if ((window.innerWidth || 1280) <= 1000) {
      panelOpen.value = false;
    }
    openStarVoice();
    return;
  }

  if (target === 'memory') {
    if ((window.innerWidth || 1280) <= 1000) {
      panelOpen.value = false;
    }
    openStarMemory();
    return;
  }

  // target === 'chat'
  if (sheetOpen.value) {
    closeSheet();
  }
  const nextTab = activeTab.value === 'global' ? 'card' : activeTab.value;
  openView(nextTab);
}

export function HubMastheadSwitcher({
  current,
  subLabel,
  showCharAvatar = false,
  compactLabel = false,
  onDiagnostics,
}: {
  current: HubTargetId;
  subLabel?: string;
  showCharAvatar?: boolean;
  compactLabel?: boolean;
  onDiagnostics?: () => void;
}) {
  void charsTick.value;
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 48, left: 12 });

  const c = ctx();
  const char = showCharAvatar ? currentCharacter() : null;
  const displaySub =
    subLabel ??
    (current === 'paint'
      ? ILLUSTRATION_NAME
      : current === 'voice'
        ? VOICE_NAME
        : current === 'memory'
          ? MEMORY_NAME
          : current === 'hub'
            ? '星航台'
            : '当前对话');

  useLayoutEffect(() => {
    if (open) return registerHubMenu(() => setOpen(false));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const updatePos = () => {
      const rect = btnRef.current?.getBoundingClientRect();
      if (!rect) return;
      const vw = window.innerWidth || 1280;
      const left = Math.max(8, Math.min(rect.left, vw - 284));
      setPos({ top: Math.round(rect.bottom + 6), left: Math.round(left) });
    };
    updatePos();

    const onPointerDown = (e: PointerEvent) => {
      const t = e.target as Node | null;
      if (t && (btnRef.current?.contains(t) || menuRef.current?.contains(t))) return;
      setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    window.addEventListener('resize', updatePos);
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('resize', updatePos);
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open]);

  return (
    <>
      <button
        ref={btnRef} data-stn-hub={current}
        type="button"
        class={`stm-masthead stm-masthead-btn ${compactLabel ? 'is-compact' : ''} ${open ? 'is-open' : ''}`}
        title="点击快速切换：星航台 / 星绘 / 星声 / 星忆 / 当前对话"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        {compactLabel ? (
          <b class="stm-masthead-compact">{displaySub || APP_NAME}</b>
        ) : (
          <>
            <b>{APP_NAME}</b>
            {displaySub && (
              <>
                <span class="stm-masthead-sep">·</span>
                <span class="stm-masthead-sub">{displaySub}</span>
              </>
            )}
          </>
        )}
        {char && (
          <img
            class="stn-title-who"
            src={c.getThumbnailUrl('avatar', char.avatar)}
            alt={char.name}
            title={char.name}
          />
        )}
        {showCharAvatar && !char && c.groupId && <i class="fa-solid fa-user-group stn-title-who" aria-label="群聊" />}
        <i class="fa-solid fa-chevron-down stm-masthead-caret" aria-hidden="true" />
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            class="stn-scope stm-hub-switch-popover" data-stn-part="menu"
            role="menu"
            aria-label="切换星港工作台"
            style={{ top: `${pos.top}px`, left: `${pos.left}px` }}
          >
            {HUB_ITEMS.map((item) => {
              const isCurrent = item.id === current;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitemradio" data-stn-hub={item.id}
                  aria-checked={isCurrent}
                  class={`stm-hub-switch-item ${isCurrent ? 'is-active' : ''}`}
                  onClick={() => {
                    setOpen(false);
                    if (!isCurrent || (item.id === 'hub' && detailStack.value.length > 0)) {
                      switchStarPortHub(item.id);
                    }
                  }}
                >
                  <span class="stm-hub-switch-ico">
                    <i class={`fa-solid ${item.icon} fa-fw`} aria-hidden="true" />
                  </span>
                  <span class="stm-hub-switch-text">
                    <span class="stm-hub-switch-row">
                      <b>{item.label}</b>
                      {isCurrent && <i class="fa-solid fa-check stm-hub-check" aria-label="当前" />}
                    </span>
                    <small>{item.desc}</small>
                  </span>
                </button>
              );
            })}
            {onDiagnostics && <button type="button" class="stm-hub-switch-item" role="menuitem" onClick={() => { setOpen(false); onDiagnostics(); }}>
              <span class="stm-hub-switch-ico"><i class="fa-solid fa-file-arrow-down fa-fw" /></span>
              <span class="stm-hub-switch-text"><b>导出诊断文件</b></span>
            </button>}
          </div>,
          document.body,
        )}
    </>
  );
}
