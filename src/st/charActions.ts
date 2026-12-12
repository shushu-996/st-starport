/** 角色卡管理复用酒馆的动作，保留 Luker 的导出打包与替换备份。 */
import { characterMergeBody } from './characterMerge';
import { archiveVersion, findChar } from '../tools/cards/cards';
import { saveFiles } from './saveFile';
import { ctx, currentCharacter, stModule, toast, type Any } from './st';

export type CharDropdownActionId = 'renameCharButton' | 'replace_update' | 'set_as_assistant';

const EDITABLE_FIELDS = {
  description: { label: '角色描述', legacy: 'description', input: 'description_textarea' },
  scenario: { label: '场景', legacy: 'scenario', input: 'scenario_pole' },
  personality: { label: '性格', legacy: 'personality', input: 'personality_textarea' },
  creator_notes: { label: '作者备注', legacy: 'creatorcomment', input: 'creator_notes_textarea' },
} as const;

export type CharEditableFields = Record<keyof typeof EDITABLE_FIELDS, string>;
const editableKeys = Object.keys(EDITABLE_FIELDS) as (keyof CharEditableFields)[];
export const charEditableTabs = editableKeys.map((key) => ({ key, label: EDITABLE_FIELDS[key].label }));

export function readCharEditableFields(char: Any): CharEditableFields {
  return {
    description: String(char.data?.description ?? char.description ?? ''),
    scenario: String(char.data?.scenario ?? char.scenario ?? ''),
    personality: String(char.data?.personality ?? char.personality ?? ''),
    creator_notes: String(char.data?.creator_notes ?? char.creator_notes ?? char.creatorcomment ?? ''),
  };
}

export function charDropdownOption(id: CharDropdownActionId): HTMLOptionElement | null {
  return document.querySelector(`#char-management-dropdown option#${id}`);
}

export function isWelcomePageAssistant(avatar: string): boolean {
  return ctx().accountStorage?.getItem?.('assistant') === avatar;
}

export function triggerCharDropdownAction(id: CharDropdownActionId): void {
  const option = charDropdownOption(id);
  const select = option?.closest('select');
  if (!select || !option) throw new Error('找不到酒馆的管理操作');
  option.selected = true;
  select.dispatchEvent(new Event('change', { bubbles: true }));
}

export function hasNativeCharacterForm(avatar: string): boolean {
  return document.querySelector<HTMLInputElement>('#avatar_url_pole')?.value === avatar
    && document.getElementById('form_create')?.getAttribute('actiontype') !== 'createcharacter';
}

export function triggerNativeCharButton(selector: '#dupe_button' | '#add_avatar_button'): void {
  const button = document.querySelector<HTMLElement>(selector);
  if (!button) throw new Error('找不到酒馆的角色按钮');
  button.click();
}

export function nativeCardExport(format: 'png' | 'json'): HTMLElement | null {
  return document.querySelector(`#export_format_popup .export_format[data-format="${format}"]`);
}

/** 老版本没有原生导出选项时按文件名向酒馆导出。 */
export async function exportCharacterCard(avatar: string, format: 'png' | 'json'): Promise<void> {
  const res = await fetch('/api/characters/export', {
    method: 'POST',
    headers: ctx().getRequestHeaders(),
    body: JSON.stringify({ format, avatar_url: avatar }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const blob = await res.blob();
  await saveFiles([new File([blob], avatar.replace(/\.png$/i, `.${format}`), { type: blob.type })]);
}

/** 只提交实际修改的字段，避免覆盖编辑器打开以后在别处保存的内容。 */
export async function saveCharEditableFields(avatar: string, initial: CharEditableFields, draft: CharEditableFields, displayName?: { before: string; after: string }): Promise<void> {
  const found = findChar(avatar);
  if (!found || found.char.shallow) throw new Error('角色卡尚未加载完成');
  const previous = readCharEditableFields(found.char);
  const changes = editableKeys.filter((key) => initial[key] !== draft[key]);
  // 只改卡内显示名称，文件名和聊天归属仍由 avatar 标识。原生改文件名另走角色卡管理。
  const name = displayName?.after.trim();
  if (displayName && !name) throw new Error('角色名称不能为空');
  const renamed = name && name !== displayName?.before;
  if (!changes.length && !renamed) return;

  const data: Partial<CharEditableFields> & { name?: string } = {};
  const legacy: Record<string, string> = {};
  if (renamed) data.name = legacy.name = name;
  for (const key of changes) {
    data[key] = draft[key];
    legacy[EDITABLE_FIELDS[key].legacy] = draft[key];
  }

  const c = ctx();
  const res = await fetch('/api/characters/merge-attributes', {
    method: 'POST',
    headers: c.getRequestHeaders(),
    body: characterMergeBody(avatar, data, legacy),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  // Luker 有原生单卡刷新，能同步原始卡片快照。保留这张卡当前打开的聊天。
  let refreshed = false;
  if (typeof c.getOneCharacter === 'function') {
    try {
      const resource = await stModule('/scripts/character/resource-read.js');
      await resource?.invalidateCharacterResource?.(avatar);
      refreshed = await c.getOneCharacter(avatar, { preserveChat: true });
    } catch (error) {
      console.warn('[StarMap] refresh edited character failed', error);
    }
  }
  const main = renamed && currentCharacter()?.avatar === avatar ? await stModule('/script.js') : null;
  const live = findChar(avatar);
  if (live) {
    if (!refreshed) {
      Object.assign(live.char, legacy);
      Object.assign(live.char.data ??= {}, data);
    }
    if (renamed && currentCharacter()?.avatar === avatar) main?.setCharacterName?.(name);
    if (hasNativeCharacterForm(avatar)) {
      const nameInput = document.querySelector<HTMLInputElement>('#character_name_pole');
      if (renamed && nameInput && nameInput.value === displayName?.before) nameInput.value = name;
      for (const key of changes) {
        const input = document.getElementById(EDITABLE_FIELDS[key].input) as HTMLTextAreaElement | null;
        if (input?.value === previous[key]) input.value = draft[key];
      }
    }
    const event = c.eventTypes?.CHARACTER_EDITED;
    if (event) {
      await Promise.resolve(c.eventSource.emit(event, { detail: { id: live.chid, character: live.char } }))
        .catch((error: unknown) => console.warn('[StarMap] notify character edit failed', error));
    }
  }
  archiveVersion.value++;
  toast('success', '已保存角色设定');
}
