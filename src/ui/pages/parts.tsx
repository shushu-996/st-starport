import { CoverView } from '../current/CoverView';
/**
 * 「这张卡」页面用到的各个分区（原「角色档案 · 这张卡」）。
 */
import { signal } from '@preact/signals';
import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { normalizeUrl, splitLinks } from '../../core/cards';
import { APP_NAME, canSwitchChat, ctx, currentCharacter, loaded, toast } from '../../st/st';
import { ensureDescriptor, extractLukerDedicatedIds, syncLukerCharacterDedicatedPersona } from '../../st/personas';
import { openFloatMenu } from '../floatMenu';
import { isPhone, Menu } from '../Menu';
import {
  archiveTarget,
  extStatus,
  findChar,
  installedExtensions,
  requiredExtensions,
  thumbnailUrl,
  updateRecord,
  type CardInfo,
  type ExtStatus,
} from '../../tools/cards/cards';
import { Chip } from '../common';
import { SourceLine } from '../SourceEditor';
import { sourceFor, sourcesTick, updateSource, type SourceKind } from '../../tools/sources';
import { openDrawer, openNativeDrawerFromSheet } from '../../shell/drawers';
import { closePanelThen } from '../Panel';
import { backCurrent, openCurrent } from '../current/navigation';
import { CardLocalNav, confirmDiscard, registerCardLocalGuard } from './CardLocalNav';
import { deleteCharacters, listCharacters } from '../../shell/characters';
import { closeSheet, openCharFolderManager, openGlobal, openStarWriter, useFocusSection } from '../views';
import { charDropdownOption, charEditableTabs, exportCharacterCard, hasNativeCharacterForm, isWelcomePageAssistant, nativeCardExport, readCharEditableFields, saveCharEditableFields, triggerCharDropdownAction, triggerNativeCharButton, type CharEditableFields } from '../../st/charActions';
import { charFoldersTick, foldersOfCard } from '../../tools/cards/charFolders';

export const OK = '#2fbf8f';
export const WARN = '#f0a43a';
export const BAD = '#e5484d';

// --------------------------------------------------------------- bits ---

export function LinkText({ text }: { text: string }) {
  return (
    <>
      {splitLinks(text).map((p, i) => ('url' in p
        ? <a key={i} href={p.url} target="_blank" rel="noopener noreferrer">{p.url}</a>
        : <span key={i}>{p.text}</span>))}
    </>
  );
}

export function LongText({ text, limit = 400 }: { text: string; limit?: number }) {
  const [open, setOpen] = useState(false);
  const long = text.length > limit;
  return (
    <div data-stn-part="card" data-stn-frame="card" class="stn-pre">
      <LinkText text={long && !open ? `${text.slice(0, limit)}…` : text} />
      {long && <div><button class="stn-btn stn-btn-small" onClick={() => setOpen(!open)}>{open ? '收起' : '展开全部'}</button></div>}
    </div>
  );
}

/**
 * 列表的「选择」模式（预设、世界书、美化、全局正则）：进去以后页面上只留这个列表，
 * 别的先藏起来，免得挑东西的时候误点到全局设置。点「完成」回到原来的页面和滚动位置。
 * 同时只有一个列表在选择；离开这一页就结束。页面用 `organizing.value === id` 决定藏哪些。
 */
export const organizing = signal<string | null>(null);
export function useOrganize(id: string) {
  const ref = useRef<HTMLDivElement>(null);
  const y = useRef(0);
  useEffect(() => () => { if (organizing.value === id) organizing.value = null; }, [id]);
  const scroller = () => {
    for (let p = ref.current?.parentElement; p; p = p.parentElement) {
      const o = getComputedStyle(p).overflowY;
      if (o === 'auto' || o === 'scroll') return p;
    }
    return null;
  };
  const start = () => { y.current = scroller()?.scrollTop ?? 0; organizing.value = id; requestAnimationFrame(() => { const s = scroller(); if (s) s.scrollTop = 0; }); };
  const stop = () => { const s = scroller(); organizing.value = null; requestAnimationFrame(() => { if (s) s.scrollTop = y.current; }); };
  return { on: organizing.value === id, start, stop, ref };
}

/**
 * 分区：标题在左上，打开酒馆对应编辑面板的按钮（「编辑」「预设设置」…）统一放在右上，
 * 和卡面的「编辑角色」同一个位置（DESIGN.md「按钮」）。
 */
