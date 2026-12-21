import { characterMergeBody } from '../../st/characterMerge';
import { signal } from '@preact/signals';
import {
  parseGreetingMetaAndBody,
  serializeGreetingMetaAndBody,
  type ParsedGreeting,
} from '../../core/greetings';
import { ctx, currentCharacter, reloadChatSafe, toast, type Any } from '../../st/st';
import { archiveVersion, ensureFullCharacter, findChar } from '../cards/cards';

export interface GreetingItem extends ParsedGreeting {
  index: number;
  modified?: boolean;
}

export const greetingsTick = signal(0);

function getTH(): Any | null {
  return (window as unknown as { TavernHelper?: Any }).TavernHelper ?? null;
}

export function activeGreetingSwipeId(): number {
  try {
    const chat = ctx().chat;
    if (Array.isArray(chat) && chat.length > 0 && chat[0]) {
      const sid = Number(chat[0].swipe_id ?? 0);
      if (Number.isFinite(sid) && sid >= 0) return sid;
    }
  } catch { /* ignore */ }
  return -1;
}

export async function loadCurrentGreetings(): Promise<{
  charName: string;
  avatar: string;
  items: GreetingItem[];
}> {
  const ch = currentCharacter();
  if (!ch) return { charName: '', avatar: '', items: [] };
  const avatar = String(ch.avatar ?? '');
  const charName = String(ch.name ?? '');

  let rawList: string[] = [];
  const th = getTH();
  if (typeof th?.getCharacter === 'function') {
    try {
      const response = await th.getCharacter('current');
      const charData = response?.avatar && response.avatar !== avatar ? null : response;
      if (Array.isArray(charData?.first_messages) && charData.first_messages.length > 0) {
        rawList = charData.first_messages.map((x: unknown) => String(x ?? ''));
      } else if (charData) {
        const main = String(charData.first_mes ?? charData.data?.first_mes ?? '');
        const alts = Array.isArray(charData.alternate_greetings ?? charData.data?.alternate_greetings)
          ? (charData.alternate_greetings ?? charData.data?.alternate_greetings)
          : [];
        rawList = [main, ...alts.map((x: unknown) => String(x ?? ''))];
      }
    } catch { /* fallback below */ }
  }

  if (!rawList.length) {
    await ensureFullCharacter(avatar);
    const full = findChar(avatar)?.char ?? ch;
    const main = String(full?.first_mes ?? full?.data?.first_mes ?? '');
    const altsRaw = full?.data?.alternate_greetings ?? full?.alternate_greetings;
    const alts = Array.isArray(altsRaw) ? altsRaw.map((x: unknown) => String(x ?? '')) : [];
    rawList = [main, ...alts];
  }

  if (!rawList.length) rawList = [''];
  const items: GreetingItem[] = rawList.map((raw, index) => ({
    index,
    ...parseGreetingMetaAndBody(raw),
    modified: false,
  }));
  return { charName, avatar, items };
}

export async function jumpToGreetingSwipe(swipeId: number, allRaws?: string[]): Promise<boolean> {
  const c = ctx();
  const chat = c.chat;
  if (!Array.isArray(chat) || chat.length === 0 || !chat[0]) {
    toast('warning', '当前对话还没有第 0 层开场白消息，请先新开一段对话');
    return false;
  }

  // 确保第 0 层拥有完整的 swipes 数组，避免新增开场白尚未同步进当前存档第 0 层
  if (Array.isArray(allRaws) && allRaws.length > swipeId) {
    if (!Array.isArray(chat[0].swipes)) chat[0].swipes = [String(chat[0].mes ?? '')];
    for (let i = 0; i < allRaws.length; i++) {
      if (chat[0].swipes[i] === undefined) chat[0].swipes[i] = allRaws[i];
    }
  }

  const th = getTH();
  if (typeof th?.setChatMessages === 'function') {
    try {
      await th.setChatMessages([{ message_id: 0, swipe_id: swipeId }]);
      greetingsTick.value++;
      toast('success', `已跳转至第 #${swipeId + 1} 条开场白`);
      return true;
    } catch { /* fallback to native */ }
  }

  try {
    const targetMes = Array.isArray(chat[0].swipes) && chat[0].swipes[swipeId] !== undefined
      ? String(chat[0].swipes[swipeId])
      : (allRaws?.[swipeId] ?? '');
    chat[0].swipe_id = swipeId;
    chat[0].mes = targetMes;
    if (Array.isArray(chat[0].swipe_info) && !chat[0].swipe_info[swipeId]) {
      chat[0].swipe_info[swipeId] = { send_date: chat[0].send_date, extra: {} };
    }
    await c.saveChatConditional?.();
    await reloadChatSafe();
    greetingsTick.value++;
    toast('success', `已跳转至第 #${swipeId + 1} 条开场白`);
    return true;
  } catch (err) {
    toast('warning', `跳转失败：${(err as Error)?.message ?? '未知错误'}`);
    return false;
  }
}

