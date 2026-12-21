import { expect, it } from 'vitest';

// Scan JSX, embedded HTML and imperative dialog factories. A new portal must
// not silently bypass the paper theme just because it mounts outside the sheet.
it('registers Starport-owned surfaces and typed controls at their creation site', async () => {
  const source = '../../scripts/theme-lab/control-inventory.cjs';
  const { inventory } = await import(/* @vite-ignore */ source);
  const { issues, controls } = inventory() as {
    issues: { file: string; line: number; expected: string }[];
    controls: { format: string; part: string; intent?: string; command?: string; file: string }[];
  };
  expect([...new Set(controls.map(c => c.format))].sort()).toEqual(['dom', 'html', 'jsx']);
  expect(controls.some(c => c.file === 'ui/SheetDock.tsx' && c.part === 'dock')).toBe(true);
  for (const intent of ['create', 'save', 'refresh', 'import', 'export', 'move', 'delete', 'stop']) {
    expect(controls.some(c => c.command === intent && c.intent === intent), intent).toBe(true);
  }
  expect(issues.map(r => r.file + ':' + r.line + ' → ' + r.expected)).toEqual([]);
}, 20000);

it('rejects browser dialogs during packaging, including inside a nested handler', async () => {
  const source = '../../scripts/theme-lab/control-inventory.cjs';
  const { inventory } = await import(/* @vite-ignore */ source);
  const scan = (code: string, file = 'ui/sample.tsx') => inventory(undefined, { [file]: code }).issues;
  for (const code of [
    'confirm("删除？")', 'window.confirm?.("删除？")', "globalThis['prompt']('输入')",
    'document.defaultView?.alert("提醒")', 'self.window.confirm("删除？")',
    'const {confirm: ask} = window', 'const ask = globalThis.confirm', 'const ask = confirm',
    'const w=window; w.confirm()', 'let ask; ask=confirm; ask()', "const {['confirm']: ask} = window",
    "document['defaultView']['confirm']()", "Reflect.get(window,'alert')()", "const w = (globalThis as Window); w.prompt()",
    'const x = <details><button onClick={() => (prompt)("名称")}/></details>',
  ]) expect(scan(code), code).toEqual([expect.objectContaining({ tag: 'browser-dialog', line: 1 })]);
  expect(scan('// 试样\nwindow.alert(1)', 'ui/nativePreview/fixture.mjs')[0].line).toBe(2);
  expect(scan('await host.Popup.show.confirm("确认"); await confirmText("标题", "说明", "确定")')).toEqual([]);
  expect(scan('function run(confirm: () => void) { confirm() }')).toEqual([]);
  expect(scan('function run(window) { window.confirm() }')).toEqual([]);
  expect(scan("import { confirm } from './local'; confirm()")).toEqual([]);
  expect(scan('const prompt = data.prompt; const [confirm, setConfirm] = useState(false)')).toEqual([]);
  expect(scan('const tip = "window.prompt()"; // alert("示例")')).toEqual([]);
});

it('recognizes untagged commands and distinguishes persistent choices from actions', async () => {
  const source = '../../scripts/theme-lab/control-inventory.cjs';
  const { expectedIntent } = await import(/* @vite-ignore */ source);
  expect(expectedIntent({class: 'primary'}, '＋ 新建')).toBe('create');
  expect(expectedIntent({'data-stn-action': 'choice'}, '新增备选')).toBe('create');
  expect(expectedIntent({'data-stn-action': 'tool'}, '保存')).toBe('save');
  expect(expectedIntent({'data-action': 'refresh-host-lists'}, '')).toBe('refresh');
  expect(expectedIntent({'data-action': 'add-draft-wb-item'}, '')).toBe('create');
  expect(expectedIntent({}, '新增附件')).toBe('add');
  expect(expectedIntent({'aria-pressed': 'true'}, '另存为副本')).toBeUndefined();
  expect(expectedIntent({role: 'tab'}, '保存的位置')).toBeUndefined();
  expect(expectedIntent({role: 'checkbox'}, '删除前保存备份')).toBeUndefined();
});

