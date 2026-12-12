import { describe, expect, it } from 'vitest';

const loadText = async (relFromTestDir: string): Promise<string> => {
  const mod = 'node:fs';
  const fs = (await import(/* @vite-ignore */ mod)) as { readFileSync: (p: URL, enc: string) => string };
  return fs.readFileSync(new URL(relFromTestDir, import.meta.url), 'utf8');
};

describe('preset & worldbook desktop split-pane + mobile ergonomics contracts', () => {
  it('uses real Order buttons in both stitch panes, not a static label or the edit action', async () => {
    const js = await loadText('../bundled/stitcher.js');
    expect(js).toContain("renderWbOrderToggle('source',");
    expect(js).toContain("renderWbOrderToggle('target',");
    expect(js).toMatch(/<button[^>]+data-action="preview-wb-order"/);
    expect(js).toContain("if (action === 'preview-wb-order')");
  });

  it('keeps mobile drag handles >= 32px with touch-action: none and removes 16px narrow handle', async () => {
    const stitcherCss = await loadText('../bundled/stitcher.css');
    expect(stitcherCss).not.toMatch(/\.st-ps-manage-row\s+\.st-ps-drag-handle\s*\{\s*width:\s*16px;/);
    expect(stitcherCss).toContain('min-width: 32px;');
    expect(stitcherCss).toContain('height: 32px;');
    expect(stitcherCss).toContain('touch-action: none;');
  });

  it('styles B-column find highlights and anchor line exclusively with theme accent tokens (no hardcoded yellow/hex)', async () => {
    const stitcherCss = await loadText('../bundled/stitcher.css');
    const findHitBlock = stitcherCss.match(/\.st-ps-find-hit\s*\{[^}]+\}/)?.[0] ?? '';
    const findCurrentBlock = stitcherCss.match(/\.st-ps-find-current\s*\{[^}]+\}/)?.[0] ?? '';
    const anchorLineBlock = stitcherCss.match(/\.st-ps-anchor-line[^{]*\{[^}]+\}/)?.[0] ?? '';

    for (const block of [findHitBlock, findCurrentBlock, anchorLineBlock]) {
      expect(block).toContain('var(--stnd-accent');
      expect(block).toContain('color-mix(in srgb,');
      expect(block).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(block.toLowerCase()).not.toContain('yellow');
    }
  });

  it('guards desktop >=900px split-pane grids against narrow-desktop horizontal overflow', async () => {
    const stitcherCss = await loadText('../bundled/stitcher.css');
    const styleCss = await loadText('../style.css');
    expect(stitcherCss).toContain('@media (min-width: 900px)');
    expect(stitcherCss).toContain('clamp(280px, 36%, 380px)');
    expect(stitcherCss).toContain('grid-template-columns: repeat(auto-fit, minmax(120px, 1fr))');
    expect(stitcherCss).toContain('overflow-x: hidden;');
    expect(styleCss).toContain('.stm-lib-split');
    expect(styleCss).toContain('@container stm-wb-slot (max-width: 600px)');
    // Desktop embedded stitcher must enforce 2-column grid and hide mobile pick footer
    expect(styleCss).toContain('grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) !important;');
    expect(styleCss).toMatch(/\.st-ps-flat-stitch-window\s+\.st-ps-pick-footer\s*\{\s*display:\s*none\s*!important;/);
  });

  it('wires IME composition guards, in-place B-column find, anchor buttons, and unlocked drag handles in stitcher.js', async () => {
    const stitcherJs = await loadText('../bundled/stitcher.js');
    expect(stitcherJs).toContain("modal.addEventListener('compositionstart'");
    expect(stitcherJs).toContain("modal.addEventListener('compositionend'");
    expect(stitcherJs).toContain('function syncTargetFindInDom(');
    expect(stitcherJs).toContain('data-input="preset-target-find"');
    expect(stitcherJs).toContain('data-input="wb-target-find"');
    expect(stitcherJs).toContain('data-action="select-preset-anchor-row" data-anchor-pos="after"');
    expect(stitcherJs).toContain('data-action="select-wb-anchor-row" data-anchor-pos="after"');
    expect(stitcherJs).toContain('class="st-ps-group-drag-grip"');
    // Desktop mouse drag in manage view is no longer locked behind state.manageOrganize
    expect(stitcherJs).not.toContain("(!row.closest('.st-ps-flat-manage') || state.manageOrganize[state.manageDomain])");
    // All active pointer drags prevent native touchmove scroll hijack
    expect(stitcherJs).toContain('if (state.pointerDrag && ev.cancelable) ev.preventDefault();');
    // Preset Target B header has a single-button 分组收起/分组展开 toggle right next to 备份
    expect(stitcherJs).toContain("${anyTargetGroupExpanded ? '分组收起' : '分组展开'}");
    // PC desktop cross-column drag from Source A (preset item, preset group, worldbook entry) into Target B
    expect(stitcherJs).toContain('const startSourceStitchDrag =');
    expect(stitcherJs).toContain('const commitSourceStitchDrop =');
    expect(stitcherJs).toContain('data-source-drag-kind="preset"');
    expect(stitcherJs).toContain('data-source-drag-kind="preset-group"');
    expect(stitcherJs).toContain('data-source-drag-kind="wb"');
    expect(stitcherJs).toContain("modal.addEventListener('dragstart'");
  });

  it('uses width-only matchMedia (>=900px) split-pane in GlobalToolbox library tabs without keyboard resize jank', async () => {
    const globalToolboxTsx = await loadText('../ui/pages/GlobalToolbox.tsx');
    expect(globalToolboxTsx).toContain("matchMedia('(min-width: 900px)')");
    expect(globalToolboxTsx).toContain('class="stm-lib-split"');
    expect(globalToolboxTsx).toContain('class="stm-lib-left"');
    expect(globalToolboxTsx).toContain('class="stm-lib-right"');
  });

  it('keeps embedded manage view flush-top and full-height on mobile without backdrop vertical centering', async () => {
    const styleCss = await loadText('../style.css');
    const backdropBlocks = Array.from(
      styleCss.matchAll(/#stm_ps_workbench_modal\.stm-embedded-stitcher\s*>\s*\.st-ps-backdrop\s*\{[^}]+\}/g),
      (m) => m[0],
    ).join('\n');
    expect(backdropBlocks).toContain('justify-content: flex-start !important;');
    expect(backdropBlocks).toContain('align-items: stretch !important;');
    // Must wrap :not(:has(.st-ps-flat-manage.is-desktop-split)) in :where() so it does not outrank
    // .stm-resource-workbench-page's flex: 1 0 auto !important rule that stretches short/empty lists to the bottom.
    expect(styleCss).toContain('.st-ps-window:has(> .st-ps-manage-wrap):where(:not(:has(.st-ps-flat-manage.is-desktop-split)))');
    expect(styleCss).toContain('height: var(--stn-full-vh, 100dvh) !important;');
  });

  it('pages the complete preset library and updates only the results during IME commits', async () => {
    const js = await loadText('../bundled/stitcher.js');
    const picker = js.slice(js.indexOf('function getResourcePickerPage'), js.indexOf('let switchingManagedPreset'));
    expect(picker).toContain('listToShow.slice(start, start + SEARCH_BATCH)');
    expect(picker).toContain('data-action="more-picker-items"');
    expect(picker).not.toContain('renderWorkbenchModal()');
    const input = js.slice(js.indexOf('const applySearchInputRender'), js.indexOf("modal.addEventListener('compositionend'"));
    const localUpdates = input.split('renderWorkbenchModal()')[0];
    expect(localUpdates).toContain('lastSearchValue.get(target) === target.value');
    expect(localUpdates).toContain('updateResourcePickerList(modal)');
    expect(localUpdates).toContain('renderStandaloneManagePaneHtml({ searchOnly: true })');
    expect(localUpdates).not.toContain('.focus(');
    expect(js).toContain('isSearching && !organize');
    expect(js).toContain('data-action="more-preset-matches"');
  });

  it('does not auto-focus picker search inputs on open/tab-switch and exempts picker search from mobile sheet shrink', async () => {
    const stitcherJs = await loadText('../bundled/stitcher.js');
    const guardTs = await loadText('./mobileViewportGuard.ts');
    expect(stitcherJs).not.toMatch(/querySelector\('\[data-input="resource-picker-search"\]'\)\s*;\s*searchInput\?\.focus\(\)/);
    expect(stitcherJs).not.toMatch(/querySelector\('\[data-input="insert-pos-picker-search"\]'\)\s*;\s*searchInput\?\.focus\(\)/);
    expect(guardTs).toContain('.st-ps-picker-search');
  });

  it('keeps the active search input mounted in both workbench modes', async () => {
    const js = await loadText('../bundled/stitcher.js');
    const update = js.slice(js.indexOf('const applySearchInputRender'), js.indexOf("modal.addEventListener('compositionend'"));
    expect(update).not.toContain('renderWorkbenchModal()');
    expect(update).toContain("if (inputKey === 'manage-search')");
    expect(update).toContain('renderInsertPositionPickerPopoverHtml(true)');
    expect(js).toContain('data-action="more-wb-matches"');
    expect(js).toContain('visibleItems.slice(appendFrom, shouldCapWbRows ? end : undefined)');
  });

  it('loads the chosen book before switching and renders once after saving', async () => {
    const js = await loadText('../bundled/stitcher.js');
    const pick = js.slice(js.indexOf("const book = raw.slice('wb_target::'"), js.indexOf('function getStagedPresetSourceGroups'));
    expect(pick).toContain('await readHostWorldbook(book)');
    expect(pick.indexOf('if (stale()) return')).toBeLessThan(pick.indexOf('state.wbTargetName = book'));
    expect(pick).toContain("if (state.workspaceView !== 'manage') await ensureActiveResourcesHydrated");
    const save = js.slice(js.indexOf('async function commitWbDraftSave'), js.indexOf('async function handleUnstitchPresetBatch'));
    expect(save.match(/renderWorkbenchModal\(\)/g)).toHaveLength(1);
    expect(save).toContain('reconcileWbDraftWithLiveHost()');
    expect(save).toContain('if (revision !== JSON.stringify(');
  });
});
