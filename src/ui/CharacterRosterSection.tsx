import { SearchField } from './SearchField';
import { useTouchStudio } from './useStudioMobile';
import { useCardLocalHost } from './pages/CardLocalNav';
import { DrawSheet } from './current/DrawSheet';
import { CurrentLine } from './current/Line';
import { IllustMobileSheet, IllustSheetConfirm } from './IllustMobileSheet';
import './illustEditorGalleryMobile.css';
/**
 * 星港 · 统一角色库（全局角色库 + 本卡角色库 + 参考图垫图）：
 * 1. 「参考图垫图」（仅打开角色卡时可见 · 同卡共享）：一行开关用本卡封面原图、一行开关用当前 User 头像垫图；
 * 2. 「全局角色库」（可折叠 · 跨所有角色卡通用 · AI 永不自动覆写）：适合放固定 User 形象或常驻角色，支持「导图建角色」与「导入 User」，每张卡右侧带独立开关；
 * 3. 「本卡角色库」（可折叠 · 同角色卡所有存档共用）：支持「导图建角色」、「AI 识别本卡人物」与「从柏宝书同步人物」，同名时自动覆盖全局；
 * 4. 点击任意角色弹出独立编辑窗（支持「分项填写 ↔ 整串 Tag」切换、Ctrl+V 粘贴参考图、AI 识图填外貌、克隆副本、提升为全局与 JSON 导入导出）。
 */
import { createPortal } from 'preact/compat';
import { useEffect, useRef, useState } from 'preact/hooks';
import {
  CHAR_ROSTER_FIELD_LABELS,
  CHAR_ROSTER_FIELDS,
  composeRosterStaticTags,
  composeRosterSubjectTag,
  emptyRosterFields,
  looksLikeBookOrCardTitle,
  matchRosterEntrySearch,
  normalizeRosterKeyName,
  parseAliasesInput,
  synthesizeNaturalFaceLock,
  type RosterCharacterEntry,
  type RosterCharacterFields,
} from '../core/charRoster';
import { personaThumb } from '../st/personas';
import { askText, confirmText, ctx, currentCharacter, toast } from '../st/st';
import { thumbnailUrl } from '../tools/cards/cards';
import {
  activeCardScopeKey,
  activeUserInfo,
  autoBuildChatRosterWithAI,
  cardCoverDirectUrl,
  copyGlobalEntryToChat,
  deleteCardRosterEntry,
  deleteChatCharacterSnapshot,
  deleteGlobalRosterEntry,
  exportRosterToJsonFile,
  extractAppearanceTagsWithAI,
  extractCardCoverFaceWithAI,
  extractCurrentUserToRosterWithAI,
  extractVisualCharacterFieldsFromImage,
  getCardLockPrefs,
  getCardRosterEntries,
  getCharacterTimelineSnapshots,
  getGlobalRosterEntries,
  getIllustConfig,
  activeMemoryBookNames,
  hasBaiBaiBookAvailable,
  illustTick,
  importRosterFromJsonText,
  parseCharacterDraftFromImageFile,
  promoteChatEntryToGlobal,
  recordChatFloorSnapshots,
  syncBaiBaiBookCharactersToRoster,
  syncFromBaiBaiImage,
  syncFromChatu8,
  updateCardLockPrefs,
  updateIllustConfig,
  uploadCharacterRefImageFile,
  upsertCardRosterEntry,
  upsertGlobalRosterEntry,
} from '../tools/illust/engine';
import { openNaiInspector } from '../tools/illust/naiInspect';
import { Tag, Toggle, ToolButton } from './common';
import { MoreMenu, type MoreItem } from './Menu';
import { Section } from './pages/parts';
import { TitleBar } from './TitleBar';
import { cardRosterSnapshot, RosterGalleryCard, RosterGalleryTabs, type RosterTabChange } from './RosterGalleryStudio';

type RosterScope = 'card' | 'global';
type FoldSectionKey = 'ref' | 'global' | 'card';

const FOLD_STORAGE_KEYS: Record<FoldSectionKey, string> = {
  ref: 'stn.roster.fold.ref.v1',
  global: 'stn.roster.fold.global.v1',
  card: 'stn.roster.fold.card.v1',
};

function readFold(k: FoldSectionKey): boolean {
  try {
    return localStorage.getItem(FOLD_STORAGE_KEYS[k]) === '1';
  } catch {
    return false;
  }
}

function writeFold(k: FoldSectionKey, collapsed: boolean): void {
  try {
    localStorage.setItem(FOLD_STORAGE_KEYS[k], collapsed ? '1' : '0');
  } catch { /* ignore */ }
}

const SEX_SHORT_LABELS: Record<string, string> = {
  '1girl': '女 · 1girl',
  '1boy': '男 · 1boy',
  '1other': '其他',
};

function resolveImgSrc(raw: string | undefined): string {
  if (!raw) return '';
  if (raw.startsWith('data:') || raw.startsWith('http') || raw.startsWith('/')) return raw;
  return `/${raw}`;
}

function buildEntryChips(entry: RosterCharacterEntry): Array<{ label: string; value: string }> {
  const chips: Array<{ label: string; value: string }> = [];
  for (const k of CHAR_ROSTER_FIELDS) {
    const val = entry.fields[k]?.trim();
    if (!val) continue;
    if (k === 'sex') {
      chips.push({ label: '性别', value: SEX_SHORT_LABELS[val] || val });
    } else {
      chips.push({ label: CHAR_ROSTER_FIELD_LABELS[k], value: val });
    }
  }
  return chips;
}

function entrySourceBadge(entry: RosterCharacterEntry, scope: RosterScope): { text: string; tone?: 'accent' | 'ok' | 'warn' } {
  if (scope === 'global') {
    if (entry.source === 'baibai') return { text: '柏宝绘', tone: 'accent' };
    if (entry.source === 'chatu8') return { text: '智绘姬', tone: 'warn' };
    return { text: '全局', tone: 'ok' };
  }
  if (entry.source === 'ai') return { text: 'AI 建档', tone: 'accent' };
  if (entry.source === 'baibai') return { text: '柏宝绘', tone: 'accent' };
  return { text: '手动', tone: 'ok' };
}

interface EditingModalTarget {
  entry: RosterCharacterEntry | null;
  scope: RosterScope;
  canSwitchScope: boolean;
  readOnlyGlobalFromCard?: boolean;
  timeline?: boolean;
}