it('detects missing branch and menu intents, without relying on translated labels at runtime', async () => {
  const source = '../../scripts/theme-lab/control-inventory.cjs';
  const { inventory } = await import(/* @vite-ignore */ source);
  const scan = (sample: string) => inventory(undefined, { 'example.tsx': sample }).issues
    .map((i: { expected: string }) => i.expected);
  expect(scan(`const a = <button>{running ? '停止生成' : '关闭'}</button>`)).toEqual(['intent=stop']);
  expect(scan(`const a = <button data-stn-intent={running ? 'stop' : undefined}>{running ? '停止生成' : '关闭'}</button>`)).toEqual([]);
  expect(scan(`const a = {icon:'fa-file-import',text:'导入文件',onClick:open}`)).toEqual(['intent=import']);
  expect(scan(`const a = {intent:'import',icon:'fa-file-import',text:'导入文件',onClick:open}`)).toEqual([]);
  expect(scan(`const a = <button data-stn-action="choice">新增备选</button>`)).toEqual(['intent=create']);
  expect(scan(`const a = <button data-stn-intent="add">新增附件</button>`)).toEqual([]);
  expect(scan(`const a = '<summary>+ 新建</summary>'`)).toEqual(['intent=create']);
});

it('requires a frame decision for new cards in both JSX and bundled HTML', async () => {
  const source = '../../scripts/theme-lab/control-inventory.cjs';
  const { inventory } = await import(/* @vite-ignore */ source);
  const scan = (sample: string) => inventory(undefined, { 'example.tsx': sample }).issues
    .map((i: { expected: string }) => i.expected);
  expect(scan('const a = <section class="stm-future-card"/>')).toEqual(['frame or surface role']);
  expect(scan('const a = \'<article class="other st-pw-next-card"></article>\'')).toEqual(['frame or surface role']);
  expect(scan('const a = <div data-stn-part="card" class="stm-future-card"/>')).toEqual([]);
  expect(scan('const a = <figure data-stn-part="artwork" class="stm-cover-card"/>')).toEqual([]);
  expect(scan('const a = <div data-stn-frame="none" class="stm-future-card"/>')).toEqual([]);
  expect(scan('const a = <div class="stm-future-card-body"/>')).toEqual([]);
  expect(scan('const a = <div data-stn-frame="typo"/>')).toEqual(['valid frame']);
  expect(scan('const a = <dialog data-stn-part={drawer ? "drawer" : "dialog"}/>')).toEqual([]);
  expect(scan('const a = <dialog data-stn-part={drawer ? "drawer" : undefined}/>')).toEqual(['dialog']);
  expect(scan('const a = <dialog data-stn-part={drawer ? "typo" : "dialog"}/>')).toEqual(['dialog']);
  expect(scan("const a = <div data-stn-frame={wide ? 'body' : 'typo'}/>")).toEqual(['valid frame']);
});

it('keeps package-only decoration separate from the shared host',async()=>{
  const source = '../../scripts/theme-lab/control-inventory.cjs';
  const {inventory} = await import(/* @vite-ignore */ source);
  const scan = (file:string, code:string) => inventory(undefined, {[file]:code}).issues;
  expect(scan('ui/a.css','html[data-stn-paper-id=demo] button{color:red}')).toHaveLength(1);
  expect(scan('ui/a.css','[data-stn-part=card]{border-image:var(--stn-ui-card-frame)}')).toEqual([]);
  expect(scan('ui/a.ts',"if(t.id==='fufu')loadSkin()")).toHaveLength(1);
  expect(scan('look/legacyPaper.ts',"const marker='--ff-tint-'")).toEqual([]);
});

it('checks nested tools and inner rows even when a parent card is registered', async () => {
  const source = '../../scripts/theme-lab/control-inventory.cjs';
  const { inventory } = await import(/* @vite-ignore */ source);
  const scan = (content: string) => inventory(undefined, {
    'example.tsx': 'const a = <section data-stn-part="card">' + content + '</section>'
  }).issues.map((r: {expected: string}) => r.expected);
  expect(scan('<button class="sp-rg-action" disabled>多选</button>')).toEqual(['tool, action or row']);
  expect(scan('<div class="stm-bbi-ref-row"/>')).toEqual(['inner row or surface role']);
  expect(scan('<ToolButton class="sp-rg-action">多选</ToolButton>')).toEqual([]);
  expect(scan('<ToolButton class="sp-rg-action">保存</ToolButton>')).toEqual(['intent=save']);
  expect(scan('<div data-stn-part="subsection" class="stm-bbi-ref-row"/>')).toEqual([]);
});

