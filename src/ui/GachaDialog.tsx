import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { buildGreetingPreviewText } from '../core/greetings';
import { charsTick, lastChatText, listCharacters, openCharacter, type CharItem } from '../shell/characters';
import { sharpImage, sharpNow } from '../shell/sharpImg';
import { markPortrait } from './portraitPlaceholder';
import { ctx } from '../st/st';
import { charFoldersTick, foldersOfCard, listCharFolders } from '../tools/cards/charFolders';
import { closeGacha, openCharFolderManager, openDetail, openGacha } from './views';

type StatusPool = 'all' | 'unplayed' | 'played' | 'fav';
type DrawMode = 'trio' | 'solo';

const MODE_KEY = 'stm-fate-mode';
const ANIM_KEY = 'stm-fate-anim';

function useSharpPortrait(item: CharItem | undefined, rolling: boolean): string {
  const avatar = item?.kind === 'character' ? item.key.slice(2) : '';
  const [src, setSrc] = useState(() => (avatar && sharpNow(avatar)) || item?.thumb || '');

  useEffect(() => {
    if (!item) {
      setSrc('');
      return;
    }
    const cached = avatar ? sharpNow(avatar) : '';
    setSrc(cached || item.thumb);
    if (!rolling && !cached && avatar) {
      let alive = true;
      void sharpImage(avatar, item.thumb).then((u) => {
        if (alive && u) setSrc(u);
      });
      return () => { alive = false; };
    }
  }, [item?.key, rolling]);

  // Rolling through a dozen candidates should not fetch a dozen full PNGs.
  return (rolling ? item?.thumb : src) || item?.thumb || '';
}

function getCardBlurb(it: CharItem): string {
  if (it.note?.trim()) return it.note.trim();
  try {
    const rawCh = ctx().characters?.[Number(it.ref)];
    const fm = String(rawCh?.first_mes ?? rawCh?.data?.first_mes ?? '');
    if (fm.trim()) return buildGreetingPreviewText({ body: fm }, 92);
  } catch { /* ignore */ }
  return '';
}

function TrioCard({
  item,
  selected,
  rolling,
  onSelect,
}: {
  item: CharItem;
  selected: boolean;
  rolling: boolean;
  onSelect: () => void;
}) {
  const src = useSharpPortrait(item, rolling);
  const unplayed = !item.lastChat;
  return (
    <button
      type="button"
      data-stn-part="artwork" class={`stm-fate-trio-card ${selected ? 'selected' : ''} ${rolling ? 'rolling' : ''}`}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <img src={src} alt={item.name}
        onLoad={e => { void markPortrait(e.currentTarget); }}
        onError={e => { void markPortrait(e.currentTarget, true); }} />
      <span class="stm-fate-trio-shade" />
      {unplayed && <em class="stm-fate-new-badge">新卡</em>}
      {!unplayed && item.fav && <em class="stm-fate-fav-badge"><i class="fa-solid fa-thumbtack" /></em>}
      <span class="stm-fate-trio-caption">
        <b>{item.name}</b>
      </span>
    </button>
  );
}

// Keep touch and trackpad panning native. Capture the mouse only after a drag,
// so a normal press still reaches its original filter button.
function useFilterRail() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const rail = element;
    let start: { id: number; x: number; left: number } | undefined;
    let dragged = false;
    function down(e: PointerEvent) {
      dragged = false;
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      start = { id: e.pointerId, x: e.clientX, left: rail.scrollLeft };
    }
    function move(e: PointerEvent) {
      if (!start || start.id !== e.pointerId || !(e.buttons & 1)) return;
      const dx = start.x - e.clientX;
      if (!dragged) {
        if (Math.abs(dx) < 5 || rail.scrollWidth <= rail.clientWidth) return;
        rail.setPointerCapture(e.pointerId);
        dragged = true;
      }
      rail.scrollLeft = start.left - dx;
    }
    function stop() { start = undefined; }
    function click(e: MouseEvent) {
      if (dragged && e.detail) {
        e.preventDefault();
        e.stopPropagation();
      }
      dragged = false;
    }
    function wheel(e: WheelEvent) {
      if (e.ctrlKey || e.shiftKey || e.deltaX || !e.deltaY) return;
      const before = rail.scrollLeft;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? rail.clientWidth : 1;
      rail.scrollLeft += e.deltaY * unit;
      if (rail.scrollLeft !== before) e.preventDefault();
    }
    const controller = new AbortController();
    const { signal } = controller;
    rail.addEventListener('pointerdown', down, { signal });
    rail.addEventListener('pointermove', move, { signal });
    rail.addEventListener('pointerup', stop, { signal });
    rail.addEventListener('pointercancel', stop, { signal });
    rail.addEventListener('click', click, { signal, capture: true });
    rail.addEventListener('wheel', wheel, { signal, passive: false });
    return () => controller.abort();
  }, []);
  return ref;
}

