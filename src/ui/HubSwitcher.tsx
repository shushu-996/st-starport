import { compactViewport } from '../core/paperViewport';
import { createPortal } from 'preact/compat';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { getXingZaiMascotMeta } from './xingzhuanMascots';
import { StarNavNeedle } from './TitleBar';
import { registerHubMenu } from './hubBack';
import { APP_NAME, ILLUSTRATION_NAME, MEMORY_NAME, ORBIT_NAME, VOICE_NAME, WRITER_NAME } from '../core/name';
import { charsTick } from '../shell/characters';
import { ctx, currentCharacter, settings } from '../st/st';
import { activeTab, closePanelThen } from './Panel';
import {
  closeSheet,
  detailStack,
  openGlobal,
  openStarMemory,
  openStarOrbit,
  openStarPaint,
  openStarVoice,
  openStarWriter,
  returnFromWriter,
  globalTab,
  openView,
  sheetOpen,
  sheetStandaloneIllust,
  sheetStandaloneMemory,
  sheetStandaloneOrbit,
  sheetStandaloneVoice,
  sheetStandaloneWriter,
  shellActive,
} from './views';

export type HubTargetId = 'hub' | 'writer' | 'paint' | 'voice' | 'memory' | 'orbit' | 'chat';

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
    id: 'chat',
    label: '当前对话',
    desc: '本卡配套、星忆档案、手账与用量',
    icon: 'fa-comments',
  },
  {
    id: 'writer',
    label: WRITER_NAME,
    desc: '写卡台 · AI 红绿改稿 · 整卡体检与无损导出',
    icon: 'fa-feather-pointed',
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
    id: 'orbit',
    label: ORBIT_NAME,
    desc: '离场人物自主生活、知情边界与线索自然回流',
    icon: 'fa-satellite',
  },
];

export function switchStarPortHub(target: HubTargetId, from?: HubTargetId | 'home'): void {
  const closeDock = target === 'orbit' || target === 'writer' ? (window.innerWidth || 1280) <= 1000
    : target === 'hub' ? !sheetOpen.peek() && shellActive.peek() && compactViewport()
    : target !== 'chat' && compactViewport();
  if (closeDock) closePanelThen(() => enterHub(target, from));
  else enterHub(target, from);
}