function CharacterEditorModal({
  target,
  hasActiveCard,
  onClose,
}: {
  target: EditingModalTarget;
  hasActiveCard: boolean;
  onClose: () => void;
}) {
  // 右栏宽度独立于窗口。沿用适配窄栏的编辑器、底部保存栏以及局部返回逻辑。
  const localHost = useCardLocalHost();
  const mobile = useTouchStudio() || !!localHost;
  const [timelineOpen, setTimelineOpen] = useState(!!target.timeline);
  const timelineStart = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!target.timeline) return;
    const frame = requestAnimationFrame(() => timelineStart.current?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [target.timeline]);
  const [confirm, setConfirm] = useState<'delete' | 'replace' | null>(null);
  const [notice, setNotice] = useState('');
  const notify = (kind: Parameters<typeof toast>[0], text: string) => {
    // 全屏弹层位于页面 toast 上方，改为在弹层内反馈上传、识图及校验结果。
    if (mobile) setNotice(text);
    else toast(kind, text);
  };
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 4500);
    return () => clearTimeout(timer);
  }, [notice]);
  const existing = target.entry;
  const isNew = !existing?.id;
  const hasAnyStructured = Boolean(
    existing &&
      (['fandom', 'hair', 'eyes', 'skin', 'body', 'extra', 'outfit'] as const).some((k) => Boolean(existing.fields[k]?.trim())),
  );
  const initialRawMode = Boolean(existing && !hasAnyStructured && existing.rawTags.trim());

  const [draftScope, setDraftScope] = useState<RosterScope>(target.scope);
  const [inputMode, setInputMode] = useState<'fields' | 'raw'>(initialRawMode ? 'raw' : 'fields');
  const [name, setName] = useState(existing?.name ?? '');
  const [aliasInput, setAliasInput] = useState((existing?.aliases ?? []).join(' | '));
  const [fields, setFields] = useState<RosterCharacterFields>({
    ...emptyRosterFields(),
    sex: '1girl',
    ...(existing?.fields ?? {}),
  });
  const [rawTags, setRawTags] = useState(existing?.rawTags ?? '');
  const [nlLock, setNlLock] = useState(existing?.nlLock ?? '');
  const [refImage, setRefImage] = useState(existing?.refImage ?? '');
  const [enabled, setEnabled] = useState(existing ? existing.enabled !== false : true);
  const [uploadingRef, setUploadingRef] = useState(false);
  const [recognizingImg, setRecognizingImg] = useState(false);
  const [extractingDesc, setExtractingDesc] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const it of Array.from(items)) {
        if (it.type.startsWith('image/')) {
          const blob = it.getAsFile();
          if (!blob) continue;
          e.preventDefault();
          setUploadingRef(true);
          void uploadCharacterRefImageFile(blob, name || 'char')
            .then((url) => {
              setRefImage(url);
              notify('success', '已从剪贴板载入角色参考图');
            })
            .catch((err) => notify('error', (err as Error).message))
            .finally(() => setUploadingRef(false));
          break;
        }
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('paste', onPaste);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('paste', onPaste);
    };
  }, [onClose, name, mobile]);

  const updateField = (k: keyof RosterCharacterFields, val: string) => {
    setFields((prev) => ({ ...prev, [k]: val }));
  };

  const previewTags = (() => {
    const subj = composeRosterSubjectTag({ fields, rawTags, nlLock }, '1girl');
    const stat = composeRosterStaticTags({
      fields: inputMode === 'raw' ? { ...emptyRosterFields(), sex: fields.sex } : fields,
      rawTags: inputMode === 'raw' ? rawTags : '',
    });
    const outf = inputMode === 'fields' ? fields.outfit.trim() : '';
    return [subj, stat, outf].filter(Boolean).join(', ');
  })();

  const handlePickFile = async (e: Event) => {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    if (!file) return;
    setUploadingRef(true);
    try {
      const url = await uploadCharacterRefImageFile(file, name || 'char');
      setRefImage(url);
      notify('success', '已载入角色参考图');
    } catch (err) {
      notify('error', (err as Error).message);
    } finally {
      setUploadingRef(false);
    }
  };

  const handleRecognizeRefImage = async () => {
    if (!refImage || recognizingImg) return;
    setRecognizingImg(true);
    try {
      const recognized = await extractVisualCharacterFieldsFromImage(resolveImgSrc(refImage), name.trim() || '角色');
      if (!recognized) {
        notify('info', '当前未配置支持看图识别的独立导演 API（可在「全局 › 生图 › AI 导演」配置多模态接口，或直接靠此参考图在对话式生图中垫图）');
        return;
      }
      setFields((prev) => ({
        ...prev,
        ...recognized.fields,
        sex: recognized.fields.sex || prev.sex || '1girl',
      }));
      if (recognized.nlLock) setNlLock(recognized.nlLock);
      setInputMode('fields');
      notify('success', '已通过 AI 识图提取角色五官、发型与穿搭特征！');
    } catch (err) {
      notify('error', (err as Error).message);
    } finally {
      setRecognizingImg(false);
    }
  };

  const handleExtractFromHostDesc = async () => {
    const cleanName = name.trim();
    const user = activeUserInfo();
    const char = currentCharacter();
    const isUserTarget = cleanName && normalizeRosterKeyName(cleanName) === normalizeRosterKeyName(user.name);
    const sourceText = isUserTarget
      ? user.description
      : [char?.description, char?.personality, char?.data?.description].filter(Boolean).join('\n\n');
    const who = cleanName || (isUserTarget ? user.name : String(char?.name || '角色'));
    if (!sourceText.trim()) {
      notify('info', `未读取到「${who}」的文字设定，可直接手动填写下方特征`);
      return;
    }
    setExtractingDesc(true);
    try {
      const extracted = await extractAppearanceTagsWithAI(who, sourceText);
      if (!name.trim()) setName(who);
      if (inputMode === 'raw') {
        setFields((f) => ({ ...f, sex: extracted.subjectTag }));
        setRawTags([extracted.tags, extracted.outfitTags].filter(Boolean).join(', '));
      } else {
        setFields((f) => ({
          ...f,
          sex: extracted.subjectTag,
          outfit: extracted.outfitTags || f.outfit,
        }));
        setRawTags(extracted.tags);
        setInputMode('raw');
      }
      notify('success', `已从设定提炼「${who}」的外貌 Tag，确认无误后点保存即可`);
    } catch (err) {
      notify('error', (err as Error).message);
    } finally {
      setExtractingDesc(false);
    }
  };

  const handleSave = (allowOverwrite = false) => {
    const cleanName = name.trim();
    if (!cleanName) {
      if (mobile) setNotice('请先填写角色姓名');
      else toast('warning', '请先填写角色姓名');
      return;
    }
    const nextFields: RosterCharacterFields = inputMode === 'raw'
      ? { ...emptyRosterFields(), sex: fields.sex || '1girl' }
      : fields;
    const nextRaw = inputMode === 'raw' ? rawTags.trim() : '';
    const hasVisual = Boolean(
      nextRaw ||
        nlLock.trim() ||
        refImage.trim() ||
        (['fandom', 'hair', 'eyes', 'skin', 'body', 'extra', 'outfit'] as const).some((k) => Boolean(nextFields[k]?.trim())),
    );
    if (!hasVisual) {
      if (mobile) setNotice('请填写外貌、Tag 或绑定参考图');
      else toast('warning', '请至少填写发色/瞳色、整串 Tag 或绑定一张参考图');
      return;
    }

    // 切换保存位置是另存为；不要用源库的 id 在目标库执行改名或删除。
    const copying = mobile && !isNew && draftScope !== target.scope;
    if (copying && !allowOverwrite) {
      const targetEntries = draftScope === 'global' ? getGlobalRosterEntries() : getCardRosterEntries();
      if (targetEntries.some(e => normalizeRosterKeyName(e.name) === normalizeRosterKeyName(cleanName))) {
        setConfirm('replace');
        return;
      }
    }
    const payload = {
      id: copying ? undefined : existing?.id || undefined,
      name: cleanName,
      aliases: parseAliasesInput(aliasInput, cleanName),
      fields: nextFields,
      rawTags: nextRaw,
      nlLock: nlLock.trim(),
      ...(refImage.trim() ? { refImage: refImage.trim() } : {}),
      source: 'manual' as const,
      enabled,
    };

    const saved = draftScope === 'global'
      ? upsertGlobalRosterEntry(payload)
      : upsertCardRosterEntry(payload);
    toast('success', `已保存「${saved.name}」至${draftScope === 'global' ? '全局角色库' : '本卡角色库'}`);
    onClose();
  };

  const handleRemove = async () => {
    if (!existing?.id) return;
    const where = target.scope === 'global' ? '全局角色库' : '本卡角色库';
    if (!(await confirmText(`移除「${existing.name}」`, `确定从${where}中删除「${existing.name}」吗？`, '删除'))) return;
    removeExisting();
  };
  const removeExisting = () => {
    if (!existing?.id) return;
    if (target.scope === 'global') deleteGlobalRosterEntry(existing.id);
    else deleteCardRosterEntry(existing.id);
    onClose();
  };

  const handleClone = () => {
    if (!existing) return;
    const cloneName = `${(name.trim() || existing.name)} (新造型)`;
    const payload = {
      name: cloneName,
      aliases: [],
      fields: inputMode === 'raw' ? { ...emptyRosterFields(), sex: fields.sex } : fields,
      rawTags: inputMode === 'raw' ? rawTags.trim() : '',
      nlLock: nlLock.trim(),
      ...(refImage.trim() ? { refImage: refImage.trim() } : {}),
      source: 'manual' as const,
      enabled: false,
    };
    if (draftScope === 'global') upsertGlobalRosterEntry(payload);
    else upsertCardRosterEntry(payload);
    toast('success', `已克隆副本「${cloneName}」（默认暂停，改名调整后开启即可）`);
    onClose();
  };

  const showRawTags = () => {
    if (!rawTags.trim()) {
      const composed = composeRosterStaticTags({ fields, rawTags: '' });
      if (composed) setRawTags([composed, fields.outfit].filter(Boolean).join(', '));
    }
    setInputMode('raw');
  };

  if (mobile) {
    const field = (key: keyof RosterCharacterFields, label: string, example: string) =>
      <label class="sp-im-field">{label}
        <input data-stn-part="field" class="sp-im-input" value={fields[key]} placeholder={example}
          onInput={e => updateField(key, e.currentTarget.value)} />
      </label>;
    const natural = <label class="sp-im-field">自然语言外貌描述（选填）
      <textarea data-stn-part="field" class="sp-im-input" rows={2} value={nlLock}
        placeholder={synthesizeNaturalFaceLock({ name: name || 'Character', fields: inputMode === 'raw'
          ? { ...emptyRosterFields(), sex: fields.sex } : fields, rawTags: inputMode === 'raw' ? rawTags : '', nlLock: '' })}
        onInput={e => setNlLock(e.currentTarget.value)} />
    </label>;
    const lookupName = (name.trim() || existing?.name || '').trim();
    const timeline = lookupName ? getCharacterTimelineSnapshots({ name: lookupName, aliases: parseAliasesInput(aliasInput, lookupName) }) : [];
    const floor = (ctx().chat?.length || 0) - 1;
    const cardAvatar = currentCharacter()?.avatar;
    const userId = activeUserInfo().id;
    const copying = !isNew && target.scope !== draftScope;
    const busy = uploadingRef || recognizingImg || extractingDesc;
    const selectScope = (scope: RosterScope) => {
      setDraftScope(scope);
      setNotice('');
    };
    return <IllustMobileSheet className="sp-rg-editor" title={`编辑角色 · ${name.trim() || '新角色'}`} full onClose={onClose}
      actions={<button class="sp-im-btn tint sm" type="button" disabled={busy}
        onClick={() => { void handleExtractFromHostDesc(); }}>{extractingDesc ? '提炼中…' : '从设定提取'}</button>}
      footer={<>
        {notice && <span role="status" class="sp-rg-notice">{notice}</span>}
        <span class="sp-im-row">
          {!isNew && <button data-stn-intent="delete" class="sp-im-btn danger" type="button" onClick={() => setConfirm('delete')}>删除</button>}
          {!isNew && <button class="sp-im-btn" type="button" disabled={busy} onClick={handleClone}>克隆副本</button>}
        </span>
        <button data-stn-intent="save" type="button" class="sp-im-btn primary" disabled={busy} onClick={() => handleSave()}>✓ 保存</button>
      </>}>
      <div data-stn-part="card" class="sp-im-card sp-rg-scope">
        <div class="sp-im-between"><b>保存位置</b>
          <span class="sp-im-hint">{draftScope === 'global' ? '跨所有卡生效' : '仅当前角色卡生效'}</span>
        </div>
        <div data-stn-part="segments" class="sp-im-seg blue" role="group" aria-label="保存位置">
          <button type="button" aria-pressed={draftScope === 'card'} disabled={!hasActiveCard} onClick={() => selectScope('card')}>本卡角色库</button>
          <button type="button" aria-pressed={draftScope === 'global'} onClick={() => selectScope('global')}>全局角色库</button>
        </div>
        {(draftScope === 'global' || copying) && <div class="sp-im-between sp-rg-hint">
          <span>{copying ? `保存时复制到${draftScope === 'global' ? '全局库' : '本卡'}，原角色不变。` : '全局模板跨卡通用，AI 不会自动篡改。'}</span>
          {draftScope === 'global' && hasActiveCard &&
            <button data-stn-intent="copy" type="button" class="sp-im-btn primary sm" onClick={() => selectScope('card')}>复制进本卡</button>}
        </div>}
      </div>
      <div data-stn-part="card" class="sp-im-card">
        <div class="sp-im-grid">
          <label class="sp-im-field">角色姓名
            <input data-stn-part="field" class="sp-im-input" value={name} placeholder="角色或 User 名字" onInput={e => setName(e.currentTarget.value)} />
          </label>
          <label class="sp-im-field">性别主体
            <select data-stn-part="field" class="sp-im-input" value={fields.sex || '1girl'} onChange={e => updateField('sex', e.currentTarget.value)}>
              <option value="1boy">男性 (1boy)</option>
              <option value="1girl">女性 (1girl)</option>
              <option value="1other">中性/其他</option>
            </select>
          </label>
        </div>
        <label class="sp-im-field"><span class="sp-im-between">常用称呼 / 别名<span class="sp-im-hint">用 | 分隔</span></span>
          <input data-stn-part="field" class="sp-im-input" value={aliasInput} placeholder="如 小名 | 姓氏称呼 | 头衔" onInput={e => setAliasInput(e.currentTarget.value)} />
        </label>
        <div class="sp-im-between">
          <div><b>生图启用此角色</b><div class="sp-im-hint">{enabled ? '已启用（出场自动套用外貌）' : '已暂停（暂不注入）'}</div></div>
          <button data-stn-part="switch-track" type="button" class="sp-rg-enable" role="switch" aria-label="生图启用此角色" aria-checked={enabled} onClick={() => setEnabled(!enabled)} />
        </div>
      </div>
      <div data-stn-part="card" class="sp-im-card">
        <div class="sp-im-between">
          <strong>固定外貌特征</strong>
          <div data-stn-part="segments" class="sp-im-seg" role="group" aria-label="填写模式">
            <button type="button" aria-pressed={inputMode === 'fields'} onClick={() => setInputMode('fields')}>分项填写</button>
            <button type="button" aria-pressed={inputMode === 'raw'} onClick={showRawTags}>整串 Tag</button>
          </div>
        </div>
        {inputMode === 'fields' ? <>
          {field('hair', '发色与长短发型', '如 long black hair, hime cut')}
          <div class="sp-im-grid">{field('eyes', '瞳色与眼型', '如 amber eyes')}{field('skin', '肤色', '如 pale skin')}</div>
          <div class="sp-im-grid">{field('body', '身高体型', '如 tall slender build')}{field('extra', '标志面部特征', '如 mole under left eye')}</div>
          {field('outfit', '固定常驻着装', '选填，如 white shirt, black coat')}
          {field('fandom', '同人原作标识（选填）', '同人填 character (series)，原创留空')}
        </> : <>
          <label class="sp-im-field">整串固定外貌 Tag（英文逗号分隔）
            <textarea data-stn-part="field" class="sp-im-input" rows={3} value={rawTags} onInput={e => setRawTags(e.currentTarget.value)} />
          </label>
          {natural}
        </>}
        <details class="sp-im-extra">
          <summary>{inputMode === 'fields' ? '自然语言描述与 Tag 预览' : '合成 Tag 预览'}</summary>
          <div>
            {inputMode === 'fields' && natural}
            <span class="sp-im-sub">{previewTags || '暂无外貌 Tag'}</span>
          </div>
        </details>
      </div>
      <div data-stn-part="card" class="sp-im-card">
        <b>角色参考图（支持 Ctrl+V 粘贴）</b>
        <input ref={fileRef} type="file" accept="image/*" hidden
          onChange={e => { void handlePickFile(e); e.currentTarget.value = ''; }} />
        <div data-stn-part="subsection" class="sp-rg-ref">
          {refImage ? <img src={resolveImgSrc(refImage)} alt="参考图" referrerPolicy="no-referrer" />
            : <span>未绑定<br />参考图</span>}
          <div>
            <span class="sp-im-sub">对话式生图自动附带此参考立绘，也可让视觉模型反推外貌词。</span>
            <div class="sp-im-row">
              <button class="sp-im-btn primary sm" type="button" disabled={busy || !refImage}
                onClick={() => { void handleRecognizeRefImage(); }}>{recognizingImg ? '识图中…' : 'AI 识图填外貌'}</button>
              <button data-stn-intent="upload" class="sp-im-btn sm" type="button" disabled={busy}
                onClick={() => fileRef.current?.click()}>{uploadingRef ? '处理中…' : refImage ? '换图' : '上传参考图'}</button>
              {refImage && <button data-stn-intent="remove" class="sp-im-link danger" type="button" disabled={busy} onClick={() => setRefImage('')}>清除</button>}
            </div>
            {(cardAvatar || userId) && <div class="sp-im-row">
              {cardAvatar && <button type="button" class="sp-im-link" disabled={busy}
                onClick={() => setRefImage(cardCoverDirectUrl(cardAvatar))}>用本卡封面</button>}
              {userId && <button type="button" class="sp-im-link" disabled={busy}
                onClick={() => setRefImage(personaThumb(userId))}>用当前 User 头像</button>}
            </div>}
          </div>
        </div>
      </div>
      <div data-stn-part="card" class="sp-im-card">
        <div class="sp-im-between">
          <button type="button" ref={node => { timelineStart.current = node; }} data-stn-part="fold-trigger" class="sp-im-link sp-rg-timeline-toggle" aria-expanded={timelineOpen} onClick={() => setTimelineOpen(!timelineOpen)}>
            <span aria-hidden="true">▸</span>本存档穿搭时间线 ({timeline.length})
          </button>
          {timeline.length ? <button data-stn-intent="delete" type="button" class="sp-im-link danger" onClick={() => deleteChatCharacterSnapshot(lookupName)}>清空时间线</button>
            : <span class="sp-im-hint">暂无节点</span>}
        </div>
        {timelineOpen && <div class="sp-rg-timeline">
          {timeline.map(sn => <div data-stn-part="subsection" class="sp-im-row" key={sn.mesId}>
            <b>#{sn.mesId}</b>
            <span title={sn.note}>{sn.outfit || sn.hair || sn.extra || sn.note}</span>
            <button data-stn-intent="remove" data-stn-part="icon" type="button" class="sp-im-btn icon" aria-label={`移除第 #${sn.mesId} 楼穿搭节点`}
              onClick={() => deleteChatCharacterSnapshot(lookupName, sn.mesId)}>✕</button>
          </div>)}
          {floor >= 0 && lookupName && <button data-stn-intent="save" type="button" class="sp-im-link" onClick={async () => {
            const value = await askText(`记录「${lookupName}」自第 #${floor} 楼起的新穿搭 Tag`, fields.outfit, '记录换装');
            if (value) recordChatFloorSnapshots([{ name: lookupName, snap: { mesId: floor, outfit: value, note: '手动记录' } }]);
          }}>+ 记当前楼 (#{floor}) 换装</button>}
          {floor < 0 && !timeline.length && <span class="sp-im-sub">暂无可记录的对话楼层。</span>}
        </div>}
      </div>
      {confirm && existing && <IllustSheetConfirm
        title={confirm === 'delete' ? `移除「${existing.name}」` : `覆盖「${name.trim()}」？`}
        message={confirm === 'delete' ? `确定从${target.scope === 'global' ? '全局角色库' : '本卡角色库'}中删除吗？`
          : '目标角色库已有同名角色，继续将覆盖该角色的设定。原库的角色不变。'}
        label={confirm === 'delete' ? '删除' : '覆盖'}
        onClose={() => setConfirm(null)} onConfirm={() => confirm === 'delete' ? removeExisting() : handleSave(true)} />}
    </IllustMobileSheet>;
  }

  const modalNode = (
    <div data-stn-part="overlay"
      class="stm-nai-backdrop stm-roster-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div data-stn-part="dialog" data-stn-frame="viewport" class="stn-sheet stm-nai-sheet stm-roster-modal-sheet stn-scope" role="dialog" aria-label="编辑角色设定">
        <TitleBar
          icon="fa-id-card"
          title={isNew ? '新建角色' : `编辑角色 · ${existing.name}`}
          onClose={onClose}
        />
        <div class="stm-nai-body stm-roster-modal-body">
          {target.readOnlyGlobalFromCard && existing && (
            <div class="stm-roster-lock-banner">
              <span>当前查看的是【全局角色库】模板（跨所有卡生效，AI 不会自动篡改）。若只想在当前角色卡单独换发型或服装，可一键复制进本卡微调：</span>
              <button data-stn-intent="copy"
                type="button"
                class="stn-btn stn-btn-small stn-btn-primary"
                onClick={() => {
                  copyGlobalEntryToChat(existing);
                  toast('success', `已将「${existing.name}」复制进本卡角色库，现在可在本卡独立调整`);
                  onClose();
                }}
              >
                复制到本卡独立微调
              </button>
            </div>
          )}

          <div class="stm-roster-modal-topbar">
            {isNew && target.canSwitchScope && hasActiveCard ? (
              <div data-stn-part="segments" class="stm-style-view-seg" role="group" aria-label="保存位置">
                <button
                  type="button"
                  aria-pressed={draftScope === 'card'} class={draftScope === 'card' ? 'active' : ''}
                  onClick={() => setDraftScope('card')}
                >
                  本卡角色库
                </button>
                <button
                  type="button"
                  aria-pressed={draftScope === 'global'} class={draftScope === 'global' ? 'active' : ''}
                  onClick={() => setDraftScope('global')}
                >
                  全局角色库
                </button>
              </div>
            ) : (
              <Tag tone={draftScope === 'global' ? 'ok' : 'accent'}>
                {draftScope === 'global' ? '全局角色库（跨卡通用）' : '本卡角色库（同卡所有存档共用）'}
              </Tag>
            )}

            <div class="stm-sec-act-group">
              <div data-stn-part="segments" class="stm-style-view-seg" role="group" aria-label="填写模式">
                <button
                  type="button"
                  aria-pressed={inputMode === 'fields'} class={inputMode === 'fields' ? 'active' : ''}
                  onClick={() => setInputMode('fields')}
                >
                  分项填写
                </button>
                <button
                  type="button"
                  aria-pressed={inputMode === 'raw'} class={inputMode === 'raw' ? 'active' : ''}
                  onClick={showRawTags}
                >
                  整串 Tag
                </button>
              </div>
              <button
                type="button"
                class="stn-btn stn-btn-small"
                disabled={extractingDesc}
                onClick={() => { void handleExtractFromHostDesc(); }}
                title="从当前角色卡或对应 User 人设描述文本自动提取英文外貌 Tag"
              >
                <i class={`fa-solid ${extractingDesc ? 'fa-spinner fa-spin' : 'fa-wand-magic-sparkles'}`} />
                {extractingDesc ? '提炼中…' : 'AI 读设定填入'}
              </button>
            </div>
          </div>

          <div class="stm-illust-editor-grid">
            <label class="stn-field">
              <span class="stn-field-head">
                <span class="stn-field-label">角色姓名</span>
                <small class="stn-field-hint">与正文出现名字一致</small>
              </span>
              <input data-stn-part="field"
                class="text_pole"
                value={name}
                placeholder="填写角色或 User 名字"
                onInput={(e) => setName((e.currentTarget as HTMLInputElement).value)}
              />
            </label>
            <label class="stn-field">
              <span class="stn-field-head">
                <span class="stn-field-label">常用称呼 / 别名</span>
                <small class="stn-field-hint">多个用 | 分隔，选填</small>
              </span>
              <input data-stn-part="field"
                class="text_pole"
                value={aliasInput}
                placeholder="如 小名 | 姓氏称呼 | 头衔"
                onInput={(e) => setAliasInput((e.currentTarget as HTMLInputElement).value)}
              />
            </label>
          </div>

          <div class="stm-illust-editor-grid">
            <label class="stn-field">
              <span class="stn-field-head"><span class="stn-field-label">性别主体（防男女乱窜）</span></span>
              <select data-stn-part="field"
                class="text_pole stn-select"
                value={fields.sex || '1girl'}
                onChange={(e) => updateField('sex', (e.currentTarget as HTMLSelectElement).value)}
              >
                <option value="1girl">女性角色 (1girl)</option>
                <option value="1boy">男性角色 (1boy)</option>
                <option value="1other">其他主体 (1other)</option>
              </select>
            </label>
            <div class="stn-field">
              <span class="stn-field-head"><span class="stn-field-label">生图启用此角色</span></span>
              <div class="stm-modal-enable-box">
                <span>{enabled ? '已启用（出场自动套用外貌）' : '已暂停（暂不注入）'}</span>
                <Toggle checked={enabled} onChange={setEnabled} />
              </div>
            </div>
          </div>

          {inputMode === 'fields' ? (
            <>
              <div class="stm-illust-editor-grid">
                <label class="stn-field">
                  <span class="stn-field-head">
                    <span class="stn-field-label">发色与长短发型</span>
                    <small class="stn-field-hint">写清 long/short hair 防变短发</small>
                  </span>
                  <input data-stn-part="field"
                    class="text_pole"
                    value={fields.hair}
                    placeholder="如 long black hair, hime cut 或 short silver hair"
                    onInput={(e) => updateField('hair', (e.currentTarget as HTMLInputElement).value)}
                  />
                </label>
                <label class="stn-field">
                  <span class="stn-field-head">
                    <span class="stn-field-label">瞳色与眼型</span>
                    <small class="stn-field-hint">核心特征</small>
                  </span>
                  <input data-stn-part="field"
                    class="text_pole"
                    value={fields.eyes}
                    placeholder="如 golden eyes, narrow eyes"
                    onInput={(e) => updateField('eyes', (e.currentTarget as HTMLInputElement).value)}
                  />
                </label>
              </div>

              <div class="stm-illust-editor-grid">
                <label class="stn-field">
                  <span class="stn-field-head">
                    <span class="stn-field-label">身高体型</span>
                    <small class="stn-field-hint">选填</small>
                  </span>
                  <input data-stn-part="field"
                    class="text_pole"
                    value={fields.body}
                    placeholder="如 tall slender build / petite girl"
                    onInput={(e) => updateField('body', (e.currentTarget as HTMLInputElement).value)}
                  />
                </label>
                <label class="stn-field">
                  <span class="stn-field-head">
                    <span class="stn-field-label">肤色</span>
                    <small class="stn-field-hint">选填</small>
                  </span>
                  <input data-stn-part="field"
                    class="text_pole"
                    value={fields.skin}
                    placeholder="如 pale skin / fair skin / tan skin"
                    onInput={(e) => updateField('skin', (e.currentTarget as HTMLInputElement).value)}
                  />
                </label>
              </div>

              <div class="stm-illust-editor-grid">
                <label class="stn-field">
                  <span class="stn-field-head">
                    <span class="stn-field-label">标志面部特征</span>
                    <small class="stn-field-hint">泪痣/眼镜/耳饰/疤痕</small>
                  </span>
                  <input data-stn-part="field"
                    class="text_pole"
                    value={fields.extra}
                    placeholder="如 mole under left eye, glasses"
                    onInput={(e) => updateField('extra', (e.currentTarget as HTMLInputElement).value)}
                  />
                </label>
                <label class="stn-field">
                  <span class="stn-field-head">
                    <span class="stn-field-label">固定常驻着装</span>
                    <small class="stn-field-hint">常换装可留空</small>
                  </span>
                  <input data-stn-part="field"
                    class="text_pole"
                    value={fields.outfit}
                    placeholder="选填，如 white shirt, black coat"
                    onInput={(e) => updateField('outfit', (e.currentTarget as HTMLInputElement).value)}
                  />
                </label>
              </div>

              <label class="stn-field">
                <span class="stn-field-head">
                  <span class="stn-field-label">同人原作标识（选填）</span>
                  <small class="stn-field-hint">原创角色留空</small>
                </span>
                <input data-stn-part="field"
                  class="text_pole"
                  value={fields.fandom}
                  placeholder="同人填 character (series)，原创留空"
                  onInput={(e) => updateField('fandom', (e.currentTarget as HTMLInputElement).value)}
                />
              </label>
            </>
          ) : (
            <label class="stn-field">
              <span class="stn-field-head">
                <span class="stn-field-label">整串固定外貌 Tag（英文逗号分隔）</span>
                <small class="stn-field-hint">适合直接粘贴现成人物串</small>
              </span>
              <textarea data-stn-part="field"
                class="text_pole"
                rows={3}
                value={rawTags}
                placeholder="如 long wavy black hair, blunt bangs, emerald eyes, pale skin, mole under eye"
                onInput={(e) => setRawTags((e.currentTarget as HTMLTextAreaElement).value)}
              />
            </label>
          )}

          <label class="stn-field">
            <span class="stn-field-head">
              <span class="stn-field-label">自然语言外貌描述（选填）</span>
              <small class="stn-field-hint">留空会自动由上方特征合成英文人物肖像描述</small>
            </span>
            <textarea data-stn-part="field"
              class="text_pole"
              rows={2}
              value={nlLock}
              placeholder={synthesizeNaturalFaceLock({
                name: name || 'Character',
                fields: inputMode === 'raw' ? { ...emptyRosterFields(), sex: fields.sex } : fields,
                rawTags: inputMode === 'raw' ? rawTags : '',
                nlLock: '',
              })}
              onInput={(e) => setNlLock((e.currentTarget as HTMLTextAreaElement).value)}
            />
          </label>

          {previewTags && (
            <div class="stm-roster-tag-preview">
              <span>合成 Tag 预览：</span>
              <code>{previewTags}</code>
            </div>
          )}

          <div class="stm-roster-ref-box">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => { void handlePickFile(e); }}
            />
            {refImage ? (
              <img class="stm-roster-ref-preview" src={resolveImgSrc(refImage)} alt="参考图" />
            ) : (
              <div class="stm-roster-ref-empty"><i class="fa-solid fa-image" /></div>
            )}
            <div class="stm-roster-ref-info">
              <b>角色参考图（可选 · 支持直接 Ctrl+V 粘贴图片）</b>
              <small>对话式生图自动附带此参考立绘；也可点「AI 识图填外貌」自动提取图中人物特征。</small>
              <div class="stm-roster-ref-btns">
                <button data-stn-intent="upload"
                  type="button"
                  class="stn-btn stn-btn-small"
                  disabled={uploadingRef}
                  onClick={() => fileRef.current?.click()}
                >
                  <i class="fa-solid fa-upload" /> {uploadingRef ? '处理中…' : (refImage ? '更换图片' : '上传图片')}
                </button>
                {refImage && (
                  <button
                    type="button"
                    class="stn-btn stn-btn-small stn-btn-primary"
                    disabled={recognizingImg}
                    onClick={() => { void handleRecognizeRefImage(); }}
                    title="让视觉模型识别参考图中的发色、瞳色、标志物与服装填入上方表单"
                  >
                    <i class={`fa-solid ${recognizingImg ? 'fa-spinner fa-spin' : 'fa-wand-magic-sparkles'}`} />
                    {recognizingImg ? '识图中…' : 'AI 识图填外貌'}
                  </button>
                )}
                {currentCharacter()?.avatar && (
                  <button
                    type="button"
                    class="stn-btn stn-btn-small stn-btn-quiet"
                    onClick={() => {
                      const ch = currentCharacter();
                      if (ch?.avatar) setRefImage(cardCoverDirectUrl(ch.avatar));
                    }}
                  >
                    用本卡封面
                  </button>
                )}
                {activeUserInfo().id && (
                  <button
                    type="button"
                    class="stn-btn stn-btn-small stn-btn-quiet"
                    onClick={() => {
                      const u = activeUserInfo();
                      if (u.id) setRefImage(personaThumb(u.id));
                    }}
                  >
                    用当前 User 头像
                  </button>
                )}
                {refImage && (
                  <button data-stn-intent="remove" type="button" class="stn-linkbtn stn-danger" onClick={() => setRefImage('')}>
                    清除
                  </button>
                )}
              </div>
            </div>
          </div>

          {(() => {
            const c = ctx();
            const chatLen = Array.isArray(c.chat) ? c.chat.length : 0;
            const lookupName = (name.trim() || existing?.name || '').trim();
            const timelineSnaps = lookupName ? getCharacterTimelineSnapshots({ name: lookupName, aliases: parseAliasesInput(aliasInput, lookupName) }) : [];
            if (!chatLen && !timelineSnaps.length) return null;
            return (
              <details class="stm-fold" open={timelineSnaps.length > 0}>
                <summary>
                  <span class="stm-fold-lead">
                    <i class="fa-solid fa-chevron-right stm-fold-chev" /> 本存档楼层穿搭时间线 ({timelineSnaps.length})
                  </span>
                  <span class="stm-fold-meta">重绘旧楼层自动回溯当时穿搭</span>
                </summary>
                <div class="stm-fold-body">
                  <div class="stn-field-head">
                    <small class="stn-muted">生图遇到明确换装会自动按楼层记入本存档时间线，回翻前文重绘绝不把后面新衣服穿回去。</small>
                    <span class="stm-sec-act-group">
                      {chatLen > 0 && lookupName && (
                        <button data-stn-intent="save"
                          type="button"
                          class="stn-linkbtn"
                          onClick={async () => {
                            const curFloor = Math.max(0, chatLen - 1);
                            const outfitVal = await askText(`记录「${lookupName}」自第 #${curFloor} 楼起的新穿搭 Tag`, fields.outfit, '记录换装');
                            if (!outfitVal) return;
                            recordChatFloorSnapshots([{ name: lookupName, snap: { mesId: curFloor, outfit: outfitVal, note: '手动记录' } }]);
                            toast('success', `已记录「${lookupName}」自第 #${curFloor} 楼起的穿搭节点`);
                          }}
                        >
                          + 记当前楼 (#{Math.max(0, chatLen - 1)}) 换装
                        </button>
                      )}
                      {timelineSnaps.length > 0 && lookupName && (
                        <button data-stn-intent="delete"
                          type="button"
                          class="stn-linkbtn danger"
                          onClick={() => {
                            deleteChatCharacterSnapshot(lookupName);
                            toast('info', `已清空「${lookupName}」在本存档的穿搭时间线`);
                          }}
                        >
                          清空时间线
                        </button>
                      )}
                    </span>
                  </div>
                  {timelineSnaps.length === 0 ? (
                    <small class="stn-muted">当前存档暂无换装节点（将始终使用角色基础常驻着装）。</small>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {timelineSnaps.map((sn) => (
                        <div
                          key={sn.mesId}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '8px',
                            padding: '6px 9px',
                            borderRadius: '8px',
                            background: 'var(--g2)',
                            border: '1px solid var(--hair)',
                            fontSize: '12px',
                          }}
                        >
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <b>#{sn.mesId} 楼起</b>
                            {sn.note && <span class="stn-muted"> · {sn.note}</span>}
                            <div style={{ marginTop: '2px', wordBreak: 'break-word' }}>
                              <code>{sn.outfit || sn.hair || sn.extra}</code>
                            </div>
                          </div>
                          <button data-stn-intent="remove"
                            type="button"
                            class="stn-linkbtn danger"
                            title={`移除第 #${sn.mesId} 楼穿搭节点`}
                            onClick={() => deleteChatCharacterSnapshot(lookupName, sn.mesId)}
                          >
                            移除
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </details>
            );
          })()}

          <div class="stm-roster-foot stm-roster-modal-foot">
            <div class="stm-sec-act-group">
              {!isNew && existing && (
                <button data-stn-intent="delete" type="button" class="stn-btn stn-btn-small stn-btn-danger" onClick={() => { void handleRemove(); }}>
                  删除
                </button>
              )}
              {!isNew && existing && (
                <button data-stn-intent="copy"
                  type="button"
                  class="stn-btn stn-btn-small stn-btn-quiet"
                  title="复制一份当前角色作为新卡片（方便制作不同时期/换装版本）"
                  onClick={handleClone}
                >
                  克隆副本
                </button>
              )}
              {!isNew && existing && draftScope === 'card' && (
                <button
                  type="button"
                  class="stn-btn stn-btn-small stn-btn-quiet"
                  onClick={() => {
                    promoteChatEntryToGlobal({
                      ...existing,
                      name: name.trim() || existing.name,
                      aliases: parseAliasesInput(aliasInput, name.trim() || existing.name),
                      fields: inputMode === 'raw' ? { ...emptyRosterFields(), sex: fields.sex } : fields,
                      rawTags: inputMode === 'raw' ? rawTags.trim() : '',
                      nlLock: nlLock.trim(),
                      ...(refImage.trim() ? { refImage: refImage.trim() } : {}),
                    });
                    toast('success', `已提升「${name.trim() || existing.name}」为全局角色！`);
                    onClose();
                  }}
                >
                  提升为全局
                </button>
              )}
            </div>
            <div class="stm-sec-act-group">
              <button type="button" class="stn-btn stn-btn-small" onClick={onClose}>取消</button>
              <button data-stn-intent="save" type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={() => handleSave()}>
                <i class="fa-solid fa-check" /> 保存
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
}

function RosterChipCard({
  entry,
  scope,
  overriddenByCard,
  overridesGlobal,
  batchMode,
  batchChecked,
  onToggleBatch,
  onEdit,
  onToggleEnabled,
  studioMobile,
}: {
  entry: RosterCharacterEntry;
  scope: RosterScope;
  overriddenByCard?: boolean;
  overridesGlobal?: boolean;
  batchMode?: boolean;
  batchChecked?: boolean;
  onToggleBatch?: () => void;
  onEdit: () => void;
  onToggleEnabled: (next: boolean) => void;
  studioMobile?: boolean;
}) {
  const mobile = useTouchStudio();
  const chips = buildEntryChips(entry);
  const badge = entrySourceBadge(entry, scope);
  const isEnabled = entry.enabled !== false;
  const timelineCount = getCharacterTimelineSnapshots(entry).length;
  const handlePrimaryClick = () => {
    if (batchMode && onToggleBatch) onToggleBatch();
    else onEdit();
  };

  if (studioMobile) {
    const summary = entry.fields.outfit || entry.aliases.join(' / ') ||
      (timelineCount ? `穿搭记录 · ${timelineCount} 条` : scope === 'card' ? '本卡共享' : '跨卡通用');
    const tags = entry.rawTags || composeRosterStaticTags(entry) || entry.nlLock || '待填写外貌';
    return (
      <article data-stn-part="subsection" class="sp-rg-person" data-selected={batchMode && batchChecked}>
        <div class="sp-rg-line">
          {batchMode && <input data-stn-part="check" type="checkbox" aria-label={`选择 ${entry.name}`} checked={batchChecked} onChange={onToggleBatch} />}
          <button type="button" class="sp-rg-identity" onClick={handlePrimaryClick}>
            {entry.refImage
              ? <img class="sp-rg-avatar" src={resolveImgSrc(entry.refImage)} alt="" loading="lazy" />
              : <span class="sp-rg-avatar" aria-hidden="true">{Array.from(entry.name)[0]}</span>}
            <span class="sp-rg-names">
              <span><b title={entry.name}>{entry.name}</b>
                <em data-stn-part="badge">{!isEnabled ? '已暂停' : overriddenByCard ? '本卡已覆盖' : overridesGlobal ? '覆盖全局' : badge.text}</em>
              </span>
              <small title={summary}>{summary}</small>
            </span>
          </button>
          {!batchMode && <ToolButton class="sp-rg-action" onClick={onEdit}>编辑</ToolButton>}
        </div>
        <button data-stn-action="text" type="button" class="sp-rg-tags" onClick={handlePrimaryClick}>{tags}</button>
        {!batchMode && <div class="sp-rg-line">
          <button data-stn-intent="add" type="button" class="sp-rg-ref" data-linked={Boolean(entry.refImage)} onClick={onEdit}>
            {entry.refImage ? '已绑定参考图' : '+ 添加参考图'}
          </button>
          <span class="sp-rg-enable">启用角色</span>
          <Toggle checked={isEnabled} title={`启用角色 · ${entry.name}`} onChange={onToggleEnabled} />
        </div>}
      </article>
    );
  }

  if (mobile) return <div class={`sp-roster-row ${!isEnabled ? 'is-off' : ''}`}>
    {batchMode && <input data-stn-part="check" type="checkbox" aria-label={`选择 ${entry.name}`} checked={batchChecked} onChange={onToggleBatch}/>}
    {entry.refImage ? <img src={resolveImgSrc(entry.refImage)} alt="" loading="lazy"/>
      : <span class="sp-roster-avatar" aria-hidden="true">{Array.from(entry.name)[0]}</span>}
    <div>
      <b>{entry.name}</b>{entry.refImage && <Tag tone="ok">参考图锁脸</Tag>}
      <small title={entry.rawTags}>{chips.map(chip=>chip.value).join(' · ') || entry.rawTags || entry.nlLock || '待填写外貌'}</small>
    </div>
    {!batchMode && <>
      <Toggle checked={isEnabled} title={isEnabled?'暂停角色':'启用角色'} onChange={onToggleEnabled}/>
      <button type="button" class="stn-btn stn-btn-small" onClick={onEdit}>编辑</button>
    </>}
  </div>;

  return (
    <div
      data-stn-frame="card" class={`stm-bbi-char-card ${isEnabled ? '' : 'is-off'} ${batchMode ? 'is-batch-mode' : ''} ${
        batchMode && batchChecked ? 'is-batch-checked' : ''
      }`}
      onClick={batchMode ? handlePrimaryClick : undefined}
    >
      <div class="stm-bbi-card-top">
        <button
          type="button"
          class="stm-bbi-card-title-btn"
          onClick={(e) => {
            if (batchMode) {
              e.stopPropagation();
              onToggleBatch?.();
            } else {
              onEdit();
            }
          }}
          title={batchMode ? '点击勾选或取消勾选此角色' : '点击编辑角色外貌与参考图设定'}
        >
          {batchMode && (
            <input data-stn-part="check"
              type="checkbox"
              class="stm-roster-batch-chk"
              checked={Boolean(batchChecked)}
              onClick={(e) => e.stopPropagation()}
              onChange={() => onToggleBatch?.()}
            />
          )}
          {entry.refImage ? (
            <img class="stm-bbi-mini-ava" src={resolveImgSrc(entry.refImage)} alt="" loading="lazy" />
          ) : null}
          <span class="stm-bbi-char-name">{entry.name}</span>
          {entry.aliases.length > 0 && (
            <span class="stm-roster-aliases">({entry.aliases.slice(0, 2).join('/')})</span>
          )}
        </button>
        <div class="stm-bbi-card-pills">
          <Tag tone={badge.tone}>{badge.text}</Tag>
          {overriddenByCard && <Tag>本卡已覆盖</Tag>}
          {overridesGlobal && <Tag tone="accent">覆盖全局</Tag>}
          {timelineCount > 0 && <Tag tone="ok" title="当前聊天存档记录了按楼层换装时间线，重绘旧楼自动回溯">穿搭×{timelineCount}</Tag>}
          {entry.refImage && <Tag tone="accent">参考图</Tag>}
          {!batchMode && (
            <span onClick={(e) => e.stopPropagation()}>
              <Toggle
                checked={isEnabled}
                title={isEnabled ? '已启用此角色（点击可暂停）' : '已暂停此角色（点击启用）'}
                onChange={onToggleEnabled}
              />
            </span>
          )}
        </div>
      </div>

      <button
        type="button"
        class="stm-bbi-card-body-btn"
        onClick={(e) => {
          if (batchMode) {
            e.stopPropagation();
            onToggleBatch?.();
          } else {
            onEdit();
          }
        }}
      >
        {chips.length > 0 ? (
          <div class="stm-bbi-chips">
            {chips.slice(0, 6).map((ch) => (
              <span key={`${ch.label}:${ch.value}`} data-stn-part="badge" class="stm-bbi-chip" title={ch.label}>
                {ch.value}
              </span>
            ))}
          </div>
        ) : entry.rawTags ? (
          <div class="stm-bbi-raw-line">{entry.rawTags}</div>
        ) : entry.nlLock ? (
          <div class="stm-bbi-raw-line">{entry.nlLock}</div>
        ) : (
          <div class="stm-bbi-raw-line stn-muted">点击补充发色、瞳色或外貌 Tag</div>
        )}
      </button>
    </div>
  );
}

export function CharacterRosterSection({ scope, onStudioTab, inDrawer }: { scope: 'card' | 'global'; onStudioTab?: RosterTabChange; inDrawer?: boolean }) {
  const mobile = useTouchStudio();
  void illustTick.value;
  const c = ctx();
  const cfg = getIllustConfig();
  const char = currentCharacter();
  const cardKey = activeCardScopeKey();
  const hasCard = Boolean(cardKey && char);
  const prefs = getCardLockPrefs(cardKey);
  const user = activeUserInfo();

  const [foldRef, setFoldRef] = useState(() => readFold('ref'));
  const [foldGlobal, setFoldGlobal] = useState(() => readFold('global'));
  const [foldCard, setFoldCard] = useState(() => readFold('card'));
  const [extractingAll, setExtractingAll] = useState(false);
  const [syncingBook, setSyncingBook] = useState(false);
  const [extractingCover, setExtractingCover] = useState(false);
  const [extractingUser, setExtractingUser] = useState(false);
  const [importingImgScope, setImportingImgScope] = useState<RosterScope | null>(null);
  const [pendingImgScope, setPendingImgScope] = useState<RosterScope>('card');
  const [pendingJsonScope, setPendingJsonScope] = useState<RosterScope>('global');
  const [searchQuery, setSearchQuery] = useState('');
  const [shelf, setShelf] = useState<'all' | RosterScope>('all');
  const [drawerSheet, setDrawerSheet] = useState<'imports' | 'timeline' | null>(null);
  const [studioGlobalQuery, setStudioGlobalQuery] = useState('');
  const [studioGlobalFolded, setStudioGlobalFolded] = useState(hasCard);
  const [studioRefFolded, setStudioRefFolded] = useState(true);
  const [studioBatchScope, setStudioBatchScope] = useState<RosterScope | null>(null);
  const [matchNameDraft, setMatchNameDraft] = useState(prefs.cardAvatarMatchName || '');
  const [editingTarget, setEditingTarget] = useState<EditingModalTarget | null>(null);
  const [batchMode, setBatchMode] = useState(false);
  const [batchSelectedKeys, setBatchSelectedKeys] = useState<Set<string>>(() => new Set());
  const imgCreateInputRef = useRef<HTMLInputElement>(null);
  const jsonImportInputRef = useRef<HTMLInputElement>(null);
  const bookOnline = hasBaiBaiBookAvailable();

  useEffect(() => {
    setMatchNameDraft(prefs.cardAvatarMatchName || '');
  }, [cardKey, prefs.cardAvatarMatchName]);

  useEffect(() => {
    setBatchSelectedKeys(new Set());
    setStudioBatchScope(null);
  }, [cardKey, Boolean(onStudioTab)]);

  const toggleFold = (k: FoldSectionKey) => {
    if (k === 'ref') {
      const next = !foldRef;
      setFoldRef(next);
      writeFold('ref', next);
    } else if (k === 'global') {
      const next = !foldGlobal;
      setFoldGlobal(next);
      writeFold('global', next);
    } else {
      const next = !foldCard;
      setFoldCard(next);
      writeFold('card', next);
    }
  };

  const globalList = getGlobalRosterEntries();
  const { seenCardKeys, dedupCardList } = cardRosterSnapshot(hasCard ? cardKey : '');
  const globalKeySet = new Set(globalList.map((e) => normalizeRosterKeyName(e.name)));

  const filteredGlobalList = globalList.filter((e) => matchRosterEntrySearch(e, onStudioTab ? studioGlobalQuery : searchQuery));
  const filteredCardList = dedupCardList.filter((e) => matchRosterEntrySearch(e, searchQuery));
  const showSearchBar = mobile || globalList.length + dedupCardList.length >= 4 || Boolean(searchQuery.trim());

  const cardThumb = char?.avatar ? (c.getThumbnailUrl?.('avatar', char.avatar) ?? thumbnailUrl(char.avatar)) : '';
  const userThumb = user.id ? personaThumb(user.id) : '';
  const isBookTitle = char?.name ? looksLikeBookOrCardTitle(String(char.name)) : false;
  const activeRefCount = (prefs.useCardAvatarRef ? 1 : 0) + (prefs.enableUserLock && prefs.useUserAvatarRef ? 1 : 0);

  const handleAutoExtractAll = async () => {
    if (extractingAll) return;
    setExtractingAll(true);
    try {
      await autoBuildChatRosterWithAI();
    } catch (e) {
      toast('error', (e as Error).message);
    } finally {
      setExtractingAll(false);
    }
  };

  const handleSyncBaiBaiBook = async () => {
    if (syncingBook) return;
    setSyncingBook(true);
    try {
      await syncBaiBaiBookCharactersToRoster();
    } catch (e) {
      toast('error', (e as Error).message);
    } finally {
      setSyncingBook(false);
    }
  };

  const triggerImportImageAsCharacter = (targetScope: RosterScope) => {
    if (importingImgScope) return;
    setPendingImgScope(targetScope);
    if (imgCreateInputRef.current) {
      imgCreateInputRef.current.value = '';
      imgCreateInputRef.current.click();
    }
  };

  const handleImageCreatePicked = async (e: Event) => {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    if (!file) return;
    const targetScope = pendingImgScope;
    setImportingImgScope(targetScope);
    try {
      const res = await parseCharacterDraftFromImageFile(file);
      if (res.detectedKind === 'st-card') {
        toast('success', `已解析角色卡图片${res.draft.name ? `「${res.draft.name}」` : ''}并载入参考图，核对后点保存即可`);
      } else if (res.detectedKind === 'ai-meta') {
        toast('success', '已从原图自动提取外貌 Tag 并载入参考图，填写姓名即可保存');
      } else if (res.detectedKind === 'vision-ai') {
        toast('success', '已通过 AI 识图提取角色特征并载入参考图，核对姓名即可保存');
      } else {
        toast('info', '已载入角色参考图（可直接填姓名保存为参考图角色，或点「AI 识图填外貌」）');
      }
      setEditingTarget({
        entry: res.draft,
        scope: targetScope,
        canSwitchScope: true,
      });
    } catch (err) {
      toast('error', `读取图片失败：${(err as Error).message}`);
    } finally {
      setImportingImgScope(null);
    }
  };

  const triggerJsonImport = (targetScope: RosterScope) => {
    setPendingJsonScope(targetScope);
    if (jsonImportInputRef.current) {
      jsonImportInputRef.current.value = '';
      jsonImportInputRef.current.click();
    }
  };

  const handleJsonPicked = async (e: Event) => {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const count = importRosterFromJsonText(text, pendingJsonScope);
      toast('success', `已成功导入 ${count} 位角色至${pendingJsonScope === 'card' && hasCard ? '本卡角色库' : '全局角色库'}！`);
    } catch (err) {
      toast('error', (err as Error).message);
    }
  };

  const handleImportCurrentUser = async (targetScope: RosterScope) => {
    if (extractingUser) return;
    if (!user.description.trim()) {
      setEditingTarget({
        entry: {
          id: '',
          name: user.name || 'User',
          aliases: [],
          fields: { ...emptyRosterFields(), sex: '1girl' },
          rawTags: '',
          nlLock: '',
          ...(userThumb ? { refImage: userThumb } : {}),
          source: 'manual',
          enabled: true,
          updatedAt: '',
        },
        scope: targetScope,
        canSwitchScope: true,
      });
      return;
    }
    setExtractingUser(true);
    try {
      await extractCurrentUserToRosterWithAI(targetScope, false);
    } catch (e) {
      toast('error', (e as Error).message);
    } finally {
      setExtractingUser(false);
    }
  };

  const handleExtractCover = async () => {
    if (extractingCover) return;
    setExtractingCover(true);
    try {
      await extractCardCoverFaceWithAI(matchNameDraft.trim() || undefined);
    } catch (e) {
      toast('error', (e as Error).message);
    } finally {
      setExtractingCover(false);
    }
  };

  const transfers: MoreItem[] = [
    {
      icon: 'fa-wand-magic-sparkles',
      text: '从本地 NAI 原图解析角色外貌',
      onClick: () => { void openNaiInspector({ preferredTab: 'char' }); },
    },
    ...(hasCard
      ? [
          {
            icon: 'fa-file-import',
            intent: 'import' as const, text: '导入角色库 JSON 至本卡角色库（支持星港/柏宝绘/智绘姬）',
            onClick: () => triggerJsonImport('card'),
          },
          {
            icon: 'fa-file-import',
            intent: 'import' as const, text: '导入角色库 JSON 至全局角色库',
            onClick: () => triggerJsonImport('global'),
          },
        ]
      : [
          {
            icon: 'fa-file-import',
            intent: 'import' as const, text: '导入角色库 JSON 至全局角色库（支持星港/柏宝绘/智绘姬）',
            onClick: () => triggerJsonImport('global'),
          },
        ]),
    {
      icon: 'fa-file-export',
      intent: 'export' as const, text: hasCard ? '导出全部角色库备份（全局 + 本卡 .json）' : '导出全局角色库备份 (.json)',
      onClick: () => exportRosterToJsonFile(hasCard ? 'all' : 'global'),
    },
    {
      icon: 'fa-rotate',
      text: '从柏宝绘 / 智绘姬增量同步角色库',
      onClick: () => {
        syncFromBaiBaiImage({ silent: true });
        void syncFromChatu8({ silent: true }).then(() => {
          toast('success', '已增量同步角色库');
        });
      },
    },
  ];

  const moreItems: MoreItem[] = [
    {
      icon: cfg.autoLockCharacters !== false ? 'fa-toggle-on' : 'fa-toggle-off',
      text: `新登场角色自动建档：${cfg.autoLockCharacters !== false ? '已开启' : '已关闭'}`,
      onClick: () => {
        const next = cfg.autoLockCharacters === false;
        updateIllustConfig({ autoLockCharacters: next });
        toast('info', next ? '已开启：首次画到新具名角色时将自动建档存入本卡角色库' : '已关闭新角色自动建档');
      },
    },
    ...(bookOnline
      ? [{
          icon: 'fa-book-open-reader',
          text: syncingBook
            ? `正在从${activeMemoryBookNames().join(' / ') || '记忆台账'}同步人物…`
            : `从${activeMemoryBookNames().join(' / ') || '记忆台账'}导入登场人物`,
          onClick: () => { void handleSyncBaiBaiBook(); },
        }]
      : []),
    ...transfers,
  ];

  const openCreateModal = (defaultScope: RosterScope) => {
    setEditingTarget({
      entry: null,
      scope: defaultScope,
      canSwitchScope: true,
    });
  };

  const autoLockOn = cfg.autoLockCharacters !== false;
  const totalRosterCount = globalList.length + dedupCardList.length;
  const aiAutoCardEntries = filteredCardList.filter((e) => e.source === 'ai');
  const allVisibleCardKeys = filteredCardList.map((e) => `card:${e.id}`);
  const allVisibleGlobalKeys = filteredGlobalList.map((e) => `global:${e.id}`);
  const allCardChecked = allVisibleCardKeys.length > 0 && allVisibleCardKeys.every((k) => batchSelectedKeys.has(k));
  const allGlobalChecked =
    allVisibleGlobalKeys.length > 0 && allVisibleGlobalKeys.every((k) => batchSelectedKeys.has(k));

  const toggleBatchKey = (key: string) => {
    setBatchSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleBatchKeyGroup = (keys: string[], forceSelectOnly?: boolean) => {
    setBatchSelectedKeys((prev) => {
      if (forceSelectOnly) return new Set(keys);
      const next = new Set(prev);
      const everySelected = keys.length > 0 && keys.every((k) => next.has(k));
      for (const k of keys) {
        if (everySelected) next.delete(k);
        else next.add(k);
      }
      return next;
    });
  };

  const handleBatchDeleteSelected = async () => {
    if (batchSelectedKeys.size === 0) return;
    const globalById = new Map(globalList.map((e) => [`global:${e.id}`, e]));
    const cardById = new Map(dedupCardList.map((e) => [`card:${e.id}`, e]));
    const toDeleteGlobal: RosterCharacterEntry[] = [];
    const toDeleteCard: RosterCharacterEntry[] = [];
    for (const k of batchSelectedKeys) {
      const gHit = globalById.get(k);
      if (gHit) toDeleteGlobal.push(gHit);
      const cHit = cardById.get(k);
      if (cHit) toDeleteCard.push(cHit);
    }
    const total = toDeleteGlobal.length + toDeleteCard.length;
    if (total === 0) {
      setBatchSelectedKeys(new Set());
      return;
    }
    const previewNames = [...toDeleteCard, ...toDeleteGlobal]
      .map((e) => e.name)
      .slice(0, 6)
      .join('、');
    const ok = await confirmText(
      `批量删除 ${total} 个角色？`,
      `即将删除：${previewNames}${total > 6 ? ` 等共 ${total} 人` : ''}${
        toDeleteGlobal.length > 0 ? `（含全局角色 ${toDeleteGlobal.length} 个）` : ''
      }。删除后不可恢复，确定继续吗？`,
      `删除 (${total})`,
    );
    if (!ok) return;

    for (const e of toDeleteGlobal) {
      deleteGlobalRosterEntry(e.id);
    }
    for (const e of toDeleteCard) {
      deleteCardRosterEntry(e.id, cardKey);
    }
    setBatchSelectedKeys(new Set());
    setStudioBatchScope(null);
    if (globalList.length - toDeleteGlobal.length + (dedupCardList.length - toDeleteCard.length) <= 0) {
      setBatchMode(false);
    }
    toast('success', `已批量删除 ${total} 个角色档案`);
  };

  const fileInputs = (
    <>
      <input
        ref={imgCreateInputRef}
        type="file"
        accept="image/*,.png,.webp,.jpg,.jpeg"
        style={{ display: 'none' }}
        onChange={(e) => { void handleImageCreatePicked(e); }}
      />
      <input
        ref={jsonImportInputRef}
        type="file"
        accept=".json,application/json"
        style={{ display: 'none' }}
        onChange={(e) => { void handleJsonPicked(e); }}
      />
    </>
  );
  const editor = editingTarget && (
        <CharacterEditorModal
          target={editingTarget}
          hasActiveCard={hasCard}
          onClose={() => setEditingTarget(null)}
        />
      );
  const referenceTools = hasCard && char ? (
              <div class="stm-bbi-group-body">
                <div data-stn-part="subsection" class="stm-bbi-ref-row">
                  <div class="stm-bbi-ref-lead">
                    {cardThumb && <img class="stm-bbi-mini-ava" src={cardThumb} alt="" loading="lazy" />}
                    <div>
                      <b>直接使用本卡封面原图</b>
                      <small>直连 `/characters/` 原图，换封面自动跟随</small>
                    </div>
                  </div>
                  <div class="stm-sec-act-group">
                    <ToolButton
                      class="stn-btn stn-btn-small stn-btn-quiet"
                      disabled={extractingCover}
                      onClick={() => { void handleExtractCover(); }}
                      title="识别封面与角色设定，提炼发色、瞳色存入本卡角色库"
                    >
                      {extractingCover ? '提炼中' : '提炼入库'}
                    </ToolButton>
                    <Toggle
                      title="直接使用本卡封面原图" checked={prefs.useCardAvatarRef}
                      onChange={(v) => updateCardLockPrefs({ useCardAvatarRef: v }, cardKey)}
                    />
                  </div>
                </div>

                {prefs.useCardAvatarRef && (isBookTitle || Boolean(prefs.cardAvatarMatchName)) && (
                  <input type="text" data-stn-part="field"
                    class="text_pole stm-bbi-sub-input"
                    value={matchNameDraft}
                    placeholder={`群像/书名卡请填写封面上对应的人物真名（默认跟随「${char.name}」）`}
                    onInput={(e) => setMatchNameDraft((e.currentTarget as HTMLInputElement).value)}
                    onBlur={() => updateCardLockPrefs({ cardAvatarMatchName: matchNameDraft.trim() }, cardKey)}
                  />
                )}

                <div data-stn-part="subsection" class="stm-bbi-ref-row">
                  <div class="stm-bbi-ref-lead">
                    {userThumb ? (
                      <img class="stm-bbi-mini-ava" src={userThumb} alt="" loading="lazy" />
                    ) : (
                      <span class="stm-bbi-mini-mono">{(user.name || 'U').slice(0, 1)}</span>
                    )}
                    <div>
                      <b>附带当前 User 头像垫图 · {user.name}</b>
                      <small>NAI 精准参考与 GPT 多模态生图时，直接把当前穿戴的 User 头像作为参考图</small>
                    </div>
                  </div>
                  <Toggle
                    title="附带当前 User 头像垫图" checked={Boolean(prefs.enableUserLock && prefs.useUserAvatarRef)}
                    onChange={(v) => updateCardLockPrefs({ enableUserLock: v ? true : prefs.enableUserLock, useUserAvatarRef: v }, cardKey)}
                  />
                </div>

                {getIllustConfig().backend === 'novelai' && (
                  <div data-stn-part="subsection" class="stm-bbi-ref-row">
                    <div class="stm-bbi-ref-lead">
                      <div>
                        <b>启用 NAI 4.5 / V5 精准参考垫图</b>
                        <small>按本幕出场人物自动将封面或角色立绘发送给 NovelAI 锁脸（需填 NAI 密钥，会额外扣少量 Anlas）</small>
                      </div>
                    </div>
                    <Toggle
                      title="启用精准参考垫图" checked={Boolean(getIllustConfig().naiPreciseRefEnabled)}
                      onChange={(v) => updateIllustConfig({ naiPreciseRefEnabled: v })}
                    />
                  </div>
                )}
              </div>
  ) : null;

  if (inDrawer) {
    // 本卡与全局可能同名。搜索只改可见集合；操作始终带真实库与 ID，切换筛选先清掉隐藏勾选。
    const people = [
      ...(shelf === 'global' ? [] : filteredCardList.map(entry => ({ entry, library: 'card' as const }))),
      ...(shelf === 'card' ? [] : filteredGlobalList.map(entry => ({ entry, library: 'global' as const }))),
    ];
    const visibleKeys = people.map(({ entry, library }) => library + ':' + entry.id);
    const allChecked = visibleKeys.length > 0 && visibleKeys.every(key => batchSelectedKeys.has(key));
    const defaultScope = hasCard && shelf !== 'global' ? 'card' : 'global';
    const changeQuery = (value: string) => { setSearchQuery(value); setBatchSelectedKeys(new Set()); };
    const edit = (entry: RosterCharacterEntry, library: RosterScope, timeline = false) => {
      setDrawerSheet(null);
      setEditingTarget({ entry, scope: library, canSwitchScope: false, timeline, readOnlyGlobalFromCard: library === 'global' && hasCard });
    };
    const imports: MoreItem[] = [
      ...(hasCard ? [{ icon: 'fa-file-image', intent: 'import' as const, text: '导图建角色 · 本卡', onClick: () => triggerImportImageAsCharacter('card') }] : []),
      { icon: 'fa-file-image', intent: 'import' as const, text: '导图建角色 · 全局', onClick: () => triggerImportImageAsCharacter('global') },
      { icon: 'fa-user-check', intent: 'import' as const, text: extractingUser ? '正在提炼…' : `导入 User · ${user.name}`, onClick: () => { void handleImportCurrentUser('global'); } },
      ...transfers,
    ];
    return <div class="stm-draw-roster">
      {fileInputs}
      <div data-stn-part="search-box" class="stm-current-search">
        <i class="fa-solid fa-magnifying-glass" aria-hidden="true" />
        <SearchField type="search" value={searchQuery} placeholder="搜索角色名、别名或外貌" aria-label="搜索绘图角色"
          onSearch={changeQuery} />
        {searchQuery && <button data-stn-part="icon" type="button" class="stm-current-icon" aria-label="清空搜索"
          onClick={() => changeQuery('')}><i class="fa-solid fa-xmark" /></button>}
      </div>
      <div data-stn-part="segments" class="stm-draw-scope" role="group" aria-label="角色范围">
        {([['all','全部'],['card','本卡'],['global','全局']] as const).map(([id, label]) =>
          <button type="button" aria-pressed={shelf === id} disabled={id === 'card' && !hasCard}
            onClick={() => { setShelf(id); setBatchSelectedKeys(new Set()); }}>{label}</button>)}
      </div>
      <div class="stm-draw-actions">
        <button type="button" disabled={!batchMode && !totalRosterCount} aria-pressed={batchMode}
          onClick={() => { setBatchMode(!batchMode); setBatchSelectedKeys(new Set()); }}>
          <i class="fa-solid fa-layer-group" /> {batchMode ? '退出管理' : '批量管理'}
        </button>
        {batchMode ? <button type="button" disabled={!people.length} onClick={() => toggleBatchKeyGroup(visibleKeys)}>
          {allChecked ? '取消全选' : '全选当前列表'}
        </button> : <button data-stn-intent="create" type="button" onClick={() => openCreateModal(defaultScope)}>
          <i class="fa-solid fa-plus" /> 新建角色
        </button>}
      </div>
      {batchMode && <div class="stm-draw-batch">
        {shelf === 'all' && allVisibleCardKeys.length > 0 && <button type="button" onClick={() => toggleBatchKeyGroup(allVisibleCardKeys)}>
          {allCardChecked ? '取消本卡全选' : '全选本卡'}</button>}
        {shelf === 'all' && allVisibleGlobalKeys.length > 0 && <button type="button" onClick={() => toggleBatchKeyGroup(allVisibleGlobalKeys)}>
          {allGlobalChecked ? '取消全局全选' : '全选全局'}</button>}
        {shelf !== 'global' && aiAutoCardEntries.length > 0 && <button type="button"
          onClick={() => toggleBatchKeyGroup(aiAutoCardEntries.map(e => 'card:' + e.id), true)}>仅选 AI 建档</button>}
        {batchSelectedKeys.size > 0 && <button type="button" onClick={() => setBatchSelectedKeys(new Set())}>清空</button>}
        <button data-stn-intent="delete" type="button" class="is-danger" disabled={!batchSelectedKeys.size} onClick={() => { void handleBatchDeleteSelected(); }}>
          删除所选 ({batchSelectedKeys.size})
        </button>
      </div>}
      <div class="stm-current-box">
        {!people.length && <p class="stm-draw-empty" role="status">{searchQuery.trim() ? '未找到匹配的角色' : '这里还没有角色，可以新建或从下方导入。'}</p>}
        {people.map(({ entry, library }) => {
          const key = library + ':' + entry.id;
          const selected = batchSelectedKeys.has(key);
          const nameKey = normalizeRosterKeyName(entry.name);
          const local = library === 'card';
          const origin = local ? (globalKeySet.has(nameKey) ? '本卡优先' : '本卡') : (seenCardKeys.has(nameKey) ? '全局 · 本卡已覆盖' : '全局');
          const visual = entry.fields.outfit || entry.nlLock || entry.rawTags || composeRosterStaticTags(entry) || entry.aliases.join(' / ');
          return <div data-stn-part="subsection" class="stm-draw-person" key={key}>
            <button type="button" aria-pressed={batchMode ? selected : undefined}
              onClick={() => batchMode ? toggleBatchKey(key) : edit(entry, library)}>
              {entry.refImage ? <img loading="lazy" alt="" src={resolveImgSrc(entry.refImage)} /> :
                <span class="stm-draw-letter" aria-hidden="true">{Array.from(entry.name)[0]}</span>}
              <span class="stm-draw-name">
                <b title={entry.name}>{entry.name}</b>
                <small>{origin}{entry.source === 'ai' && ' · AI 建档'}{visual && ' · ' + visual}</small>
              </span>
              <i class={batchMode ? (selected ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle') : 'fa-solid fa-chevron-right'} aria-hidden="true" />
            </button>
            {!batchMode && <Toggle title={`${origin} · ${entry.name} 参与绘图`} checked={entry.enabled !== false} onChange={enabled => {
              if (local) upsertCardRosterEntry({ ...entry, enabled }, cardKey);
              else upsertGlobalRosterEntry({ ...entry, enabled });
            }} />}
          </div>;
        })}
      </div>
      <div class="stm-current-section"><b>补充角色</b></div>
      <div class="stm-current-box">
        <CurrentLine label="导入或识别角色" value={importingImgScope ? '读取中…' : undefined} icon="download" onClick={() => setDrawerSheet('imports')} />
        {hasCard && <CurrentLine label="提取外貌" value={extractingAll ? '提取中…' : '本卡'} icon="wand-magic-sparkles"
          onClick={() => { void handleAutoExtractAll(); }} />}
        {hasCard && bookOnline && <CurrentLine label="从剧情记忆整理" icon="book-open-reader"
          value={syncingBook ? '同步中…' : activeMemoryBookNames().join(' / ')} onClick={() => { void handleSyncBaiBaiBook(); }} />}
        {!!people.length && <CurrentLine label="查看造型时间线" icon="clock-rotate-left" onClick={() => setDrawerSheet('timeline')} />}
        {referenceTools && <details class="stm-draw-fold">
          <summary><i class="fa-solid fa-image" aria-hidden="true" /> 参考图垫图 <span>{activeRefCount} 已开</span></summary>
          {referenceTools}
        </details>}
        <div class="stm-draw-auto">
          <span>自动为新角色建档</span>
          <Toggle checked={autoLockOn} title="生图时自动为新角色建档，不含番外盲盒"
            onChange={v => updateIllustConfig({ autoLockCharacters: v })} />
        </div>
      </div>
      {drawerSheet && <DrawSheet title={drawerSheet === 'imports' ? '导入与导出角色' : '选择角色查看造型时间线'}
        onClose={() => setDrawerSheet(null)}>
        <div class="stm-current-sheet-body">
          {drawerSheet === 'imports' ? imports.map(item =>
            <button data-stn-part="menu-item" data-stn-intent={item.intent} type="button" class="stm-draw-option" key={item.text} onClick={() => { setDrawerSheet(null); item.onClick(); }}>
              <i aria-hidden="true" class={'fa-solid ' + item.icon} /><span>{item.text}</span>
            </button>) : people.map(({ entry, library }) =>
            <button type="button" data-stn-part="option" class="stm-draw-option" key={library + ':' + entry.id} onClick={() => edit(entry, library, true)}>
              <span>{entry.name}<small>{library === 'card' ? '本卡' : '全局'} · {getCharacterTimelineSnapshots(entry).length} 条记录</small></span>
              <i class="fa-solid fa-chevron-right" aria-hidden="true" />
            </button>)}
        </div>
      </DrawSheet>}
      {editor}
    </div>;
  }

  if (onStudioTab) {
    const renderLibrary = (library: RosterScope) => {
      const isCard = library === 'card';
      const list = isCard ? filteredCardList : filteredGlobalList;
      const total = isCard ? dedupCardList.length : globalList.length;
      const keys = isCard ? allVisibleCardKeys : allVisibleGlobalKeys;
      const selected = studioBatchScope === library;
      const query = isCard ? searchQuery : studioGlobalQuery;
      const writeQuery = isCard ? setSearchQuery : setStudioGlobalQuery;
      const options: MoreItem[] = [
        { icon: 'fa-file-image', text: importingImgScope ? '读取中…' : '导图建角色', onClick: () => triggerImportImageAsCharacter(library) },
        ...(!isCard ? [{
          icon: 'fa-user-check', intent: 'import' as const, text: extractingUser ? '正在提炼…' : `导入 User · ${user.name}`,
          onClick: () => { void handleImportCurrentUser('global'); },
        }] : []),
        ...moreItems,
      ];
      return (
        <RosterGalleryCard title={isCard ? '本卡角色库' : '全局角色库'} summary={`${total} 名角色`}
          collapsed={isCard ? foldCard : studioGlobalFolded}
          onToggle={() => isCard ? toggleFold('card') : setStudioGlobalFolded(!studioGlobalFolded)}
          actions={<>
            {isCard && <ToolButton class="sp-rg-action" disabled={extractingAll || !hasCard}
              onClick={() => { void handleAutoExtractAll(); }}>{extractingAll ? '提取中…' : '提取外貌'}</ToolButton>}
            <button data-stn-intent="create" type="button" class="sp-rg-action is-primary" disabled={isCard && !hasCard}
              onClick={() => openCreateModal(library)}>+ 新建</button>
            <ToolButton class="sp-rg-action" disabled={!total && !selected}
              onClick={() => { setBatchSelectedKeys(new Set()); setStudioBatchScope(selected ? null : library); }}>
              {selected ? '取消' : '多选'}
            </ToolButton>
          </>}>
          {(!isCard || hasCard) && <div class="sp-rg-line">
            {total > 0 || query ? (
              <SearchField class="sp-rg-query" type="search" value={query} placeholder="搜索姓名、别名或外貌…"
                aria-label={isCard ? '搜索本卡角色' : '搜索全局角色'} onSearch={writeQuery} />
            ) : <small class="sp-rg-note">{isCard ? '暂无本卡角色，可提取外貌或新建。' : '暂无全局角色，可导入 User 或新建。'}</small>}
            <MoreMenu title={isCard ? '本卡角色库' : '全局角色库'} items={options}>···</MoreMenu>
          </div>}
          {isCard && !hasCard && <small class="sp-rg-note">打开角色卡聊天后可管理本卡角色。常驻角色可在全局角色库新建。</small>}
          {selected && <div data-stn-part="tools" data-stn-frame="none" class="sp-rg-batch">
            <b>已选 {batchSelectedKeys.size} 名</b>
            <ToolButton class="sp-rg-action" disabled={!keys.length} onClick={() => toggleBatchKeyGroup(keys)}>
              {(isCard ? allCardChecked : allGlobalChecked) ? '取消全选' : '全选'}
            </ToolButton>
            {isCard && aiAutoCardEntries.length > 0 && <ToolButton class="sp-rg-action"
              onClick={() => toggleBatchKeyGroup(aiAutoCardEntries.map(e => `card:${e.id}`), true)}>仅选 AI</ToolButton>}
            <button data-stn-intent="remove" type="button" class="sp-rg-action is-danger" disabled={!batchSelectedKeys.size}
              onClick={() => { void handleBatchDeleteSelected(); }}>批量移除</button>
            {batchSelectedKeys.size > 0 && <ToolButton class="sp-rg-action"
              onClick={() => setBatchSelectedKeys(new Set())}>清空勾选</ToolButton>}
          </div>}
          {total > 0 && !list.length && <small class="sp-rg-note">未找到匹配角色</small>}
          {list.map(entry => {
            const key = `${library}:${entry.id}`;
            const nameKey = normalizeRosterKeyName(entry.name);
            return <RosterChipCard key={key} studioMobile entry={entry} scope={library}
              overriddenByCard={!isCard && seenCardKeys.has(nameKey)} overridesGlobal={isCard && globalKeySet.has(nameKey)}
              batchMode={selected} batchChecked={batchSelectedKeys.has(key)} onToggleBatch={() => toggleBatchKey(key)}
              onEdit={() => setEditingTarget({ entry, scope: library, canSwitchScope: false })}
              onToggleEnabled={enabled => {
                if (isCard) upsertCardRosterEntry({ ...entry, enabled }, cardKey);
                else upsertGlobalRosterEntry({ ...entry, enabled });
              }} />;
          })}
        </RosterGalleryCard>
      );
    };
    return <>
      <RosterGalleryTabs tab="roster" count={dedupCardList.length} onChange={onStudioTab} />
      {fileInputs}
      {renderLibrary('card')}
      {renderLibrary('global')}
      {referenceTools && <RosterGalleryCard title="参考图垫图" summary={`${activeRefCount} 已开`}
        collapsed={studioRefFolded} onToggle={() => setStudioRefFolded(!studioRefFolded)}>
        {referenceTools}
      </RosterGalleryCard>}
      {editor}
    </>;
  }
  return (
    <Section
      title="角色库"
      hint={
        autoLockOn
          ? '全局库放常驻角色或固定 User；本卡库同卡共享，正文新登场人物自动建档（番外盲盒永不自动建人）'
          : '已关闭自动生成新人物：生图仅锁定你手动保留的角色档案，不会再自动往库里加人'
      }
      actions={
        <span class="stm-sec-act-group">
          {totalRosterCount > 0 && (
            <button
              type="button"
              class={`stn-btn stn-btn-small ${batchMode ? 'stn-btn-primary' : 'stn-btn-quiet'}`}
              onClick={() => {
                setBatchMode((v) => !v);
                setBatchSelectedKeys(new Set());
                if (!batchMode) {
                  if (foldCard && dedupCardList.length > 0) {
                    setFoldCard(false);
                    writeFold('card', false);
                  }
                }
              }}
              title="批量勾选并一键删除不需要的自动建档或旧角色"
            >
              <i class="fa-solid fa-list-check" />
              {batchMode ? '退出多选' : mobile ? '多选' : '多选删除'}
            </button>
          )}
          {hasCard && bookOnline && (
            <button
              type="button"
              class="stn-btn stn-btn-small stn-btn-quiet"
              disabled={syncingBook}
              onClick={() => { void handleSyncBaiBaiBook(); }}
              title="直接把柏宝书或龙血玄黄·数据库实时台账里的主角与登场 NPC（含称呼别名与服饰）同步进本卡角色库"
            >
              <i class={`fa-solid ${syncingBook ? 'fa-spinner fa-spin' : 'fa-book-open-reader'}`} />
              {syncingBook ? '同步中…' : `同步${activeMemoryBookNames()[0] || '台账'}`}
            </button>
          )}
          {hasCard && (
            <button
              type="button"
              class="stn-btn stn-btn-small"
              disabled={extractingAll}
              onClick={() => { void handleAutoExtractAll(); }}
              title="扫描当前角色卡设定、关联世界书、柏宝书与近期对话，一键建立本卡全部角色外貌档案"
            >
              <i class={`fa-solid ${extractingAll ? 'fa-spinner fa-spin' : 'fa-wand-magic-sparkles'}`} />
              {extractingAll ? '识别中…' : mobile ? '提取外貌' : 'AI 识别本卡人物'}
            </button>
          )}
          {mobile && <button data-stn-intent="create" type="button" class="stn-btn stn-btn-small stn-btn-primary"
            onClick={()=>openCreateModal(hasCard?'card':'global')}>+ 新建</button>}
          <MoreMenu title="角色库选项" items={moreItems} />
        </span>
      }
    >
      {fileInputs}

      <div data-stn-part="subsection" class="stm-roster-ctrl-bar">
        <div class="stm-roster-auto-lead">
          <b>生图时自动生成新人物</b>
          <small>
            {autoLockOn
              ? '正文首次画到新具名人物时自动建档存入本卡库（番外盲盒不触发）'
              : '已关闭：后续生图不会再自动往角色库添加任何新人物'}
          </small>
        </div>
        <Toggle
          checked={autoLockOn}
          title={autoLockOn ? '点击关闭自动生成新人物' : '点击开启正文新登场人物自动建档'}
          onChange={(next) => {
            updateIllustConfig({ autoLockCharacters: next });
            toast(
              'info',
              next
                ? '已开启正文新登场人物自动建档（番外盲盒永不自动建人）'
                : '已关闭自动生成新人物：后续生图不再自动往角色库加人',
            );
          }}
        />
      </div>

      {batchMode && totalRosterCount > 0 && (
        <div class="stm-roster-batch-bar">
          <span>
            已勾选 <b>{batchSelectedKeys.size}</b> 人
          </span>
          {hasCard && allVisibleCardKeys.length > 0 && (
            <button
              type="button"
              class="stn-btn stn-btn-small stn-btn-quiet"
              onClick={() => toggleBatchKeyGroup(allVisibleCardKeys)}
            >
              {allCardChecked ? '取消本卡全选' : `全选本卡 (${allVisibleCardKeys.length})`}
            </button>
          )}
          {hasCard && aiAutoCardEntries.length > 0 && (
            <button
              type="button"
              class="stn-btn stn-btn-small stn-btn-quiet"
              title="一键只勾选由 AI 自动生成的人物，保留你手动创建的角色"
              onClick={() => toggleBatchKeyGroup(aiAutoCardEntries.map((e) => `card:${e.id}`), true)}
            >
              仅选 AI 生成 ({aiAutoCardEntries.length})
            </button>
          )}
          {allVisibleGlobalKeys.length > 0 && (
            <button
              type="button"
              class="stn-btn stn-btn-small stn-btn-quiet"
              onClick={() => toggleBatchKeyGroup(allVisibleGlobalKeys)}
            >
              {allGlobalChecked ? '取消全局全选' : `全选全局 (${allVisibleGlobalKeys.length})`}
            </button>
          )}
          {batchSelectedKeys.size > 0 && (
            <button
              type="button"
              class="stn-btn stn-btn-small stn-btn-quiet"
              onClick={() => setBatchSelectedKeys(new Set())}
            >
              清空
            </button>
          )}
          <span style={{ flex: '1 1 auto' }} />
          <button data-stn-intent="delete"
            type="button"
            class="stn-btn stn-btn-small stn-btn-danger"
            disabled={batchSelectedKeys.size === 0}
            onClick={() => { void handleBatchDeleteSelected(); }}
          >
            <i class="fa-solid fa-trash-can" /> 删除所选 ({batchSelectedKeys.size})
          </button>
        </div>
      )}

      {showSearchBar && (
        <SearchField class="text_pole"
          value={searchQuery}
          placeholder="搜索角色姓名、常用称呼或发色/瞳色特征…"
          onSearch={setSearchQuery}
        />
      )}
      <div class="stm-bbi-sections">
        {/* 1. 本卡参考图垫图（打开角色卡时左栏星航台与右栏同步展示） */}
        {hasCard && char && (
          <div data-stn-part="subsection" class="stm-bbi-group">
            <div class="stm-bbi-group-head">
              <button type="button" data-stn-part="fold-trigger" class="stm-bbi-fold-btn" onClick={() => toggleFold('ref')}>
                <i class={`fa-solid fa-chevron-down stm-bbi-caret ${foldRef ? 'is-collapsed' : ''}`} />
                <b>参考图垫图</b>
                <Tag>{char.name}</Tag>
                {activeRefCount > 0 && <span class="stm-bbi-count">{activeRefCount} 已开</span>}
              </button>
            </div>
            {!foldRef && referenceTools}
          </div>
        )}

        {/* 2. 全局角色库（适合放固定 User 形象或跨卡主角，每条独立开关） */}
        <div data-stn-part="subsection" class="stm-bbi-group">
          <div class="stm-bbi-group-head">
            <button
              type="button"
              data-stn-part="fold-trigger" class="stm-bbi-fold-btn"
              onClick={() => { if (globalList.length > 0) toggleFold('global'); }}
            >
              {globalList.length > 0 && (
                <i class={`fa-solid fa-chevron-down stm-bbi-caret ${foldGlobal ? 'is-collapsed' : ''}`} />
              )}
              <b>全局角色库</b>
              {globalList.length > 0 && <span class="stm-bbi-count">{globalList.length}</span>}
            </button>
            <span class="stm-sec-act-group">
              <button data-stn-intent="import"
                type="button"
                class="stn-btn stn-btn-small stn-btn-quiet"
                disabled={importingImgScope !== null}
                onClick={() => triggerImportImageAsCharacter('global')}
                title="导入角色卡 PNG、NAI 原图或任意立绘图片直接创建全局角色"
              >
                <i class={`fa-solid ${importingImgScope === 'global' ? 'fa-spinner fa-spin' : 'fa-file-image'}`} />
                {importingImgScope === 'global' ? '读取中…' : '导图建角色'}
              </button>
              <button data-stn-intent="import"
                type="button"
                class="stn-btn stn-btn-small stn-btn-quiet"
                disabled={extractingUser}
                onClick={() => { void handleImportCurrentUser('global'); }}
                title={`一键从当前人设「${user.name}」提炼外貌加入全局角色库，按需开关`}
              >
                <i class={`fa-solid ${extractingUser ? 'fa-spinner fa-spin' : 'fa-user-check'}`} />
                {extractingUser
                  ? '提炼中…'
                  : `导入 User(${user.name.length > 5 ? `${user.name.slice(0, 4)}…` : user.name})`}
              </button>
              <button data-stn-intent="create" data-stn-part="icon"
                type="button"
                class="stn-btn stn-btn-small"
                title="新建全局角色"
                onClick={() => openCreateModal('global')}
              >
                <i class="fa-solid fa-plus" />
              </button>
            </span>
          </div>

          {(!foldGlobal || globalList.length === 0) && (
            <div class="stm-bbi-group-body">
              {globalList.length === 0 ? (
                <small class="stn-muted">
                  暂无全局角色。可点「导图建角色」上传立绘/原图/角色卡，或点「导入 User」保存常驻人设；AI 不会自动修改全局角色。
                </small>
              ) : filteredGlobalList.length === 0 ? (
                <small class="stn-muted">未找到匹配的全局角色</small>
              ) : (
                <div class="stm-bbi-card-grid">
                  {filteredGlobalList.map((entry) => {
                    const k = normalizeRosterKeyName(entry.name);
                    return (
                      <RosterChipCard
                        key={`g:${entry.id}`}
                        entry={entry}
                        scope="global"
                        overriddenByCard={hasCard && seenCardKeys.has(k)}
                        batchMode={batchMode}
                        batchChecked={batchSelectedKeys.has(`global:${entry.id}`)}
                        onToggleBatch={() => toggleBatchKey(`global:${entry.id}`)}
                        onEdit={() =>
                          setEditingTarget({
                            entry,
                            scope: 'global',
                            canSwitchScope: false,
                            readOnlyGlobalFromCard: scope === 'card' && hasCard,
                          })
                        }
                        onToggleEnabled={(v) => {
                          upsertGlobalRosterEntry({ ...entry, enabled: v });
                        }}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 3. 本卡角色库（打开角色卡时左栏星航台与右栏同步展示，同卡所有聊天存档共享） */}
        {hasCard ? (
          <div data-stn-part="subsection" class="stm-bbi-group">
            <div class="stm-bbi-group-head">
              <button
                type="button"
                data-stn-part="fold-trigger" class="stm-bbi-fold-btn"
                onClick={() => { if (dedupCardList.length > 0) toggleFold('card'); }}
              >
                {dedupCardList.length > 0 && (
                  <i class={`fa-solid fa-chevron-down stm-bbi-caret ${foldCard ? 'is-collapsed' : ''}`} />
                )}
                <b>本卡角色库 · 同卡共享</b>
                {char?.name && <Tag>{char.name}</Tag>}
                {dedupCardList.length > 0 && <span class="stm-bbi-count">{dedupCardList.length}</span>}
              </button>
              <span class="stm-sec-act-group">
                <button data-stn-intent="import"
                  type="button"
                  class="stn-btn stn-btn-small stn-btn-quiet"
                  disabled={importingImgScope !== null}
                  onClick={() => triggerImportImageAsCharacter('card')}
                  title="导入角色卡 PNG、NAI 原图或任意立绘图片直接创建本卡角色"
                >
                  <i class={`fa-solid ${importingImgScope === 'card' ? 'fa-spinner fa-spin' : 'fa-file-image'}`} />
                  {importingImgScope === 'card' ? '读取中…' : '导图建角色'}
                </button>
                <button data-stn-intent="create" data-stn-part="icon"
                  type="button"
                  class="stn-btn stn-btn-small"
                  title="新建本角色卡专属角色"
                  onClick={() => openCreateModal('card')}
                >
                  <i class="fa-solid fa-plus" />
                </button>
              </span>
            </div>

            {(!foldCard || dedupCardList.length === 0) && (
              <div class="stm-bbi-group-body">
                {dedupCardList.length === 0 ? (
                  <small class="stn-muted">
                    本卡还没有角色卡片。生图遇到具名角色时会自动建档，也可点「导图建角色」、顶栏「AI 识别本卡人物」或右侧「+」添加。
                  </small>
                ) : filteredCardList.length === 0 ? (
                  <small class="stn-muted">未找到匹配的本卡角色</small>
                ) : (
                  <div class="stm-bbi-card-grid">
                    {filteredCardList.map((entry) => {
                      const k = normalizeRosterKeyName(entry.name);
                      return (
                        <RosterChipCard
                          key={`c:${entry.id}`}
                          entry={entry}
                          scope="card"
                          overridesGlobal={globalKeySet.has(k)}
                          batchMode={batchMode}
                          batchChecked={batchSelectedKeys.has(`card:${entry.id}`)}
                          onToggleBatch={() => toggleBatchKey(`card:${entry.id}`)}
                          onEdit={() =>
                            setEditingTarget({
                              entry,
                              scope: 'card',
                              canSwitchScope: false,
                            })
                          }
                          onToggleEnabled={(v) => {
                            upsertCardRosterEntry({ ...entry, enabled: v }, cardKey);
                          }}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <small class="stn-muted">
            进入任意角色卡聊天后，此处也会同步显示该卡专属的「参考图垫图」与「本卡角色库 · 同卡共享」。
          </small>
        )}
      </div>

      {editor}
    </Section>
  );
}
