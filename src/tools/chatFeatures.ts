import { signal } from '@preact/signals';
import { peekSettings, settings, saveSettings } from '../st/st';
import { shellActive } from '../ui/views';

// Resolved configs include the shell's default-on values. For native chat,
// use the user's saved choice, not a default produced by opening a page.
export function chatToolEnabled(tool: 'illust' | 'tts', shell = shellActive.peek()): boolean {
  const s = peekSettings();
  if (tool === 'illust') return s.illust?.enabled ?? (shell || s.illust?.autoGenerate === true);
  return s.tts?.enabled ?? (shell || s.tts?.autoPlay === true);
}

// Inline art is below #chat, outside the two panel roots.
export const inlineArtVisible = signal(false);

type ChatOption = 'autoImportWorld' | 'thinkFold';
export const chatOptionRevision = signal(0);

export function chatOption(key: ChatOption, shell = shellActive.peek()): boolean {
  const prefs = peekSettings();
  return prefs[key] !== false && (shell || prefs.chosenChatOptions?.[key] === true ||
    (key === 'thinkFold' && !!prefs.thinkTags?.length));
}

export function chooseChatOption(key: ChatOption, on: boolean) {
  const prefs = settings();
  prefs[key] = on;
  (prefs.chosenChatOptions ??= {})[key] = true;
  chatOptionRevision.value++;
  saveSettings();
}
