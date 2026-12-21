import { describe, expect, it } from 'vitest';

const loadText = async (file: string): Promise<string> => {
  const mod = 'node:fs';
  const fs = (await import(/* @vite-ignore */ mod)) as { readFileSync: (p: URL, enc: string) => string };
  return fs.readFileSync(new URL(file, import.meta.url), 'utf8');
};

describe('native chat save menu integration', () => {
  it('layers the existing desktop and mobile menu above the native chat popup', async () => {
    const css = await loadText('./shell.css');
    const popupLayer = css.match(/body:is\([^)]*\) :is\([^{}]*#shadow_select_chat_popup,[^{}]*#select_chat_popup,[^{}]*\)\s*\{\s*z-index:\s*(\d+)\s*!important/)?.[1];
    const menuLayer = css.match(/body > :is\(\.stn-float-menu, \.stn-float-asheet\)\.stn-chat-save-menu\s*\{\s*z-index:\s*(\d+)/)?.[1];
    expect(Number(menuLayer)).toBeGreaterThan(Number(popupLayer));
    expect(await loadText('./chatSaves.ts')).toContain("], 'stn-chat-save-menu');");
    const floatMenu = await loadText('../ui/floatMenu.ts');
    expect(floatMenu.match(/root\.classList\.add\(rootClass\)/g)).toHaveLength(2);
  });

  it('stops the row click and leaves file operations delegated to their native controls', async () => {
    const source = await loadText('./chatSaves.ts');
    expect(source).toMatch(/more\.addEventListener\('click', \(e\) => \{\s*e\.stopPropagation\(\);\s*e\.preventDefault\(\);\s*openMenu\(/);
    for (const action of ['renameChatButton', 'exportRawChatButton', 'exportChatButton', 'PastChat_cross']) {
      expect(source).toContain(`press(block.querySelector('.${action}'))`);
    }
  });
});
