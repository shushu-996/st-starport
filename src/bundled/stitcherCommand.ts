import { ctx as getContext } from '../st/st';
import { openStarPortPreset, openStarPortWorldbook } from '../ui/views';

// Available before the editor chunk loads. The view mounts the workbench
// only after a user chooses a target, including /stitcher from native mode.
export function registerStitcherCommand() {
  try {
    const ctx = getContext();
    const parser = ctx.SlashCommandParser;
    const cmdClass = ctx.SlashCommand;
    if (!parser?.addCommandObject || !cmdClass?.fromProps) return;
    if (parser.commands?.stitcher) return;

    parser.addCommandObject(
      cmdClass.fromProps({
        name: 'stitcher',
        callback: async (_args: unknown, unnamed: unknown) => {
          const m = String(unnamed || '').trim().toLowerCase();
          const options = { asSheet: true };
          if (m === 'manage' || m === 'sort' || m === 'order') {
            openStarPortPreset(undefined, options);
          } else if (m === 'manage_wb') {
            openStarPortWorldbook(undefined, options);
          } else if (m === 'wb' || m === 'worldbook') {
            openStarPortWorldbook(undefined, { ...options, tab: 'stitch' });
          } else if (m === 'convert') {
            openStarPortPreset(undefined, { ...options, tab: 'convert' });
          } else {
            openStarPortPreset(undefined, { ...options, tab: 'stitch' });
          }
          return '';
        },
        helpString:
          '打开预设与世界书缝合/排序管理（参数：manage / preset / worldbook / convert）',
      })
    );
  } catch (_e) {}
}