it('checks controls in closed branches, desktop popovers and raw HTML', async () => {
  const source = '../../scripts/theme-lab/control-inventory.cjs';
  const { inventory } = await import(/* @vite-ignore */ source);
  const scan = (code: string) => inventory(undefined, { 'example.tsx': code }).issues
    .map((row: { expected: string }) => row.expected);
  expect(scan('const a=<details data-stn-part="card"><summary>更多</summary><button class="sp-new-chip"/></details>'))
    .toEqual(['control role or immediate choice owner']);
  expect(scan('const a=<div data-stn-part="segments"><button class="sp-new-chip"/></div>')).toEqual([]);
  expect(scan('const a=<div data-stn-part="segments"><div><button class="sp-new-chip"/></div></div>'))
    .toEqual(['control role or immediate choice owner']);
  expect(scan('const a=<div data-stn-part="segments">{xs.map(x=><button class="sp-new-chip"/>)}</div>')).toEqual([]);
  expect(scan('const a=wide && <div class="orb-seg"/>')).toEqual(['inner row or surface role']);
  expect(scan('const a=\'<label class="st-ps-next-num-cell"></label>\'')).toEqual(['inner row or surface role']);
  expect(scan('const a=<button data-stn-native class="stm-ext-chip"/>')).toEqual([]);
  expect(scan('const a=<button class="menu_button st-pw-mini-btn"/>')).toEqual(['embedded command role']);
  expect(scan('const a=<button data-stn-action="tool" class="menu_button st-pw-mini-btn"/>')).toEqual([]);
  expect(scan('const a=<button class="stm-voice-mode" role="radio"/>')).toEqual(['control role or immediate choice owner']);
  expect(scan('const a=<span class="orb-holder-chip"/>')).toEqual(['inner row or surface role']);
  expect(scan('const a=<div data-stn-part="artwork" class="stm-meter-seg"/>')).toEqual([]);
  expect(scan('const a=<SheetDock class="stn-scope-seg" role="tablist"/>')).toEqual([]);
});

it('rejects local surface paint even in closed branches and arbitrary class names', async () => {
  const scanner = '../../scripts/theme-lab/control-inventory.cjs';
  const guard = '../../scripts/theme-lab/paint-guard.cjs';
  const { inventory } = await import(/* @vite-ignore */ scanner);
  const { violations } = await import(/* @vite-ignore */ guard);
  const scan = (name: string, code: string) => inventory(undefined, { [name]: code }).surfaces;
  const css = '.mystery{border-radius:9px;background:#fff;box-shadow:0 0 6px pink}';
  const old = scan('old.css', css);
  expect(old).toHaveLength(3);
  const baseline = {'old.css': old.map((r: {id: string}) => r.id)};
  expect(violations(scan('old.css', '\n'+css),baseline)).toHaveLength(0);
  expect(violations(scan('old.css', css+css),baseline)).toHaveLength(3);
  expect(violations(scan('new.css', css),baseline)).toHaveLength(3);
  expect(violations(scan('old.css', css.replace('9px','12px')),baseline)).toHaveLength(1);
  expect(scan('new.tsx','const a=<details><div style={{borderRadius:8,backgroundColor:"#fff"}}/></details>')).toHaveLength(2);
  expect(scan('new.js', 'const a=\'<button style="box-shadow:0 0 4px red">x</button>\'')).toHaveLength(1);
  expect(scan('new.ts','el.style.borderRadius="20px"; el.style.setProperty("box-shadow","0 1px red")')).toHaveLength(2);
  expect(scan('new.css','.x{background:var(--stn-ui-tool);border:0;box-shadow:none}')).toHaveLength(0);
  expect(scan('new.tsx','const a=<div data-stn-part="artwork" style={{background:"blue"}}/>')).toHaveLength(0);
  expect(scan('new.css','/* stn-visual: 取色盘明度渐变 */ .swatch{background:red}.other{border-radius:6px}')).toHaveLength(1);
});

it('checks overlay roles on nested scrims, HTML strings and dynamically mounted divs', async () => {
  const source = '../../scripts/theme-lab/control-inventory.cjs';
  const { inventory } = await import(/* @vite-ignore */ source);
  const scan = (code: string) => inventory(undefined, { 'sample.tsx': code }).issues
    .map((i: { expected: string }) => i.expected);
  expect(scan('const x=<dialog data-stn-part="dialog"><div class="stm-test-scrim"/></dialog>')).toEqual(['overlay']);
  expect(scan('const s=\'<div class="st-ps-picker-backdrop"></div>\'')).toEqual(['overlay']);
  const mount = "const el=document.createElement('div');el.className='st-pw-modal-backdrop';";
  expect(scan(mount)).toEqual(['overlay']);
  expect(scan(mount + "el.dataset.stnPart='overlay';")).toEqual([]);
  expect(scan('const x=<div data-stn-part="overlay" class="stm-test-scrim"/>')).toEqual([]);
});