export default function GachaDialog() {
  const progressRail = useFilterRail();
  const folderRail = useFilterRail();
  void charsTick.value;
  void charFoldersTick.value;

  const [mode, setModeState] = useState<DrawMode>(() => (localStorage.getItem(MODE_KEY) === 'solo' ? 'solo' : 'trio'));
  const [animOn, setAnimState] = useState<boolean>(() => localStorage.getItem(ANIM_KEY) !== '0');
  const [statusPool, setStatusPool] = useState<StatusPool>('all');
  const [folderPool, setFolderPool] = useState<string>('ALL');
  const [spread, setSpread] = useState<CharItem[]>([]);
  const [focusIdx, setFocusIdx] = useState(0);
  const [rolling, setRolling] = useState(false);
  const timerRef = useRef<number | null>(null);

  const allChars = useMemo(
    () => listCharacters().filter((x) => x.kind === 'character'),
    [charsTick.value, charFoldersTick.value],
  );
  const folderInfo = listCharFolders();

  const statusCounts = useMemo(() => ({
    all: allChars.length,
    unplayed: allChars.filter((x) => !x.lastChat).length,
    played: allChars.filter((x) => x.lastChat > 0).length,
    fav: allChars.filter((x) => x.fav).length,
  }), [allChars]);

  const candidates = useMemo(() => allChars.filter((c) => {
    const av = c.key.slice(2);
    if (statusPool === 'unplayed' && c.lastChat > 0) return false;
    if (statusPool === 'played' && !c.lastChat) return false;
    if (statusPool === 'fav' && !c.fav) return false;
    if (folderPool === '__UNCAT__' && foldersOfCard(av).length > 0) return false;
    if (folderPool !== 'ALL' && folderPool !== '__UNCAT__' && !foldersOfCard(av).includes(folderPool)) return false;
    return true;
  }), [allChars, statusPool, folderPool, charFoldersTick.value]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeGacha();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const pickDistinct = (pool: CharItem[], count: number, excludeKeys?: Set<string>): CharItem[] => {
    if (!pool.length) return [];
    const want = Math.min(count, pool.length);
    const filtered = excludeKeys && pool.length > want
      ? pool.filter((x) => !excludeKeys.has(x.key))
      : pool;
    const source = filtered.length >= want ? [...filtered] : [...pool];
    for (let i = source.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [source[i], source[j]] = [source[j], source[i]];
    }
    return source.slice(0, want);
  };

  const dealCards = (customMode = mode, instant = false) => {
    if (!candidates.length || rolling) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    const count = customMode === 'trio' ? 3 : 1;
    const prevKeys = new Set(spread.map((x) => x.key));
    const finalHand = pickDistinct(candidates, count, prevKeys);

    if (instant || !animOn || candidates.length <= count) {
      setSpread(finalHand);
      setFocusIdx(0);
      return;
    }

    setRolling(true);
    const delays = [50, 65, 85, 115, 150];
    let step = 0;
    const tick = () => {
      if (step < delays.length) {
        setSpread(pickDistinct(candidates, count));
        timerRef.current = window.setTimeout(tick, delays[step++]);
      } else {
        setSpread(finalHand);
        setFocusIdx(0);
        setRolling(false);
      }
    };
    tick();
  };

  // 切换卡池或模式时取消旧的发牌计时，避免旧卡池覆盖新选择。
  useEffect(() => {
    if (timerRef.current != null) window.clearTimeout(timerRef.current);
    setRolling(false);
    if (!candidates.length) {
      setSpread([]);
      return;
    }
    const count = mode === 'trio' ? 3 : 1;
    setSpread(pickDistinct(candidates, count));
    setFocusIdx(0);
  }, [mode, candidates]);

  const setMode = (m: DrawMode) => {
    setModeState(m);
    try { localStorage.setItem(MODE_KEY, m); } catch { /* ignore */ }
  };

  const toggleAnim = () => {
    const next = !animOn;
    setAnimState(next);
    try { localStorage.setItem(ANIM_KEY, next ? '1' : '0'); } catch { /* ignore */ }
  };

  const focused = spread[focusIdx] ?? spread[0] ?? null;
  const soloPortrait = useSharpPortrait(mode === 'solo' ? (focused ?? undefined) : undefined, rolling);
  const focusedFolders = focused ? foldersOfCard(focused.key.slice(2)) : [];
  const blurb = focused ? getCardBlurb(focused) : '';

  return (
    <>
      <div data-stn-part="overlay" class="stm-modal-backdrop" onClick={closeGacha} />
      <div data-stn-part="dialog" class="stm-modal-card stm-fate-dialog" role="dialog" aria-modal="true" aria-label="今日选卡">
        <header class="stm-modal-head" data-stn-part="titlebar">
          <div class="stm-modal-title">
            <i class="fa-solid fa-compass" aria-hidden="true" />
            <b>今日选卡</b>
            <span class="stm-count-pill">{candidates.length} 张入池</span>
          </div>
          <div class="stm-modal-head-right">
            <div class="stm-mini-seg" data-stn-part="segments" role="group" aria-label="发牌模式">
              <button type="button" aria-pressed={mode === 'trio'} class={mode === 'trio' ? 'active' : ''} onClick={() => setMode('trio')}>三连</button>
              <button type="button" aria-pressed={mode === 'solo'} class={mode === 'solo' ? 'active' : ''} onClick={() => setMode('solo')}>单张</button>
            </div>
            <button
              type="button"
              data-stn-action="choice" class={`stm-anim-pill ${animOn ? 'on' : ''}`}
              title={animOn ? '已开启洗牌过渡（点击切换为秒抽）' : '当前为秒抽（点击开启洗牌过渡）'}
              aria-label="洗牌动画" aria-pressed={animOn}
              onClick={toggleAnim}
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                {animOn ? <path d="m3 18 12-12 3 3-12 12z m8-8 3 3 M5 3v5 M2.5 5.5h5 M18 14v6 M15 17h6 M19 2v3 M17.5 3.5h3" />
                  : <path d="M14 2 4 14h7l-1 8 10-13h-7z" />}
              </svg>
            </button>
            <button data-stn-part="icon" type="button" class="stn-icon-btn" aria-label="关闭" onClick={closeGacha}>
              <i class="fa-solid fa-xmark" />
            </button>
          </div>
        </header>

        <div class="stm-fate-body">
          {/* 第一排：按聊天进度筛选（精准解决屯卡开荒痛点） */}
          <div ref={progressRail} class="stm-fate-filter-row" role="group" aria-label="聊天进度">
            <button type="button" data-stn-action="choice" aria-pressed={statusPool === 'all'} class={`stm-fate-chip ${statusPool === 'all' ? 'active' : ''}`} onClick={() => setStatusPool('all')}>
              全部 ({statusCounts.all})
            </button>
            {statusCounts.unplayed > 0 && (
              <button type="button" data-stn-action="choice" aria-pressed={statusPool === 'unplayed'} class={`stm-fate-chip ${statusPool === 'unplayed' ? 'active' : ''}`} onClick={() => setStatusPool('unplayed')}>
                <i class="fa-solid fa-seedling" aria-hidden="true" /> 未聊开荒 ({statusCounts.unplayed})
              </button>
            )}
            {statusCounts.played > 0 && (
              <button type="button" data-stn-action="choice" aria-pressed={statusPool === 'played'} class={`stm-fate-chip ${statusPool === 'played' ? 'active' : ''}`} onClick={() => setStatusPool('played')}>
                <i class="fa-solid fa-fire-flame-curved" aria-hidden="true" /> 熟人重温 ({statusCounts.played})
              </button>
            )}
            {statusCounts.fav > 0 && (
              <button type="button" data-stn-action="choice" aria-pressed={statusPool === 'fav'} class={`stm-fate-chip ${statusPool === 'fav' ? 'active' : ''}`} onClick={() => setStatusPool('fav')}>
                <i class="fa-solid fa-thumbtack" aria-hidden="true" /> 置顶 ({statusCounts.fav})
              </button>
            )}
          </div>

          {/* 第二排：按星航自建角色分类文件夹筛选 */}
          <div ref={folderRail} class="stm-fate-filter-row" role="group" aria-label="角色分类">
            <button type="button" data-stn-action="choice" aria-pressed={folderPool === 'ALL'} class={`stm-fate-chip subtle ${folderPool === 'ALL' ? 'active' : ''}`} onClick={() => setFolderPool('ALL')}>
              不限分类
            </button>
            {folderInfo.folders.map((f) => (
              <button
                key={f.name}
                type="button"
                data-stn-action="choice" aria-pressed={folderPool === f.name} class={`stm-fate-chip subtle ${folderPool === f.name ? 'active' : ''}`}
                onClick={() => setFolderPool(folderPool === f.name ? 'ALL' : f.name)}
              >
                <i class="fa-solid fa-folder" aria-hidden="true" /> {f.name} ({f.count})
              </button>
            ))}
            {folderInfo.folders.length > 0 && folderInfo.uncategorizedCount > 0 && (
              <button
                type="button"
                data-stn-action="choice" aria-pressed={folderPool === '__UNCAT__'} class={`stm-fate-chip subtle ${folderPool === '__UNCAT__' ? 'active' : ''}`}
                onClick={() => setFolderPool(folderPool === '__UNCAT__' ? 'ALL' : '__UNCAT__')}
              >
                未归类 ({folderInfo.uncategorizedCount})
              </button>
            )}
            <button
              type="button"
              data-stn-action="tool" class="stm-fate-chip manage"
              title="新建或管理角色分类文件夹"
              onClick={() => {
                closeGacha();
                openCharFolderManager();
              }}
            >
              <i class="fa-solid fa-folder-plus" aria-hidden="true" /> {folderInfo.folders.length ? '管分类' : '建分类'}
            </button>
          </div>

          {!candidates.length ? (
            <div class="stm-fate-empty">
              <i class="fa-solid fa-compass" aria-hidden="true" />
              <p>当前筛选组合下没有符合条件的角色卡</p>
              <button data-stn-intent="reset" type="button" class="stm-ghost-pill" onClick={() => { setStatusPool('all'); setFolderPool('ALL'); }}>
                重置筛选条件
              </button>
            </div>
          ) : mode === 'trio' ? (
            <>
              <div class={`stm-fate-trio-grid count-${spread.length}`}>
                {spread.map((c, idx) => (
                  <TrioCard
                    key={c.key}
                    item={c}
                    selected={idx === focusIdx}
                    rolling={rolling}
                    onSelect={() => setFocusIdx(idx)}
                  />
                ))}
              </div>
              {focused && (
                <div class="stm-fate-spotlight" data-stn-part="card">
                  <div class="stm-fate-spot-head">
                    <b class="stm-fate-spot-name">{focused.name}</b>
                    <span class={`stm-fate-recency ${!focused.lastChat ? 'fresh' : ''}`}>
                      {!focused.lastChat ? '尚未开荒' : lastChatText(focused.lastChat)}
                    </span>
                    {focusedFolders.map((f) => (
                      <span key={f} data-stn-part="badge" class="stm-greet-grp">{f}</span>
                    ))}
                  </div>
                  {blurb && <p class="stm-fate-blurb">{blurb}</p>}
                </div>
              )}
            </>
          ) : focused ? (
            <div data-stn-part="card" class={`stm-fate-solo-card ${rolling ? 'rolling' : ''}`}>
              <div class="stm-fate-solo-cover">
                <img src={soloPortrait} alt={focused.name}
                  onLoad={e => { void markPortrait(e.currentTarget); }}
                  onError={e => { void markPortrait(e.currentTarget, true); }} />
              </div>
              <div class="stm-fate-solo-meta">
                <div class="stm-fate-spot-head">
                  <b class="stm-fate-spot-name">{focused.name}</b>
                  <span class={`stm-fate-recency ${!focused.lastChat ? 'fresh' : ''}`}>
                    {!focused.lastChat ? '尚未开荒' : lastChatText(focused.lastChat)}
                  </span>
                </div>
                {(focusedFolders.length > 0 || focused.tags.length > 0) && (
                  <div class="stm-card-hero-tags">
                    {focusedFolders.map((f) => <span key={`f:${f}`} data-stn-part="badge" class="stm-greet-grp">{f}</span>)}
                    {focused.tags.slice(0, 4).map((t) => <span key={t.id} class="stm-hero-tag">{t.name}</span>)}
                  </div>
                )}
                <p class="stm-fate-blurb solo">{blurb || '暂无作者导语或开场白摘要，点击立即开聊探索剧情。'}</p>
              </div>
            </div>
          ) : null}

          <footer class="stm-fate-foot">
            <button
              type="button"
              class="stm-fate-btn secondary" data-stn-action="secondary"
              disabled={!candidates.length || rolling}
              onClick={() => dealCards()}
            >
              <i class={`fa-solid fa-dice ${rolling ? 'fa-spin' : ''}`} aria-hidden="true" />
              <span>{rolling ? '发牌中…' : mode === 'trio' && candidates.length > 1 ? '换一批' : '换一张'}</span>
            </button>

            {focused && (
              <>
                <button
                  type="button"
                  class="stm-fate-btn secondary" data-stn-action="secondary"
                  disabled={rolling}
                  onClick={() => {
                    const av = focused.key.slice(2);
                    closeGacha();
                    openDetail({ kind: 'card', avatar: av }, '返回选卡', undefined, () => openGacha());
                  }}
                >
                  <i class="fa-solid fa-sliders" aria-hidden="true" />
                  <span>本卡配套</span>
                </button>

                <button
                  type="button"
                  class="stm-fate-btn primary" data-stn-action="primary"
                  disabled={rolling}
                  onClick={() => {
                    const target = focused;
                    closeGacha();
                    void openCharacter(target);
                  }}
                >
                  <i class="fa-solid fa-paper-plane" aria-hidden="true" />
                  <span>立即开聊</span>
                </button>
              </>
            )}
          </footer>
        </div>
      </div>
    </>
  );
}
