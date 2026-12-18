import { SearchField } from '../SearchField';
import { useCardLocal } from './CardLocalNav';
/**
 * 星航台 › 主题美化 › 背景画廊：
 * 原生背景面板的清爽替代：一处统管全局背景库、铺放适应模式、背景压暗度与当前对话专属背景锁定。
 * 严格遵循少按钮原则：通过顶部「应用范围」切换单击缩略图的落点，不在每张图上堆一排小按钮。
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { openNativeDrawerFromSheet } from '../../shell/drawers';
import {
  AVATAR_BG,
  bgFiles,
  bgFittingMode,
  bgTick,
  chatUploads,
  deleteGlobalBg,
  globalBgName,
  loadBgFiles,
  lockedFile,
  setBgFitting,
  setChatBg,
  setGlobalBg,
  syncGlobalBgState,
  TRANSPARENT_BG,
  uploadChatBg,
  uploadGlobalBg,
  type BgFittingMode,
} from '../../look/chatBg';
import { thumbnailUrl } from '../../tools/cards/cards';
import { confirmText, ctx, currentCharacter, toast } from '../../st/st';
import { BgShadeRow } from './BgShadeRow';
import { Section } from './parts';

const FITTING_OPTIONS: { value: BgFittingMode; label: string }[] = [
  { value: 'classic', label: '经典铺放 (默认)' },
  { value: 'cover', label: '等比裁切铺满 (Cover)' },
  { value: 'contain', label: '完整显示不裁切 (Contain)' },
  { value: 'stretch', label: '拉伸填满屏幕 (Stretch)' },
  { value: 'center', label: '原图居中 (Center)' },
];

const PAGE_STEP = 60;

function stripExt(name: string): string {
  return name.replace(/\.[^.]+$/, '');
}

export function BackgroundGalleryPanel() {
  const local = useCardLocal();
  void bgTick.value;
  const inChat = Boolean(ctx().getCurrentChatId?.() && ctx().chatMetadata);
  const locked = inChat ? lockedFile() : '';
  const [scope, setScope] = useState<'global' | 'chat'>(() => (locked || (local && inChat) ? 'chat' : 'global'));
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(PAGE_STEP);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void loadBgFiles();
    void syncGlobalBgState();
  }, []);

  const files = bgFiles.value;
  const gName = globalBgName.value;
  const fitting = bgFittingMode.value;
  const char = currentCharacter();
  const avatar = String(char?.avatar ?? '');
  const hasCharAvatar = Boolean(char && avatar && avatar !== 'none');
  const uploads = inChat ? chatUploads() : [];

  const q = query.trim().toLowerCase();
  const filteredFiles = q ? files.filter((f) => f.toLowerCase().includes(q) || (f === TRANSPARENT_BG && '透明背景'.includes(q))) : files;
  const visibleFiles = q ? filteredFiles : filteredFiles.slice(0, limit);
  const remain = q ? 0 : Math.max(0, filteredFiles.length - limit);

  const bgThumbUrl = (file: string) =>
    ctx().getThumbnailUrl?.('bg', file) ?? `backgrounds/${encodeURIComponent(file)}`;

  const handlePickSystemBg = async (file: string, follow = false) => {
    if (busy) return;
    setBusy(true);
    try {
      if (scope === 'chat' && inChat) {
        if (follow) {
          await setChatBg(null);
          toast('info', '已解除当前对话背景锁定，恢复跟随全局背景');
        } else {
          await setChatBg(file);
        }
      } else {
        await setGlobalBg(file);
        if (locked) {
          toast('info', '已切换全局背景（当前对话锁着专属背景，离开或解锁后可见）');
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const handleUpload = async (file: File | undefined) => {
    if (!file || busy) return;
    setBusy(true);
    try {
      if (scope === 'chat' && inChat) {
        await uploadChatBg(file);
        toast('success', '已上传并锁定为当前对话专属背景');
      } else {
        const saved = await uploadGlobalBg(file);
        toast('success', `已上传并设为全局背景「${stripExt(saved)}」`);
      }
    } catch (err) {
      toast('error', `上传背景失败：${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSystemBg = async (e: MouseEvent, file: string) => {
    e.stopPropagation();
    if (busy) return;
    const ok = await confirmText(`删除背景图「${stripExt(file)}」？`, '将从酒馆背景库永久移除该图片。', '删除');
    if (!ok) return;
    setBusy(true);
    try {
      await deleteGlobalBg(file);
      toast('success', `已删除背景「${stripExt(file)}」`);
    } catch (err) {
      toast('error', `删除失败：${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  const isTransparentGlobal = !gName || gName === TRANSPARENT_BG;

  return (
    <div class="stm-studio-stack">
      <Section
        title={`背景画廊 (${files.length})`}
        hint={
          inChat
            ? (locked
              ? '当前对话已锁定专属背景；可随时解锁恢复跟随全局背景'
              : '点选任意缩略图即可立即换上背景')
            : '点选任意缩略图即可切换酒馆全局背景'
        }
        actions={
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            {!local && <button type="button" class="stm-rsp-link-btn" onClick={() => openNativeDrawerFromSheet('backgrounds')}>
              原生背景 ↗
            </button>}
            <button data-stn-intent="upload" type="button" class="stm-ghost-pill primary" disabled={busy} onClick={() => fileRef.current?.click()}>
              <i class="fa-solid fa-upload" aria-hidden="true" /> {scope === 'chat' && inChat ? '上传本对话背景' : '上传全局背景'}
            </button>
          </div>
        }
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/*,video/mp4,video/webm"
          hidden
          onChange={(e) => {
            const inp = e.currentTarget as HTMLInputElement;
            void handleUpload(inp.files?.[0]);
            inp.value = '';
          }}
        />

        {inChat && (
          <div class="stm-bg-scope-bar">
            <div class="stm-resource-tabs" role="group" aria-label="点击图片应用范围">
              <button type="button" aria-pressed={scope === 'global'} onClick={() => setScope('global')}>
                点图设为全局背景
              </button>
              <button type="button" aria-pressed={scope === 'chat'} onClick={() => setScope('chat')}>
                点图锁定当前对话
              </button>
            </div>
            <div class="stm-bg-scope-quick">
              {hasCharAvatar && locked !== AVATAR_BG && (
                <button
                  type="button"
                  class="stm-ghost-pill"
                  disabled={busy}
                  onClick={() => { setScope('chat'); void setChatBg(AVATAR_BG); }}
                >
                  <i class="fa-solid fa-id-badge" aria-hidden="true" /> 用当前卡面
                </button>
              )}
              {locked && (
                <button
                  type="button"
                  class="stm-ghost-pill"
                  disabled={busy}
                  onClick={() => { void setChatBg(null); }}
                >
                  <i class="fa-solid fa-lock-open" aria-hidden="true" /> 解锁本对话
                </button>
              )}
            </div>
          </div>
        )}

        <div data-stn-part="tools" class="stm-bg-toolbar">
          <SearchField type="search"
            class="text_pole stn-input"
            placeholder={`搜索 ${files.length} 张背景图名称…`}
            value={query}
            onSearch={setQuery}
          />
          <select
            class="text_pole stn-select stm-bg-fit-select"
            aria-label="背景铺放模式"
            value={fitting}
            onChange={(e) => { void setBgFitting((e.currentTarget as HTMLSelectElement).value as BgFittingMode); }}
          >
            {FITTING_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        <BgShadeRow />

        <div class="stm-bg-gallery-grid">
          {!q && (
            <button
              type="button"
              class={`stm-bg-tile stm-bg-tile-blank ${(scope === 'global' ? isTransparentGlobal : !locked) ? 'is-active' : ''}`}
              onClick={() => { void handlePickSystemBg(TRANSPARENT_BG,true); }}
            >
              <span class="stm-bg-tile-preview">
                <i class="fa-solid fa-ban" aria-hidden="true" />
              </span>
              <span class="stm-bg-tile-foot">
                <span class="stm-bg-tile-name">{scope === 'chat' && inChat ? '跟随全局背景' : '无背景（纯色底）'}</span>
                {isTransparentGlobal && <em class="stm-bg-badge">全局</em>}
              </span>
            </button>
          )}

          {!q && inChat && hasCharAvatar && locked === AVATAR_BG && (
            <button
              type="button"
              class="stm-bg-tile is-active"
              onClick={() => { setScope('chat'); void setChatBg(AVATAR_BG); }}
            >
              <span class="stm-bg-tile-preview">
                <img src={thumbnailUrl(avatar)} alt="" loading="lazy" />
              </span>
              <span class="stm-bg-tile-foot">
                <span class="stm-bg-tile-name">当前角色卡面</span>
                <em class="stm-bg-badge lock">本对话锁定</em>
              </span>
            </button>
          )}

          {!q && inChat && uploads.map((p) => {
            const isLocked = locked === p;
            const shortName = stripExt(p.split('/').pop() || '对话背景');
            return (
              <button
                key={`chat:${p}`}
                type="button"
                class={`stm-bg-tile ${isLocked ? 'is-active' : ''}`}
                title={shortName}
                onClick={() => { setScope('chat'); void setChatBg(p); }}
              >
                <span class="stm-bg-tile-preview">
                  <img src={p} alt="" loading="lazy" />
                </span>
                <span class="stm-bg-tile-foot">
                  <span class="stm-bg-tile-name">{shortName}</span>
                  <em class={`stm-bg-badge ${isLocked ? 'lock' : ''}`}>{isLocked ? '本对话锁定' : '本对话'}</em>
                </span>
              </button>
            );
          })}

          {visibleFiles.map((file) => {
            const isGlobal = gName === file;
            const isLocked = locked === file;
            const active = scope === 'chat' && inChat ? isLocked : isGlobal;
            const title = file === TRANSPARENT_BG ? '透明背景' : stripExt(file);
            return (
              <div
                key={file}
                role="button"
                tabIndex={0}
                class={`stm-bg-tile ${active ? 'is-active' : ''}`}
                title={title}
                onClick={() => { void handlePickSystemBg(file); }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    void handlePickSystemBg(file);
                  }
                }}
              >
                <span class="stm-bg-tile-preview">
                  <img src={bgThumbUrl(file)} alt="" loading="lazy" />
                  {file !== TRANSPARENT_BG && <button data-stn-intent="delete" data-stn-part="icon"
                    type="button"
                    class="stm-bg-tile-del"
                    title={`删除背景「${title}」`}
                    aria-label={`删除背景 ${title}`}
                    onClick={(e) => { void handleDeleteSystemBg(e as unknown as MouseEvent, file); }}
                  >
                    <i class="fa-solid fa-trash-can" aria-hidden="true" />
                  </button>}
                </span>
                <span class="stm-bg-tile-foot">
                  <span class="stm-bg-tile-name">{title}</span>
                  {isLocked ? (
                    <em class="stm-bg-badge lock">本对话锁定</em>
                  ) : isGlobal ? (
                    <em class="stm-bg-badge">全局</em>
                  ) : null}
                </span>
              </div>
            );
          })}
        </div>

        {remain > 0 && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '8px' }}>
            <button type="button" class="stn-btn stn-btn-small" onClick={() => setLimit((n) => n + PAGE_STEP)}>
              显示更多背景（还有 {remain} 张）
            </button>
          </div>
        )}
        {q && !visibleFiles.length && (
          <small class="stn-muted">没有找到名称包含「{query.trim()}」的背景图。</small>
        )}
      </Section>
    </div>
  );
}