function chatId(c: Any) {
  return String(c.getCurrentChatId?.() ?? c.chatId ?? '');
}

export async function saveCharacterGreetings(items: GreetingItem[], expectedAvatar?: string): Promise<boolean> {
  const ch = currentCharacter();
  if (!ch) return false;
  const c = ctx();
  const avatar = String(ch.avatar ?? '');
  const charName = String(ch.name ?? '');
  if (!avatar || (expectedAvatar !== undefined && avatar !== expectedAvatar)) {
    toast('warning', '当前角色已变更，请重新打开开场白');
    return false;
  }
  const savedChatId = chatId(c);
  const first = c.chat?.[0];
  const serialized = items.map((it) => (
    it.modified ? serializeGreetingMetaAndBody(it) : String(it.raw ?? serializeGreetingMetaAndBody(it))
  ));
  if (!serialized.length) serialized.push('');
  const mainMes = serialized[0] ?? '';
  const altMes = serialized.slice(1);

  try {
    // 按头像文件写指定卡；仅在旧宿主缺少接口时回退，不能用同名角色碰运气。
    const fields = { first_mes: mainMes, alternate_greetings: altMes };
    const res = await fetch('/api/characters/merge-attributes', {
      method: 'POST',
      headers: c.getRequestHeaders?.() ?? { 'Content-Type': 'application/json' },
      body: characterMergeBody(avatar, fields, fields),
    });
    if (!res.ok) {
      const th = getTH();
      const error = new Error(`HTTP ${res.status}`);
      const unambiguous = () => {
        const current = currentCharacter();
        return current?.avatar === avatar && current.name === charName &&
          !ctx().characters.some((card: Any) => card !== current && card?.name === charName);
      };
      if (![404, 405, 501].includes(res.status) || !charName || !th?.getCharacter || !th?.replaceCharacter || !unambiguous()) throw error;
      const source = await th.getCharacter(charName);
      if (!source || (source.avatar && source.avatar !== avatar) || !unambiguous()) throw error;
      const updated = { ...source, ...fields, first_messages: serialized };
      if (source.data) updated.data = { ...source.data, ...fields };
      await th.replaceCharacter(charName, updated, { render: 'immediate' });
    }

    // 落盘成功后才同步对应的角色，失败时保留原卡与可重试的草稿。
    const saved = findChar(avatar)?.char;
    if (saved) {
      saved.first_mes = mainMes;
      Object.assign(saved.data ??= {}, fields);
      if ('alternate_greetings' in saved) saved.alternate_greetings = altMes;
    }
    const formAvatar = document.getElementById('avatar_url_pole') as HTMLInputElement | null;
    const firstMesEl = document.getElementById('first_mes') as HTMLTextAreaElement | null;
    if (firstMesEl && currentCharacter()?.avatar === avatar && (!formAvatar || formAvatar.value === avatar)) {
      firstMesEl.value = mainMes;
      firstMesEl.dispatchEvent(new Event('input', { bubbles: true }));
      firstMesEl.dispatchEvent(new Event('change', { bubbles: true }));
    }

    // Luker 切存档会复用 chat 数组，必须同时核对角色、存档和原来的首楼对象。
    const live = ctx();
    if (first && currentCharacter()?.avatar === avatar && chatId(live) === savedChatId && live.chat?.[0] === first) {
      first.swipes = [...serialized];
      const sid = Number(first.swipe_id ?? 0);
      if (serialized[sid] !== undefined) first.mes = serialized[sid];
      await live.saveChatConditional?.();
    }

    archiveVersion.value++;
    greetingsTick.value++;
    toast('success', `已保存「${charName}」本次提交的 ${serialized.length} 条开场白`);
    return true;
  } catch (err) {
    toast('error', `保存开场白失败：${(err as Error)?.message ?? '未知错误'}`);
    return false;
  }
}