function enterHub(target: HubTargetId, from?: HubTargetId | 'home'): void {
  if (target === 'orbit') {
    openStarOrbit();
    return;
  }
  if (target === 'hub') {
    if (sheetOpen.value) {
      // 已在大面板中（如独立星绘或单卡详情）时原地无缝切至完整星航台
      sheetStandaloneIllust.value = false;
      sheetStandaloneVoice.value = false;
      sheetStandaloneMemory.value = false;
      sheetStandaloneOrbit.value = false;
      sheetStandaloneWriter.value = false;
      detailStack.value = [];
      return;
    }
    openGlobal();
    return;
  }

  if (target === 'writer') {
    const tab = globalTab.value;
    openStarWriter(undefined, from === 'chat' ? () => switchStarPortHub('chat')
      : from === 'hub' && !sheetOpen.value ? () => { closeSheet(); openGlobal(tab); } : undefined);
    return;
  }

  if (target === 'paint') {
    openStarPaint();
    return;
  }

  if (target === 'voice') {
    openStarVoice();
    return;
  }

  if (target === 'memory') {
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
  brandClass,
  onNavigate,
  subLabel,
  showCharAvatar = false,
  compactLabel = false,
  onDiagnostics,
}: {
  current: HubTargetId | 'home';
  brandClass?: string;
  onNavigate?: () => void;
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

  const hold = useRef<{ id: number; x: number; y: number; timer: number }>();
  const suppressClick = useRef(false);
  const [peek, setPeek] = useState<{ left: number; top: number }>();
  function cancelHold() {
    if (!hold.current) return;
    clearTimeout(hold.current.timer);
    hold.current = undefined;
    setPeek(undefined);
  }
  useLayoutEffect(() => {
    window.addEventListener('blur', cancelHold);
    return () => {
      window.removeEventListener('blur', cancelHold);
      clearTimeout(hold.current?.timer);
    };
  }, [current]);

  function shortcut() {
    cancelHold();
    suppressClick.current = true;
    setOpen(false);
    onNavigate?.();
    if (current === 'writer') returnFromWriter();
    else switchStarPortHub('writer', current);
  }

  const c = ctx();
  const char = showCharAvatar ? currentCharacter() : null;
  const displaySub =
    subLabel ??
    (current === 'writer'
      ? `${WRITER_NAME} · 写卡台`
      : current === 'paint'
        ? ILLUSTRATION_NAME
        : current === 'voice'
          ? VOICE_NAME
          : current === 'memory'
            ? MEMORY_NAME
            : current === 'orbit'
              ? ORBIT_NAME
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
        class={brandClass ? `stm-brand-switch ${brandClass}` : `stm-masthead stm-masthead-btn ${compactLabel ? 'is-compact' : ''} ${open ? 'is-open' : ''}`}
        title={`单击切换工作台 · 长按或右键${current === 'writer' ? '返回' : '进入星撰'}`}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          suppressClick.current = false;
          e.currentTarget.setPointerCapture(e.pointerId);
          const { clientX: x, clientY: y, pointerId: id, pointerType } = e;
          const rect = e.currentTarget.getBoundingClientRect();
          setPeek({ left: Math.min(innerWidth - 54, x + 38), top: rect.bottom + 3 });
          const timer = window.setTimeout(() => {
            shortcut();
            if (pointerType === 'touch') navigator.vibrate?.(12);
          }, 500);
          hold.current = { id, x, y, timer };
        }}
        onPointerMove={(e) => {
          const p = hold.current;
          if (p && p.id === e.pointerId && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) {
            suppressClick.current = true;
            cancelHold();
          }
        }}
        onPointerUp={cancelHold}
        onPointerCancel={cancelHold}
        onLostPointerCapture={cancelHold}
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (e.button === 2 && !hold.current && (!(e instanceof PointerEvent) || e.pointerType === 'mouse')) shortcut();
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          if (suppressClick.current && e.detail) return;
          setOpen((v) => !v);
        }}
      >
        {brandClass ? <><StarNavNeedle /><span>{APP_NAME}</span></> : compactLabel ? (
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

      {peek && createPortal(
        <span class="stn-scope stm-star-peek" aria-hidden="true" style={{ left: peek.left, top: peek.top }}>
          <img alt="" src={getXingZaiMascotMeta((settings() as { xingzhuan?: { mascotId?: string } }).xingzhuan?.mascotId).src} />
        </span>, document.body,
      )}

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
            {['管理','创作','世界'].map((label,i) => <div key={label} role="group" aria-label={label}>
              <div class="stm-hub-group">{label}</div>
              {HUB_ITEMS.slice([0,2,5][i],[2,5,7][i]).map((item) => {
              const isCurrent = item.id === current;
              return (
                <button data-stn-part="menu-item"
                  key={item.id}
                  type="button"
                  role="menuitemradio" data-stn-hub={item.id}
                  aria-checked={isCurrent}
                  class={`stm-hub-switch-item ${isCurrent ? 'is-active' : ''}`}
                  onClick={() => {
                    setOpen(false);
                    if (!isCurrent || (item.id === 'hub' && detailStack.value.length > 0)) {
                      onNavigate?.();
                      switchStarPortHub(item.id, current);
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
            </div>)}
            {onDiagnostics && <button data-stn-intent="export" data-stn-part="menu-item" type="button" class="stm-hub-switch-item" role="menuitem" onClick={() => { setOpen(false); onDiagnostics(); }}>
              <span class="stm-hub-switch-ico"><i class="fa-solid fa-file-arrow-down fa-fw" /></span>
              <span class="stm-hub-switch-text"><b>导出诊断文件</b></span>
            </button>}
          </div>,
          document.body,
        )}
    </>
  );
}
