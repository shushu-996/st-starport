import { describe, expect, it } from 'vitest';

const loadText = async (relFromTestDir: string): Promise<string> => {
  const mod = 'node:fs';
  const fs = (await import(/* @vite-ignore */ mod)) as { readFileSync: (p: URL, enc: string) => string };
  return fs.readFileSync(new URL(relFromTestDir, import.meta.url), 'utf8');
};

describe('preset/worldbook library + theme beautification V2 redesign contracts', () => {
  it('enforces zero-compute collapsed folders, IME search guard, and mobile keyboard exemptions', async () => {
    const libTsx = await loadText('../ui/pages/LibraryWorkbench.tsx');
    const toolboxTsx = await loadText('../ui/pages/GlobalToolbox.tsx');
    const guardTs = await loadText('./mobileViewportGuard.ts');
    const styleCss = await loadText('../style.css');

    // Lazy folder children rendered strictly when open
    expect(libTsx).toContain('{isOpen && (');
    // Single dynamic expand/collapse all toggle
    expect(libTsx).toContain("{allFoldersExpanded ? '全部收起' : '全部展开'}");
    // IME composition protection in unified search component
    const field = await loadText('../ui/SearchField.tsx');
    expect(libTsx).toContain('<SearchBox ');
    expect(field).toContain('<SearchField type="search"');
    expect(libTsx).toContain('inputClassName="stm-lib-search"');
    expect(field).toContain('onCompositionStart=');
    expect(field).toContain('onCompositionEnd=');
    expect(libTsx).not.toContain('autoFocus');
    // Preset list must NOT call presetRegexCount() or presetPromptGroupCount() per row
    expect(toolboxTsx).not.toContain('presetRegexCount(');
    expect(toolboxTsx.match(/presetPromptGroupCount\(/g)?.length ?? 0).toBe(1); // single PresetDetail on-demand call only
    // Mobile viewport guard exempts all new library & wardrobe search inputs
    expect(guardTs).toContain('.stm-lib-search');
    expect(guardTs).toContain('.st-pw-sidebar-search');
    // Full-screen pickers keep their own back action and full viewport height.
    expect(libTsx).toContain('class="stm-fsp-header" title={title} onBack={onClose}');
    expect(styleCss).toContain('.stn-dialog-bar .stn-titlebar-back');
    expect(styleCss).toContain('min-width: 32px;');
    expect(styleCss).toContain('height: var(--stn-full-vh, 100dvh);');
  });

  it('wires full-bleed organize mode, symmetric detail heads, and full-screen pickers', async () => {
    const libTsx = await loadText('../ui/pages/LibraryWorkbench.tsx');
    const toolboxTsx = await loadText('../ui/pages/GlobalToolbox.tsx');
    const scriptsTsx = await loadText('../ui/pages/ScriptsPage.tsx');

    expect(libTsx).toContain('class="stm-org-fullbleed"');
    expect(libTsx).toContain('+ 新建分组');
    expect(libTsx).toContain('+ 新建分组并移入');
    expect(libTsx).toContain('⤒');
    expect(libTsx).toContain('export function FullScreenCharacterPicker');
    expect(libTsx).toContain('export function FullScreenGlobalWorldPicker');
    expect(libTsx).toContain('export function FullScreenPresetModelPicker');
    expect(toolboxTsx).toContain('<SymmetricDetailHead');
    expect(toolboxTsx).toContain('<FullScreenPresetModelPicker');
    expect(toolboxTsx).toContain('<FullScreenGlobalWorldPicker');
    expect(toolboxTsx).toContain('<CollapsibleSectionCard');
    expect(scriptsTsx).toContain('<CollapsibleSectionCard');
  });

  it('splits LooksPage into 3 top tabs, floor display card, interactive ThemeDetail swatches, and full-screen ChatBackground gallery', async () => {
    const toolboxTsx = await loadText('../ui/pages/GlobalToolbox.tsx');
    const libTsx = await loadText('../ui/pages/LibraryWorkbench.tsx');

    expect(toolboxTsx).toContain('主题库</button>');
    expect(toolboxTsx).toContain('样式调整</button>');
    expect(toolboxTsx).toContain('布局设置</button>');
    expect(toolboxTsx).toContain('楼层外观信息');
    expect(toolboxTsx).toContain('label="样式调整分类" value={styleTab} onSelect={setStyleTab}');
    expect(toolboxTsx).toContain("{ id: 'bg_cover', title: '背景与换图' }");
    expect(toolboxTsx).toContain('updateThemePalette(name, { [sf.key]: v })');
    expect(toolboxTsx).toContain('还原原色');
    expect(toolboxTsx).toContain('<ChatBackgroundSection />');
    expect(libTsx).toContain('function FullScreenBgGallery');
    expect(libTsx).toContain('loading="lazy"');
  });

  it('distributes mobile resource tabs evenly and closes wardrobe overflow menu on fold-all / refresh-avatar', async () => {
    const styleCss = await loadText('../style.css');
    const wardrobeJs = await loadText('../bundled/wardrobe.js');

    expect(styleCss).toMatch(/@media \(max-width: 899px\)\s*\{[\s\S]*?\.stm-resource-tabs button\s*\{[\s\S]*?flex:\s*1 1 0;/);
    expect(wardrobeJs).not.toContain('if (menu) menu.open = true;');
  });

  it('registers portaled drawers/pickers in light/warm/dark theme tokens, hoists useOrganize to pages, stabilizes resource tabs, and offers one-click apply-all suggestions', async () => {
    const styleCss = await loadText('../style.css');
    const toolboxTsx = await loadText('../ui/pages/GlobalToolbox.tsx');
    const libTsx = await loadText('../ui/pages/LibraryWorkbench.tsx');

    expect(styleCss).not.toContain('--g0');
    expect(styleCss).not.toContain('--stnd-bg0');
    const lightSurfaces = styleCss.match(/html\.stn-look\.stn-look-light :is\((\.stn-panel,[^{}]+?)\)\s*\{\s*(?:\/\*[^*]*\*\/\s*)?--stnd-bg1:\s*inherit;/);
    expect(lightSurfaces?.[1].split(/,\s*/)).toEqual(expect.arrayContaining([
      '.stn-panel', '.stn-sheet', '.stm-modal-card', '.stm-nai-sheet', '.stm-para-sheet',
      '.stn-float-menu', '.stn-asheet', '.st-ps-flat-popover', '.stm-gtab-drawer', '.stm-gtab-cust-dialog',
      '.stm-drawer-sheet', '.stm-fsp-overlay', '.stm-org-drag-ghost', '.stm-hub-switch-popover',
      '.stm-pw-modal-card', '.stm-nb-modal', '.stn-menu-portal',
    ]));
    expect(styleCss).toContain(':is(.stn-sheet-body, .stn-body):has(> .stn-page > .stm-resource-tabs)');
    expect(toolboxTsx).toContain("const orgCtrl = useOrganize('preset');");
    expect(toolboxTsx).toContain("const orgCtrl = useOrganize('world');");
    expect(toolboxTsx).toContain("const orgCtrl = useOrganize('theme');");
    expect(toolboxTsx).toContain('organize={orgCtrl}');
    expect(libTsx).toContain('一键全部归入');
    expect(libTsx).toContain('全部忽略');
  });

  it('returns all deduplicated smart series suggestions without 3-item cap and batches one-click apply across all libraries', async () => {
    const sourcesTs = await loadText('../tools/sources.ts');
    const libTsx = await loadText('../ui/pages/LibraryWorkbench.tsx');

    expect(sourcesTs).not.toContain('.slice(0, 3)');
    expect(sourcesTs).toContain('const claimed = new Set<string>()');
    expect(sourcesTs).toContain('export function setSeriesBatch(');
    expect(libTsx).toContain('setSeriesBatch(kind, suggestions)');
    expect(libTsx).toContain('suggestSeries(kind, allNames, no)');
    expect(libTsx).toContain('noSuggestTick]);');
  });
});
