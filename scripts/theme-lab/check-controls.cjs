const {inventory}=require('./control-inventory.cjs');
const {violations}=require('./paint-guard.cjs');
const approved=require('./legacy-paint.json');

// Always scan the actual project root. The optional inventory export directory
// and STN_SCAN_SRC used in comparison experiments cannot disable this check.
const scan=inventory();
const extra=violations(scan.surfaces,approved);
if(scan.issues.length || extra.length){
  console.error('[星港] 公共控件检查未通过，已停止构建。');
  for(const i of scan.issues)
    console.error('  src/'+i.file+':'+i.line+'  '+i.tag+' '+i.cls+(i.tag==='browser-dialog'?' 请改用':' 缺少或不符合公共标记 ')+i.expected);
  for(const i of extra)
    console.error('  src/'+i.file+':'+i.line+'  '+i.selector.slice(0,160)+'  局部绘制 '+i.prop);
  console.error('请复用公共组件，按用途声明 data-stn-part、data-stn-action 或 data-stn-intent。');
  console.error('将局部外观移交主题变量。独立插画和图表的处理见 THEME.md 的“构建检查”。');
  process.exitCode=1;
}else console.log('[星港] 公共控件检查通过，已扫描 '+scan.files.length+' 个文件。');