export function Section({ title, tag, hint, actions, children, lintSpacing, sub, bookmark, embedded }: { embedded?: boolean; bookmark?: boolean; title: string; /** 标题右边紧跟的小标签，比如「推荐」 */ tag?: ComponentChildren; hint?: string; actions?: ComponentChildren; children: ComponentChildren; /** 里面有小标题、故意留不一样的间距（ui-audit 不查） */ lintSpacing?: 'ok'; /** 放在另一张卡片里的一组：没有自己的底色，标题小一号 */ sub?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useFocusSection(title, ref);
  return (
    <section ref={ref} data-stn-bookmark={bookmark ? 'heading' : undefined} data-stn-part={sub || embedded ? 'subsection' : 'card'} class={`stn-card-section ${sub ? 'stn-subsec' : ''}`} data-lint-spacing={lintSpacing}>
      <div class="stn-card-section-head">
        <div class="stn-card-section-top">
          <h3 class="stn-card-section-title">{title}{tag}</h3>
          {actions && <div class="stn-card-section-actions">{actions}</div>}
        </div>
        {hint && <p class="stn-card-section-hint">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

/**
 * 「我的备注」：作者 + 随便写的一段（链接、这一版改了什么、怎么用）。平时显示成文字，链接能点；点「编辑」就地改。
 * 以前分开记的链接（名称 + 网址）显示时并进备注，下次保存写成文字。
 */
export function NotesSection({ kind, id, sub, startEditing, onDone }: { kind: SourceKind; id: string; /** 放在列表里（插件那一行下面）：没有自己的底色 */ sub?: boolean; /** 一打开就是编辑 */ startEditing?: boolean; /** 编辑完（完成或取消）时 */ onDone?: () => void }) {
  void sourcesTick.value;
  const v = sourceFor(kind, id);
  const text = [...v.links.map((l) => `${l.label} ${l.url}`), v.notes.trim()].filter(Boolean).join('\n');
  const ownAuthor = v.author && v.author !== v.autoAuthor ? v.author : '';
  const ownAuthor0 = v.author && v.author !== v.autoAuthor ? v.author : '';
  const [editing, setEditingRaw] = useState(!!startEditing);
  const [author, setAuthor] = useState(startEditing ? ownAuthor0 : '');
  const [notes, setNotes] = useState(startEditing ? text : '');
  const setEditing = (v: boolean) => { setEditingRaw(v); if (!v) onDone?.(); };
  const hasAny = Boolean(v.author || v.autoLinks.length || text);
  const start = () => { setAuthor(ownAuthor); setNotes(text); setEditing(true); };
  const save = () => { updateSource(kind, id, { author: author.trim(), notes: notes.trim(), links: [] }); setEditing(false); };
  if (!sub && !editing && !hasAny) {
    return (
      <div class="stm-slim-action-row">
        <span class="stm-slim-label"><i class="fa-solid fa-note-sticky" aria-hidden="true" /> 来源与版本备注</span>
        <button data-stn-intent="create" type="button" class="stm-ghost-pill" onClick={start}><i class="fa-solid fa-plus" aria-hidden="true" /> 添加备注</button>
      </div>
    );
  }
  return (
    <Section sub={sub} title="来源与备注" actions={editing ? undefined : <button type="button" class="stm-ghost-pill" onClick={start}>编辑</button>}>
      {editing ? (
        <div class="stn-notes-edit">
          <label class="stn-field">
            <span class="stn-field-label">作者</span>
            <input class="text_pole" placeholder={v.autoAuthor ? `${v.autoAuthor}（插件自带，可改）` : '作者名字'} value={author} onInput={(e) => setAuthor((e.currentTarget as HTMLInputElement).value)} />
          </label>
          <label class="stn-field">
            <span class="stn-field-label">备注</span>
            <textarea class="text_pole" rows={5} placeholder="链接、这一版改了什么、怎么用……想记什么都行" value={notes} onInput={(e) => setNotes((e.currentTarget as HTMLTextAreaElement).value)} />
          </label>
          <div class="stn-row stn-notes-btns">
            <button type="button" class="stn-btn stn-btn-small" onClick={() => setEditing(false)}>取消</button>
            <button data-stn-intent="save" type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={save}>完成</button>
          </div>
        </div>
      ) : (
        <div class="stn-notes">
          {v.author && <div>作者 <b>{v.author}</b></div>}
          {v.autoLinks.map((l) => <div key={l.url}>{l.label} <LinkText text={l.url} /></div>)}
          {text && <div class="stn-notes-text"><LinkText text={text} /></div>}
          {!text && !v.author && !v.autoLinks.length && <small class="stn-muted">暂无备注。可记录作者、来源链接或版本修改内容。</small>}
        </div>
      )}
    </Section>
  );
}

export const STATUS_CHIP: Record<ExtStatus, { color: string; text: string }> = {
  enabled: { color: OK, text: '已启用' },
  disabled: { color: WARN, text: '已装，未启用' },
  missing: { color: BAD, text: '未安装' },
};

const CONTACT_LABEL = { discord: 'Discord', qq: 'QQ', qqgroup: 'QQ 群', url: '链接' } as const;

export function inputValue(e: Event): string {
  return (e.currentTarget as HTMLInputElement).value;
}

// ------------------------------------------------------------ header ---

/**
 * 角色档案里的按钮在哪里打开都一样。编辑角色、编辑这张卡的正则和脚本，酒馆只能对正在聊的卡做，
 * 所以看的不是正在聊的卡时（比如从全局工具箱点进来），先打开这张卡，再打开对应的面板。
 */
export async function withCardOpen(info: CardInfo, then: () => void | Promise<void>): Promise<void> {
  if (currentCharacter()?.avatar !== info.avatar) {
    const target = findChar(info.avatar);
    if (!target || !canSwitchChat()) return;
    closeSheet();
    await ctx().selectCharacterById(target.chid);
    if (currentCharacter()?.avatar !== info.avatar) return;
    // 换卡时会关掉开着的面板，等它关完再打开。
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  if (currentCharacter()?.avatar === info.avatar) await then();
}

async function withNativeCardForm(info: CardInfo, run: () => void): Promise<void> {
  await withCardOpen(info, async () => {
    if (!hasNativeCharacterForm(info.avatar)) {
      const target = findChar(info.avatar);
      if (!target) return;
      await ctx().selectCharacterById(target.chid);
    }
    if (currentCharacter()?.avatar !== info.avatar || !hasNativeCharacterForm(info.avatar)) {
      throw new Error('酒馆未打开这张角色卡的原生表单');
    }
    run();
  });
}

export function CardHeader({ info, embedded, onToggleNotes, notesOpen, onToggleDesc, descOpen, onAvatarRotation }: {
  info: CardInfo; embedded?: boolean; onToggleNotes?: () => void; notesOpen?: boolean; onToggleDesc: () => void; descOpen?: boolean; onAvatarRotation?: () => void;
}) {
  void charFoldersTick.value;
  const [firstLine, ...rest] = info.version.split(/\r?\n/);
  const metaParts = [info.creator ? `@${info.creator}` : '', firstLine ? `${firstLine}` : ''].filter(Boolean);
  const linkCount = (info.record?.links?.length ?? 0) + info.contacts.length + (info.autoSource ? 1 : 0);
  const cFolders = foldersOfCard(info.avatar);

  return (
    <>
      <div class="stm-card-hero-inner">
        <img class="stm-card-cover" src={thumbnailUrl(info.avatar)} alt="" loading="lazy" />
        <div class="stm-card-hero-main">
          <div class="stm-card-hero-top">
            <b class="stm-card-hero-name">{info.name}</b>
            <CardActionsMenu info={info} onAvatarRotation={onAvatarRotation} />
          </div>
          {metaParts.length > 0 && (
            rest.length ? (
              <details class="stn-inline-details stm-card-ver-details">
                <summary class="stm-card-hero-meta">{metaParts.join(' · ')}（+{rest.length} 行记录）</summary>
                <div data-stn-part="card" data-stn-frame="card" class="stn-pre">{rest.join('\n')}</div>
              </details>
            ) : (
              <div class="stm-card-hero-meta">{metaParts.join(' · ')}</div>
            )
          )}
          {(cFolders.length > 0 || info.tags.length > 0) && (
            <div class="stm-card-hero-tags">
              {cFolders.map((f) => (
                <button key={`f:${f}`} type="button" data-stn-part="badge" class="stm-hero-tag folder" title="管理角色分类" onClick={() => openCharFolderManager(f)}>
                  <i class="fa-solid fa-folder" aria-hidden="true" /> {f}
                </button>
              ))}
              {info.tags.slice(0, Math.max(0, 6 - cFolders.length)).map((t) => <span key={t} data-stn-part="badge" class="stm-hero-tag">{t}</span>)}
              {info.tags.length + cFolders.length > 6 && <span class="stm-hero-tag more">+{info.tags.length + cFolders.length - 6}</span>}
            </div>
          )}
        </div>
      </div>
      <div class="stm-card-hero-acts">
        <button type="button" data-stn-action="primary" class={`stm-ghost-pill primary ${descOpen ? 'active' : ''}`} aria-expanded={descOpen} onClick={onToggleDesc}>
          <i class="fa-solid fa-pen-to-square" aria-hidden="true" /> 编辑设定
        </button>
        <button type="button" class="stm-ghost-pill" title="设置此角色的所属分类夹" onClick={() => openCharFolderManager(cFolders[0])}>
          <i class="fa-solid fa-folder-open" aria-hidden="true" /> {cFolders.length ? '改分类' : '归分类'}
        </button>
        {onToggleNotes && (
          <button type="button" class={`stm-ghost-pill ${notesOpen ? 'active' : ''}`} aria-expanded={notesOpen} onClick={onToggleNotes}>
            <i class="fa-solid fa-link" aria-hidden="true" /> 备注与来源{linkCount > 0 ? ` (${linkCount})` : ''}
          </button>
        )}
        {!embedded && !info.isCurrent && currentCharacter() && (
          <button type="button" class="stm-ghost-pill" onClick={() => { archiveTarget.value = null; }}>回到当前卡</button>
        )}
      </div>
    </>
  );
}


export function CardActionsMenu({ info, onAvatarRotation, inline }: {
  info: CardInfo; onAvatarRotation?: () => void; inline?: 'manage' | 'cover';
}) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const pop = menu.current;
    const bounds = anchor.current?.getBoundingClientRect();
    if (!open || !pop || !bounds) return;
    pop.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
    if (isPhone()) return;
    const height = pop.offsetHeight;
    const top = bounds.bottom + height + 12 < window.innerHeight ? bounds.bottom + 6 : bounds.top - height - 6;
    pop.style.top = `${Math.max(8, top)}px`;
    pop.style.left = `${Math.max(8, Math.min(bounds.right - pop.offsetWidth, window.innerWidth - pop.offsetWidth - 8))}px`;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const away = (event: Event) => {
      const target = event.target as Node;
      if (!anchor.current?.contains(target) && !menu.current?.contains(target)) close();
    };
    const scroll = (event: Event) => {
      if (!menu.current?.contains(event.target as Node)) close();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      close();
      anchor.current?.focus();
    };
    document.addEventListener('pointerdown', away, true);
    window.addEventListener('keydown', escape, true);
    window.addEventListener('scroll', scroll, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('pointerdown', away, true);
      window.removeEventListener('keydown', escape, true);
      window.removeEventListener('scroll', scroll, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);

  const run = (action: () => void | Promise<void>) => {
    setOpen(false);
    if (inline) backCurrent();
    void (async () => {
      try { await action(); }
      catch (error) {
        console.warn('[StarMap] character action failed', error);
        toast('error', '没能完成角色卡操作，请重试或打开酒馆原卡。');
      }
    })();
  };
  const native = (action: () => void) => run(() => withNativeCardForm(info, action));
  const exportCard = (format: 'png' | 'json') => {
    const option = nativeCardExport(format);
    if (option) native(() => option.click());
    else run(() => exportCharacterCard(info.avatar, format));
  };
  const assistantOn = (open || inline) && isWelcomePageAssistant(info.avatar);
  const item = (icon: string, label: string, action: () => void, options?: { hint?: string; danger?: boolean }) => (
    <button data-stn-part="menu-item" type="button" class={`stm-more-item${options?.danger ? ' is-danger' : ''}`} role="menuitem" onClick={action}>
      <span><i class={`fa-solid ${icon} fa-fw`} aria-hidden="true" /> {label}</span>
      {options?.hint && <small>{options.hint}</small>}
    </button>
  );
  if (inline === 'cover') return <CoverView key={info.avatar} avatar={info.avatar} name={info.name}
    rotate={onAvatarRotation} upload={file => native(() => {
      if (!file) return triggerNativeCharButton('#add_avatar_button');
      const input = document.querySelector<HTMLInputElement>('input#add_avatar_button[type=file]');
      if (!input) throw Error('找不到原生封面上传入口');
      const transfer = new DataTransfer();
      transfer.items.add(file);
      input.files = transfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    })} />;
  const content = (open || inline) && <div class="stm-card-more-content">
    {inline && <>
      {item('fa-book-open', '角色世界书', () => openCurrent({ id: 'worlds' }))}
      {item('fa-note-sticky', '备注与来源', () => openCurrent({ id: 'remarks' }))}
      {item('fa-folder-open', '分类与标签', () => openCharFolderManager(foldersOfCard(info.avatar)[0]))}
      {onAvatarRotation && item('fa-images', '头像轮换', onAvatarRotation)}
      {item('fa-image', '更换封面', () => openCurrent({ id: 'cover' }))}
      {item('fa-address-card', '原卡资料', () => openCurrent({ id: 'original' }))}
      <div class="stm-more-div" />
    </>}
    <div class="stm-more-label">更新与导出</div>
    {item('fa-feather-pointed', '在星撰中编辑', () => {
      setOpen(false);
      openStarWriter(info.avatar);
    })}
    <div class="stm-card-export-row">
      <span>导出角色卡</span>
      <span class="stm-card-export-pills">
        <button data-stn-intent="export" data-stn-part="menu-item" type="button" role="menuitem" class="stm-export-pill" onClick={() => exportCard('png')}>PNG</button>
        <button data-stn-intent="export" data-stn-part="menu-item" type="button" role="menuitem" class="stm-export-pill" onClick={() => exportCard('json')}>JSON</button>
      </span>
    </div>
    {charDropdownOption('replace_update') && item('fa-arrows-rotate', '替换 / 更新角色卡', () => native(() => triggerCharDropdownAction('replace_update')), { hint: '保留存档' })}
    {item('fa-copy', '复制为新角色卡', () => native(() => triggerNativeCharButton('#dupe_button')))}
    <div class="stm-more-div" />
    <div class="stm-more-label">管理与外观</div>
    {charDropdownOption('renameCharButton') && item('fa-i-cursor', '重命名角色卡', () => native(() => triggerCharDropdownAction('renameCharButton')))}
    {!inline && onAvatarRotation && item('fa-images', '头像轮换池', () => run(onAvatarRotation))}
    {!inline && item('fa-image', '更换封面头像', () => native(() => triggerNativeCharButton('#add_avatar_button')))}
    {charDropdownOption('set_as_assistant') && item('fa-user-graduate', assistantOn ? '取消欢迎页助理' : '设为欢迎页助理', () => native(() => triggerCharDropdownAction('set_as_assistant')))}
    {inline ? item('fa-arrow-up-right-from-square', '酒馆原生角色卡管理', () => {
      closePanelThen(() => openNativeDrawerFromSheet('characters'));
    }) : item('fa-arrow-up-right-from-square', '跳转酒馆原卡', () => native(() => openDrawer('characters')))}
    {!info.isCurrent && item('fa-comment', '去聊天', () => run(() => withCardOpen(info, () => {})))}
    <div class="stm-more-div" />
    {item('fa-trash-can', '删除角色卡', () => run(async () => {
      const target = listCharacters().find((card) => card.key === `c:${info.avatar}`);
      if (target) await deleteCharacters([target]);
    }), { danger: true })}
  </div>;

  if (inline) return <div data-stn-part="menu" role="menu" aria-label={info.name}>{content}</div>;
  return <div class="stm-card-more-wrap">
    <button type="button" ref={anchor} class={`stm-ghost-pill stm-card-more-btn ${open ? 'active' : ''}`}
      title="更多角色卡操作" aria-label="更多角色卡操作" aria-haspopup="menu" aria-expanded={open}
      onClick={() => setOpen((value) => !value)}>
      <i class="fa-solid fa-ellipsis" aria-hidden="true" />
    </button>
    {content && (isPhone()
      ? <Menu title={info.name} cls="stm-card-more-pop" menuRef={menu} onClose={() => setOpen(false)}>{content}</Menu>
      : createPortal(<div data-stn-part="menu" class="stn-float-menu stm-card-more-pop" role="menu" aria-label={info.name} ref={menu}>{content}</div>, document.body))}
  </div>;
}

export function CardInlineEditor({ info, onClose, original }: { info: CardInfo; onClose: () => void; original?: boolean }) {
  const char = findChar(info.avatar)?.char;
  if (!char || char.shallow) return <div class="stm-card-desc-editor" role="status">正在加载角色设定…</div>;
  return <CardEditableForm key={info.avatar} original={original} info={info} onClose={onClose} fields={readCharEditableFields(char)} />;
}

function CardEditableForm({ info, onClose, fields, original }: { info: CardInfo; onClose: () => void; fields: CharEditableFields; original?: boolean }) {
  const local = useContext(CardLocalNav);
  const saved = useRef(false);
  const initial = useRef(fields);
  const originalName = useRef(info.name);
  const [displayName, setDisplayName] = useState(info.name);
  const [tab, setTab] = useState<keyof CharEditableFields>('description');
  const [draft, setDraft] = useState(fields);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const dirty = (original && displayName.trim() !== originalName.current) || charEditableTabs.some(({ key }) => draft[key] !== initial.current[key]);
  useLayoutEffect(() => {
    if (!local) return;
    return registerCardLocalGuard(() => saved.current || (!saving && (
      !dirty || confirmDiscard('角色设定')
    )));
  }, [local, saving, dirty, draft, displayName]);
  const label = charEditableTabs.find((entry) => entry.key === tab)?.label;

  const onSave = async () => {
    setSaving(true);
    setError('');
    try {
      await saveCharEditableFields(info.avatar, initial.current, draft,
        original ? { before: originalName.current, after: displayName } : undefined);
      saved.current = true;
      onClose();
    } catch (cause) {
      console.warn('[StarMap] character settings save failed', cause);
      setError('保存失败，请重试。');
    } finally {
      setSaving(false);
    }
  };

  if (original) return (
    <div class="stm-current-original">
      <label>角色名称<input class="stn-input" aria-label="角色名称" value={displayName} disabled={saving}
        onInput={(event) => setDisplayName(inputValue(event))} /></label>
      <small>{displayName.trim() ? '只改卡内显示名，不改文件名和已有聊天。' : '角色名称不能为空。'}</small>
      {charEditableTabs.map(({ key, label: title }) => (
        <label key={key}>{title}
          <textarea class="stn-textarea" rows={key === 'description' ? 5 : 3} aria-label={title} value={draft[key]} disabled={saving}
            onInput={(event) => setDraft({ ...draft, [key]: inputValue(event) })} />
        </label>
      ))}
      {error && <div class="stm-desc-error" role="alert">{error}</div>}
      <div class="stm-current-save">
        <button type="button" class="stm-ghost-pill" disabled={saving} onClick={onClose}>取消</button>
        <button data-stn-intent="save" type="button" class="stm-ghost-pill primary" disabled={saving || !dirty || !displayName.trim()} onClick={() => void onSave()}>
          {saving ? '保存中…' : '保存原卡'}
        </button>
      </div>
    </div>
  );

  return (
    <div class="stm-card-desc-editor">
      <div data-stn-part="segments" class="stm-desc-tab-group">
        {charEditableTabs.map(({ key, label: title }) => (
          <button key={key} type="button" class={`stm-desc-tab ${tab === key ? 'active' : ''}`} aria-pressed={tab === key} onClick={() => setTab(key)}>
            {title}
          </button>
        ))}
      </div>
      <textarea class="stn-textarea stm-desc-textarea" rows={6} value={draft[tab]} aria-label={label} disabled={saving}
        onInput={(event) => setDraft({ ...draft, [tab]: inputValue(event) })} />
      {error && <div class="stm-desc-error" role="alert">{error}</div>}
      <div class="stm-desc-foot">
        <span class="stm-desc-count">{draft[tab].length} 字</span>
        <div class="stm-desc-foot-acts">
          <button type="button" class="stm-ghost-pill" disabled={saving} onClick={onClose}>{local ? '返回' : '收起'}</button>
          <button data-stn-intent="save" type="button" class="stm-ghost-pill primary" disabled={saving} onClick={() => { void onSave(); }}>
            {saving ? '保存中…' : '保存设定'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------ source ---

/** `bare`: 只要内容（放进「卡面」那一块里），不要外面的分区框。 */
export function SourceSection({ info, bare }: { info: CardInfo; bare?: boolean }) {
  const rec = info.record;
  const links = rec?.links ?? [];
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [adding, setAdding] = useState(false);
  // 正在改的那条链接（序号），和它的草稿
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const editOk = !!normalizeUrl(editUrl);
  const saveEdit = () => {
    if (editIdx === null || !editOk) return;
    updateRecord(info.avatar, info.name, { links: links.map((l, j) => (j === editIdx ? { label: editLabel.trim() || '链接', url: normalizeUrl(editUrl) } : l)) });
    setEditIdx(null);
  };
  const urlOk = !!normalizeUrl(url);

  const addLink = () => {
    if (!urlOk) return;
    updateRecord(info.avatar, info.name, { links: [...links, { label: label.trim() || '链接', url: normalizeUrl(url) }] });
    setLabel('');
    setUrl('');
    setAdding(false);
  };
  // 删链接收在每行的「⋯」里（不和「打开」挨着，免得误点）；删完可以撤销
  const removeLink = (i: number) => {
    const before = links;
    const gone = links[i];
    updateRecord(info.avatar, info.name, { links: links.filter((_, j) => j !== i) });
    toast('success', `已删除链接「${gone.label}」。点这里撤销。`, APP_NAME, { onclick: () => updateRecord(info.avatar, info.name, { links: before }), timeOut: 8000 });
  };
  const linkMenu = (i: number, anchor: HTMLElement) => {
    const l = links[i];
    openFloatMenu(anchor, l.label, [
      { label: '编辑', icon: 'fa-pen', run: () => { setEditLabel(l.label); setEditUrl(l.url); setEditIdx(i); } },
      { intent: 'copy' as const, label: '复制链接', icon: 'fa-copy', run: async () => { try { await navigator.clipboard.writeText(l.url); toast('success', '已复制链接。'); } catch { toast('error', '没能复制。请手动选中链接复制。'); } } },
      { intent: 'delete' as const, label: '删除', icon: 'fa-trash-can', danger: true, run: () => removeLink(i) },
    ]);
  };

  const body = (
    <>
      {(info.contacts.length > 0 || info.autoSource) && (
        <div class="stn-card-sub">
          <small class="stn-muted">卡里的联系方式</small>
          <div class="stn-chips">
            {info.contacts.map((c, i) => (c.kind === 'url'
              ? <a key={i} href={c.value} target="_blank" rel="noopener noreferrer">{c.value}</a>
              : <Chip key={i} title="从卡的作者信息里找到的">{CONTACT_LABEL[c.kind]} {c.value}</Chip>))}
            {info.autoSource && <a href={info.autoSource} target="_blank" rel="noopener noreferrer">{info.autoSource}</a>}
          </div>
        </div>
      )}
      {info.creatorNotes.trim() && (
        <div class="stn-card-sub">
          <small class="stn-muted">卡里的备注</small>
          <LongText text={info.creatorNotes} />
        </div>
      )}

      <div class="stn-card-sub">
        <small class="stn-muted">链接</small>
        {/* 整行点一下就是打开链接（新标签页）；右边的「⋯」里是复制、删除 */}
        {links.length > 0 && (
          <div class="stn-linklist">
            {links.map((l, i) => (editIdx === i ? (
              <div key={i} class="stn-form-row stn-linkitem-edit">
                <input class="text_pole stn-input stn-w-label" placeholder="名称，如发布帖" aria-label="链接名称" value={editLabel} onInput={(e) => setEditLabel(inputValue(e))} />
                <input class="text_pole stn-input" placeholder="https://…" aria-label="网址" value={editUrl} autoFocus onInput={(e) => setEditUrl(inputValue(e))} onKeyDown={(e) => { if (e.key === 'Enter') saveEdit(); if (e.key === 'Escape') setEditIdx(null); }} />
                <button data-stn-intent="save" class="stn-btn stn-btn-primary" disabled={!editOk} onClick={saveEdit}>保存</button>
                <button class="stn-btn" onClick={() => setEditIdx(null)}>取消</button>
              </div>
            ) : (
              <div key={i} class="stn-linkitem">
                <a class="stn-linkitem-main" href={l.url} target="_blank" rel="noopener noreferrer" title={`打开 ${l.url}`}>
                  <i class={`fa-${/discord\.(com|gg)/i.test(l.url) ? 'brands fa-discord' : 'solid fa-link'} fa-fw stn-linkitem-icon`} aria-hidden="true" />
                  <span class="stn-linkitem-text"><span class="stn-linkitem-label">{l.label}</span><small class="stn-linkitem-url">{l.url.replace(/^https?:\/\//, '')}</small></span>
                  <i class="fa-solid fa-arrow-up-right-from-square stn-linkitem-go" aria-hidden="true" />
                </a>
                <button type="button" class="stn-linkitem-more" title="编辑、复制、删除" aria-label="更多" aria-haspopup="menu" onClick={(e) => linkMenu(i, e.currentTarget as HTMLElement)}>
                  <i class="fa-solid fa-ellipsis" />
                </button>
              </div>
            )))}
          </div>
        )}
        {adding ? (
          <div class="stn-form-row">
            <input class="text_pole stn-input stn-w-label" placeholder="名称，如发布帖" value={label} onInput={(e) => setLabel(inputValue(e))} />
            <input class="text_pole stn-input" placeholder="https://…" value={url} autoFocus onInput={(e) => setUrl(inputValue(e))} onKeyDown={(e) => { if (e.key === 'Enter') addLink(); if (e.key === 'Escape') setAdding(false); }} />
            <button data-stn-intent="create" class="stn-btn stn-btn-primary" disabled={!urlOk} onClick={addLink}>添加</button>
            <button class="stn-btn" onClick={() => { setAdding(false); setLabel(''); setUrl(''); }}>取消</button>
          </div>
        ) : (
          <button data-stn-intent="create" type="button" class="stn-linkbtn stn-self-start" onClick={() => setAdding(true)}>＋ 添加链接</button>
        )}
      </div>

      <div class="stn-card-sub">
        {(rec?.notes || editing) && (
          <div class="stn-row-between">
            <small class="stn-muted">作者说明</small>
            {!editing && <IconBtn icon="fa-pen" title="编辑作者说明" onClick={() => { setDraft(rec?.notes ?? ''); setEditing(true); }} />}
          </div>
        )}
        {editing ? (
          <>
            <textarea class="text_pole stn-textarea" rows={10} value={draft} placeholder="把发布帖里的推荐设置、玩法和注意事项粘进来。网址会自动变成链接。" onInput={(e) => setDraft((e.currentTarget as HTMLTextAreaElement).value)} />
            <div class="stn-row">
              <button data-stn-intent="save" class="stn-btn stn-btn-primary" onClick={() => { updateRecord(info.avatar, info.name, { notes: draft }); setEditing(false); }}>保存</button>
              <button class="stn-btn" onClick={() => setEditing(false)}>取消</button>
            </div>
          </>
        ) : rec?.notes ? <LongText text={rec.notes} limit={600} /> : <button data-stn-intent="create" type="button" class="stn-linkbtn stn-self-start" onClick={() => { setDraft(''); setEditing(true); }}>＋ 添加作者说明</button>}
      </div>
    </>
  );
  return bare ? body : <Section title="来源和作者说明">{body}</Section>;
}

// ---------------------------------------------------- preset & extensions ---

/** 分区右上角的面板入口，带 ↗ 表示会打开目标面板。 */
export function OpenBtn({ label, title, onClick }: { label: string; title: string; onClick: () => void }) {
  return <button type="button" class="stn-btn stn-btn-small" title={title} onClick={onClick}>{label} ↗</button>;
}

/** 一个只有图标的按钮（有边框，看得出能点）。 */
function IconBtn({ icon, title, onClick }: { icon: string; title: string; onClick: () => void }) {
  return <button data-stn-part="icon" type="button" class="stn-iconbtn" title={title} aria-label={title} onClick={onClick}><i class={`fa-solid ${icon}`} /></button>;
}

export const personaTick = signal(0);
let personaWatch = false;
export function watchPersonas(): void {
  if (personaWatch) return;
  personaWatch = true;
  const c = ctx();
  const bump = () => { personaTick.value++; };
  for (const k of ['PERSONA_CHANGED', 'PERSONA_CREATED', 'PERSONA_UPDATED', 'PERSONA_RENAMED', 'PERSONA_DELETED', 'SETTINGS_UPDATED']) {
    const ev = c.eventTypes?.[k];
    if (ev) c.eventSource?.on(ev, bump);
  }
}

type Conn = { type: string; id: string };
const isCardConn = (avatar: string) => (x: Conn) => x.type === 'character' && x.id === avatar;

export function boundPersonas(avatar: string): string[] {
  const c = ctx();
  const d = c.powerUserSettings?.persona_descriptions ?? {};
  const fromConns = Object.keys(d).filter((id) => (d[id]?.connections as Conn[] | undefined)?.some(isCardConn(avatar)));
  const rawChar = (c.characters ?? []).find((ch: { avatar?: string; name?: string }) => ch?.avatar === avatar);
  const fromLuker = extractLukerDedicatedIds(rawChar);
  // Luker 环境下衣柜以软关联记录 boundCharacters，这里一并合并展示
  const isLuker = typeof loaded.personas?.setCharacterDedicatedPersonaEntries === 'function';
  const charNameLower = String(rawChar?.name ?? '').trim().toLowerCase();
  const pwProfiles = isLuker && charNameLower ? (c.extensionSettings?.['st-persona-wardrobe']?.profiles ?? {}) : {};
  const fromWardrobe = isLuker && charNameLower
    ? Object.keys(pwProfiles).filter((id) =>
        c.powerUserSettings?.personas?.[id] !== undefined
        && Array.isArray(pwProfiles[id]?.boundCharacters)
        && pwProfiles[id].boundCharacters.some((n: string) => String(n ?? '').trim().toLowerCase() === charNameLower),
      )
    : [];
  return [...new Set([...fromLuker, ...fromConns, ...fromWardrobe])];
}

function syncWardrobeProfileBoundChar(personaId: string, charAvatar: string, add: boolean): void {
  const c = ctx();
  const rawChars = (c.characters ?? []) as { avatar?: string; name?: string }[];
  const targetChar = rawChars.find((ch) => ch?.avatar === charAvatar);
  const charName = String(targetChar?.name ?? '').trim();
  if (!charName) return;
  const es = c.extensionSettings;
  if (!es) return;
  if (add) {
    const store = (es['st-persona-wardrobe'] ??= { profiles: {} });
    store.profiles ??= {};
    const prof = (store.profiles[personaId] ??= { boundCharacters: [], groups: [], presets: [] });
    if (!Array.isArray(prof.boundCharacters)) prof.boundCharacters = [];
    if (!prof.boundCharacters.some((n: string) => String(n).trim().toLowerCase() === charName.toLowerCase())) {
      prof.boundCharacters.push(charName);
    }
    return;
  }
  const prof = es['st-persona-wardrobe']?.profiles?.[personaId];
  if (!prof || !Array.isArray(prof.boundCharacters)) return;
  // 解绑时：若同名其他角色卡也未绑定该人设，则一并从衣柜 boundCharacters 移除，防止旧关联回弹
  const stillBoundElsewhere = rawChars.some(
    (ch) => ch?.avatar && ch.avatar !== charAvatar
      && String(ch.name ?? '').trim().toLowerCase() === charName.toLowerCase()
      && (extractLukerDedicatedIds(ch).includes(personaId)
        || Boolean((c.powerUserSettings?.persona_descriptions?.[personaId]?.connections as Conn[] | undefined)?.some(isCardConn(ch.avatar)))),
  );
  if (!stillBoundElsewhere) {
    prof.boundCharacters = prof.boundCharacters.filter(
      (n: string) => String(n).trim().toLowerCase() !== charName.toLowerCase(),
    );
  }
}

/**
 * 把人设绑到这张卡：
 * - 原版酒馆 / TRT：100% 走原版 `persona_descriptions[id].connections`；
 * - Luker 分支：若该卡仅设唯一 1 个默认人设（`!allowMulti`），同步写 `dedicated_personas`；
 *   若开启多关联且该卡已有其他候选人设，则转为衣柜软关联并清掉卡面 `dedicated_personas` 硬锁，避免 Luker 强切第 1 个。
 */
export function bindPersona(id: string, avatar: string): void {
  const c = ctx();
  const pu = c.powerUserSettings;
  if (!ensureDescriptor(id)) return;
  const all = pu.persona_descriptions;
  const allowMulti = Boolean(pu.persona_allow_multi_connections);
  const existingOthers = boundPersonas(avatar).filter((x) => x !== id);
  if (!allowMulti) {
    for (const k of Object.keys(all)) {
      if (k !== id && all[k].connections) {
        all[k].connections = all[k].connections.filter((x: Conn) => !isCardConn(avatar)(x));
      }
    }
    for (const oldId of existingOthers) {
      syncWardrobeProfileBoundChar(oldId, avatar, false);
    }
  }
  all[id].connections = [...(all[id].connections ?? []).filter((x: Conn) => !isCardConn(avatar)(x)), { type: 'character', id: avatar }];
  syncWardrobeProfileBoundChar(id, avatar, true);
  const isLuker = typeof loaded.personas?.setCharacterDedicatedPersonaEntries === 'function';
  if (isLuker && allowMulti && existingOthers.length > 0) {
    // Luker 下同一张卡关联 >= 2 个人设时，清空卡面硬锁，改由衣柜候选池与开新档弹窗接管
    for (const oldId of existingOthers) {
      void syncLukerCharacterDedicatedPersona(oldId, avatar, 'unbind').then(() => { personaTick.value++; });
    }
  } else {
    void syncLukerCharacterDedicatedPersona(id, avatar, 'bind', allowMulti).then(() => { personaTick.value++; });
  }
  c.saveSettingsDebounced();
  personaTick.value++;
}

export function unbindPersona(id: string, avatar: string): void {
  const c = ctx();
  const d = c.powerUserSettings?.persona_descriptions?.[id];
  if (d?.connections) {
    d.connections = d.connections.filter((x: Conn) => !isCardConn(avatar)(x));
  }
  void syncLukerCharacterDedicatedPersona(id, avatar, 'unbind').then(() => { personaTick.value++; });
  syncWardrobeProfileBoundChar(id, avatar, false);
  c.saveSettingsDebounced();
  personaTick.value++;
}

export function ExtSection({ info, bare }: { info: CardInfo; bare?: boolean }) {
  const installed = installedExtensions();
  const list = requiredExtensions(info);
  const manual = info.record?.extensions ?? [];
  const [pick, setPick] = useState('');
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const listed = new Set(list.map((l) => extStatus(l.req, installed).match?.id).filter(Boolean));
  const add = () => {
    const req = pick === '__other' ? { name: name.trim(), url: normalizeUrl(url) || undefined } : { name: pick };
    if (!req.name) return;
    updateRecord(info.avatar, info.name, { extensions: [...manual, req] });
    setPick('');
    setName('');
    setUrl('');
  };
  // 角色档案的「插件」一块（收起 / 展开）里只要内容；全局工具箱的卡详情还是一整块
  const Wrap = ({ children }: { children: ComponentChildren }) => (bare ? <div class="stn-fold-list">{children}</div>
    : <Section title="需要的插件" actions={<OpenBtn label="插件设置" title="打开扩展面板，安装和设置插件" onClick={() => openGlobal('plugins', { asSheet: true })} />}>{children}</Section>);
  return (
    <Wrap>
      {list.map((l, i) => {
        const st = extStatus(l.req, installed);
        const chip = STATUS_CHIP[st.status];
        return (
          <div key={`${l.req.name}${i}`}>
          <div class="stn-link-row">
            <Chip color={chip.color}>{chip.text}</Chip>
            <span class="stn-env-name">{st.match?.name ?? l.req.name}</span>
            {l.auto && <small class="stn-muted">{l.reason}</small>}
            {st.status === 'missing' && l.req.url && <a href={l.req.url} target="_blank" rel="noopener noreferrer">安装地址</a>}
            {!l.auto && <button data-stn-intent="delete" class="stn-btn stn-btn-small stn-push" title="从列表里删除" onClick={() => updateRecord(info.avatar, info.name, { extensions: manual.filter((m) => m !== l.req) })}>删除</button>}
          </div>
          {st.match && <SourceLine kind="plugin" id={st.match.id} />}
          </div>
        );
      })}
      <div class="stn-form-row">
        <select class="text_pole stn-select" value={pick} onChange={(e) => setPick((e.currentTarget as HTMLSelectElement).value)}>
          <option value="">添加需要的插件…</option>
          {installed.filter((e) => !listed.has(e.id)).map((e) => <option key={e.id} value={e.id}>{e.name}{e.enabled ? '' : '（未启用）'}</option>)}
          <option value="__other">没装的插件（手动填写）…</option>
        </select>
        {pick && pick !== '__other' && <button data-stn-intent="create" class="stn-btn" onClick={add}>添加</button>}
      </div>
      {pick === '__other' && (
        <div class="stn-form-row">
          <input class="text_pole stn-input stn-w-label" placeholder="插件名" value={name} onInput={(e) => setName(inputValue(e))} />
          <input class="text_pole stn-input" placeholder="安装地址（选填）" value={url} onInput={(e) => setUrl(inputValue(e))} />
          <button data-stn-intent="create" class="stn-btn" disabled={!name.trim()} onClick={add}>添加</button>
        </div>
      )}
    </Wrap>
  );
}

// ------------------------------------------------------------ lorebook ---

export function DiffList({ title, entries }: { title: string; entries: { comment: string; content: string }[] }) {
  if (!entries.length) return null;
  return (
    <details class="stn-inline-details">
      <summary>{title} {entries.length} 条</summary>
      <ul class="stn-diff-list">
        {entries.slice(0, 30).map((e, i) => <li key={i}><b>{e.comment || '（无标题）'}</b> <small class="stn-muted">{e.content.slice(0, 60)}</small></li>)}
        {entries.length > 30 && <li class="stn-muted">…还有 {entries.length - 30} 条</li>}
      </ul>
    </details>
  );
}
