import { describe, expect, it } from 'vitest';
import { formatWorldEngineSummary } from '../ui/pages/WorldScanEngineCard';

const loadText = async (relFromTestDir: string): Promise<string> => {
  const mod = 'node:fs';
  const fs = (await import(/* @vite-ignore */ mod)) as { readFileSync: (p: URL, enc: string) => string };
  return fs.readFileSync(new URL(relFromTestDir, import.meta.url), 'utf8');
};

describe('worldbook compat, visual polish, collapsible ungrouped, and persona quick popover contracts', () => {
  it('formats WorldScanEngineCard live summary across recursion & budget combinations', () => {
    expect(
      formatWorldEngineSummary({
        recursive: true,
        depth: 4,
        maxRecursionSteps: 0,
        budgetPercent: 25,
        budgetCap: 0,
        insertionStrategy: 0,
        caseSensitive: false,
        matchWholeWords: true,
      }),
    ).toBe('深度 4 · 递归开 · 预算 25%');

    expect(
      formatWorldEngineSummary({
        recursive: true,
        depth: 3,
        maxRecursionSteps: 2,
        budgetPercent: 30,
        budgetCap: 2048,
        insertionStrategy: 1,
        caseSensitive: false,
        matchWholeWords: true,
      }),
    ).toBe('深度 3 · 递归 2步 · 预算 30%/2048t');

    expect(
      formatWorldEngineSummary({
        recursive: false,
        depth: 2,
        maxRecursionSteps: 5,
        budgetPercent: 20,
        budgetCap: 0,
        insertionStrategy: 2,
        caseSensitive: true,
        matchWholeWords: false,
      }),
    ).toBe('深度 2 · 递归关 · 预算 20%');
  });

  it('wires PersonaQuickPopover light/warm theme tokens, default-collapsed description editor, and compact group dropdown', async () => {
    const popoverTsx = await loadText('../ui/PersonaQuickPopover.tsx');
    const navCss = await loadText('../ui/navigationRefresh.css');

    expect(popoverTsx).toContain('const [descOpen, setDescOpen] = useState(false);');
    expect(popoverTsx).toContain('查看我的设定');
    expect(popoverTsx).toContain('收起我的设定');
    expect(popoverTsx).toContain('快捷微调');
    expect(popoverTsx).toContain('保存微调');
    expect(popoverTsx).toContain('setPersonaDesc(curId, descDraft)');
    expect(popoverTsx).toContain('stm-pquick-grp-menu');
    expect(navCss).toContain('html.stn-look.stn-look-light .stm-pquick-card');
    expect(navCss).toContain('html.stn-look.stn-look-warm .stm-pquick-card');
  });

  it('places WorldScanEngineCard at the top of WorldsPage library tab and makes ungrouped library items independently collapsible', async () => {
    const toolboxTsx = await loadText('../ui/pages/GlobalToolbox.tsx');
    const libTsx = await loadText('../ui/pages/LibraryWorkbench.tsx');

    expect(toolboxTsx.match(/<WorldScanEngineCard \/>\s*\{globalWorldCard\}/g)?.length ?? 0).toBe(2);
    expect(libTsx).toContain('stm-lib-loose-toggle');
    expect(libTsx).toContain('singleLoose.length <= 12');
    expect(libTsx).not.toContain('autoFocus');
  });

  it('adds @D role selector and flat collapsible advanced trigger strip to stitcher worldbooks with ST selectiveLogic values', async () => {
    const stitcherJs = await loadText('../bundled/stitcher.js');
    const stitcherCss = await loadText('../bundled/stitcher.css');

    expect(stitcherJs).toContain('data-change="edit-draft-wb-role"');
    expect(stitcherJs).toContain("{ value: 0, label: '任一包含' }");
    expect(stitcherJs).toContain("{ value: 3, label: '全部包含' }");
    expect(stitcherJs).toContain("{ value: 2, label: '任一排除' }");
    expect(stitcherJs).toContain("{ value: 1, label: '全部排除' }");
    expect(stitcherJs).toContain('renderWbAdvancedStripHtml(');
    expect(stitcherJs).toContain('{ isWorldbook: true }');
    expect(stitcherCss).not.toContain('#69a88a');
  });

  it('strictly preserves existing solid FA icons for 导入 / 多选 / 筛选 in wardrobe.js', async () => {
    const wardrobeJs = await loadText('../bundled/wardrobe.js');
    expect(wardrobeJs).toContain('fa-file-import');
    expect(wardrobeJs).toContain('fa-square-check');
    expect(wardrobeJs).toContain('fa-filter');
  });
});
