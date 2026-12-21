/** Source inventory, separate from the browser's computed-style checks.
 * No page text, input values or URLs are exported. Attribute/class names
 * identify a rendering site, not the number of instances shown to a user. */
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const {browserDialogGuard} = require('./browser-dialog-guard.cjs');
const {collector} = require('./paint-guard.cjs');
const postcss = require('postcss');
const root = path.resolve(__dirname, '../..');
const registrations = {
  dialog: ['dialog','panel','overlay','drawer','viewer'],
  overlay: ['overlay'],
  alertdialog: ['dialog','panel','overlay'],
  menu: ['menu'], listbox: ['options','menu'], toolbar: ['tools','action-dock','float-tools'],
  tablist: ['segments','dock','hub-tabs','tab-header'], switch: ['switch','switch-track'],
  search: ['search'], field: ['field'], filter: ['filter'], checkbox: ['check'], radio: ['radio'],
  range: ['range','hue'],
};
const pageComponents = new Set(['StatusShortcut','ToolButton','Toggle','CheckRow','CheckMark','Tag','NavRow','SegmentChoices','SearchField',
  'ApiSearch','ImeSearchInput','RspImeInput','RspExpandableSearch','SheetDock','Menu','MenuOpt','Popup','TitleBar',
  'Section','StudioFold','StudioActionFold','AppearanceFold','FoldSection','SuggestedInput','ApiDialog',
  'ApiChoiceField','RspModal','RspBatchCheck','IllustMobileSheet','GroupRail','IconPicker','MemoryWindow']);
const sourceExt = /\.(?:[cm]?[jt]sx?|css)$/;
// New cards must declare the surface they own, including a deliberate opt-out
// for artwork. Never guess a frame from a class name in the live UI.
const frameRoles = new Set(['card','focus','section','head','body','none','viewport']);
const overlayClass = /(?:^|\s)(?:stn|stm|st-ps|st-pw|sp|mem|bb)-(?:[\w-]+-)?(?:backdrop|scrim|modal-root|card-local-overlay|asheet-wrap)(?:$|\s)/;
const cardClass = /(?:^|[^a-zA-Z0-9_-])(?:stn|stm|st-ps|st-pw|sp|mem|bb)-[\w-]+-card(?![\w-])/;
// A component may supply the skin for its immediate choices. An outer
// card, toolbar or overlay does not do this for an arbitrary grandchild.
const innerName = /(?:^|[^\w-])(?:stn|stm|st-ps|st-pw|orb|sp|mem|bb|ms)-(?:[\w-]+-)?(?:seg|segments|stepper|inset|drawer-panel|batch-top|ref-row|ov-row|num-cell|person|fact-grid|newcat-bar|roster-ctrl-bar|pick-cat|top-mode-pick|holder-chip)(?![\w-])/;
const innerButton = /-(?:chk|chip|tool-btn|overflow-item|fold-trigger|move-mini|sec-pick|options?-row|ct-option|picker-option|voice-mode)$/;
const rowTag = /^(?:button|input|textarea|select|summary|details|dialog|fieldset)$/;
// Audit literal captions only in this source scanner. Runtime paint never depends on text.
// A conditional button or menu item must carry the intent supplied by its owner.
const intentPatterns = [
 ['create', /^(新建|新条目|新增|创建)/], ['save', /^(保存|另存|存回预设|存入酒馆|存当前)/],
 ['import', /^(导入|扫描导入)/], ['export', /^导出/], ['refresh', /^刷新/],
 ['move', /^(上移|下移)(分组)?$/], ['delete', /^(删除|确认删除)/],
 ['stop', /^(停止|停止生成|停止并清空|停止生图|停止分析)$/],
];
function expectedIntent(attrs, caption) {
 const id=attrs['data-action'];
 if (id==='refresh-host-lists') return 'refresh';
 if (id==='import-host-resource') return 'import';
 if (id?.startsWith('add-draft-')) return 'create';
 if (attrs['data-save-mode'] && attrs['data-save-mode']!=='dynamic')return 'save';
 if (attrs.role==='tab'||attrs.role==='checkbox'||attrs.role==='radio')return;
 if (attrs['aria-pressed']!=null && caption.trim()==='另存为副本')return;
 const label=caption.replace(/^[＋+↑\s]+/,'').trim();
 if (/^新增(?:附件|图片|绑定|关联|成员|链接)/.test(label))return 'add';
 if (/^(粘贴导入|勾选导入)$/.test(label))return 'import';
 if (label==='勾选导出')return 'export';
 if (label.length>28 || /[{}]/.test(label) || /^(删除前|删除模式|导入后)/.test(label))return;
 return intentPatterns.find(([,pat])=>pat.test(label))?.[0];
}
// Inspect the display branches, never callbacks or user-provided values.
function alternatives(expr) {
 if(!expr)return [];
 if(ts.isConditionalExpression(expr))return [...alternatives(expr.whenTrue),...alternatives(expr.whenFalse)];
 if(ts.isParenthesizedExpression(expr)||ts.isAsExpression(expr))return alternatives(expr.expression);
 if(ts.isStringLiteralLike(expr))return [expr.text];
 if(ts.isTemplateExpression(expr))return [expr.head.text];
 return [];
}
function inventory(base=path.join(root,'src'), samples=null) {
 const files=[], controls=[], issues=[], paint=[], mounts=[], surfaces=[];
 const paths=samples ? Object.keys(samples) : fs.readdirSync(base,{recursive:true});
 for(const local of paths.sort()){
   const file = local.split(path.sep).join('/');
   if(!sourceExt.test(file)||/\.(?:spec|test)\./.test(file))continue;
   const code=samples ? samples[local] : fs.readFileSync(path.join(base,local),'utf8');
   files.push(file);
   const guard=collector(file,surfaces);
   // Keep package-specific art and selectors out of the public host. Only
   // the importer knows pre-v2 keys, so saved documents remain exportable.
   if(file!=='look/legacyPaper.ts' && !file.includes('/nativePreview/')){
     const skin=/(?:\bFufuCloud\w+|data-(?:stm-fufu|fufu-|stn-fufu-)|--(?:fv-|ff-paper-|ff-tint-|stn-fufu-)|\[\s*data-stn-paper-id\s*=|(?:\b(?:stnPaperId|paperProfile\.(?:value|peek\(\))\.id)|\b(?:t|theme)\.id)\s*={2,3}\s*['"]fufu['"]|芙芙的手[账帐])/i.exec(code);
     if(skin)issues.push({file,line:code.slice(0,skin.index).split('\n').length,tag:'theme',cls:'',expected:'theme stylesheet or legacy importer'});
   }
   if(file.endsWith('.css')){
     const sheet=postcss.parse(code,{from:file});
     guard.css(sheet);
     sheet.walkDecls(d=>{
       if(!/^(?:border(-[^:]+)?-radius|box-shadow|text-shadow|filter|backdrop-filter)$/.test(d.prop))return;
       if(/^(?:none|unset|initial|inherit|0(?:px|%|em)?)$/i.test(d.value))return;
       if(d.prop.endsWith('filter')&&!/drop-shadow|brightness|blur/.test(d.value))return;
       const sel=d.parent.selector||d.parent.name||'';
       const kind=d.prop.endsWith('radius')?'radius':d.prop;
       paint.push({file,line:d.source.start.line,kind,selector:sel.slice(0,180),variable:d.value.includes('var(')});
     });
     continue;
   }
   // Fixture markup belongs to the inspected theme. Code in a fixture module
   // still runs in the host and must never open a browser dialog.
   const fixture=file.endsWith('/ThemePreviewScenes.ts')||file.includes('/nativePreview/');
   const ast=ts.createSourceFile(file,code,ts.ScriptTarget.Latest,true);
   const browserDialogName=browserDialogGuard(ast);
   const lineOf=pos=>ast.getLineAndCharacterOfPosition(pos).line+1;
   function record(pos,tag,attrs,format,caption="",parentPart=""){
     const role=attrs.role||'', type=attrs.type||'', part=attrs['data-stn-part']||'';
     const action=tag==='ToolButton'?'tool':attrs['data-stn-action']||'';
     const cls=(attrs.class||'').match(/[a-z][\w-]*-[\w-]+/i)?.[0]||'';
     let expected;
     if(tag==='SheetDock')expected=undefined; // SheetDock emits the dock marker on its element.
     else if(tag==='div'&&overlayClass.test(attrs.class||''))expected='overlay';
     else if(tag==='dialog')expected='dialog';
     else if(Object.hasOwn(registrations,role)&&role!=='radio')expected=role;
     else if(tag==='input'&&['search','checkbox','radio','range'].includes(type))expected=type;
     else if(tag==='input'&&(/^(搜索|查找人物|定位 B 条目|筛选已有)/.test(attrs.placeholder||'')||
       /st-pw-(?:sidebar-search|themed-search|picker-search|gp-search-input)|st-ps-find-in/.test(cls)))expected='search';
     else if(tag==='select'&&/^conv-to-|^wb-conflict-strategy$/.test(attrs['data-change']||''))expected='field';
     else if(tag==='select'&&(/filter|sort/i.test([cls,attrs['data-change']].join(' '))||
             /^(排序|来源与标签|分组)$/.test(attrs['aria-label']||'')))expected='filter';
     else if(tag==='button'&&/^(stm-(?:rsp-grp|theme-sort)-trigger|stn-ct-(?:sort|folder)-trigger)$/.test(cls))expected='filter';
     const intent=attrs['data-stn-intent']||'';
     const command=tag==='button'||tag==='ToolButton'||tag==='summary' ? expectedIntent(attrs,caption) : undefined;
     const frame=attrs['data-stn-frame']||'';
     const row={file,line:lineOf(pos),tag,cls,role,part,action,intent,frame,format,type:type.length<21?type:'dynamic'};
     // Checking the card alone misses local buttons and tinted inner rows.
     if (!('data-stn-native' in attrs) && !part && !frame && !action && !intent) {
       if (tag==='button' && /-action$/.test(cls)) issues.push({...row,expected:'tool, action or row'});
       if(tag==='button' && /(?:^|\s)menu_button\s+st-pw-/.test(attrs.class||''))
         issues.push({...row,expected:'embedded command role'});
       if (tag==='button' && innerButton.test(cls) && !('data-module' in attrs) &&
           !['segments','options','visual-choices'].includes(parentPart))
         issues.push({...row,expected:'control role or immediate choice owner'});
       if (tag!=='SheetDock' && innerName.test(attrs.class||''))
         issues.push({...row,expected:'inner row or surface role'});
     }
     if (frame && frame!=='dynamic' && !frameRoles.has(frame)) issues.push({...row,expected:'valid frame'});
     if (!frame && role!=='alert' && !('data-stn-native' in attrs) && cardClass.test(attrs.class||'') &&
         !['card','dialog','menu','group','subsection','artwork','viewer'].includes(part)) {
       issues.push({...row,expected:'frame or surface role'});
     }
     if(command){
       row.command=command;
       if ((intent!==command && intent!=='dynamic' && !(action===command&&!intent)) ||
           (['create','save','delete','stop'].includes(command) && action==='choice'))
         issues.push({...row,expected:'intent='+command});
     }
     if(expected)row.expected=expected;
     if(expected&&!registrations[expected].includes(part))issues.push(row);
     if(expected||part||frame||action||role||rowTag.test(tag)||pageComponents.has(tag))controls.push(row);
   }
   function visit(n){
     const browser=browserDialogName(n);
     if(browser)issues.push({file,line:lineOf(n.getStart()),tag:'browser-dialog',cls:browser,expected:'酒馆公共弹窗 confirmText / chooseText / askText'});
     if(fixture){ts.forEachChild(n,visit);return}
     if(ts.isBinaryExpression(n)||ts.isCallExpression(n))guard.dom(n,ast);
     if(ts.isJsxSelfClosingElement(n)||ts.isJsxOpeningElement(n)){
       const tag=n.tagName.getText(ast),a={};
       for(const k of n.attributes.properties)if(ts.isJsxAttribute(k)){
         const v=k.initializer;
         if(k.name.getText(ast)==='data-stn-frame'&&v&&ts.isJsxExpression(v)){
           for (const frame of alternatives(v.expression)) if(!frameRoles.has(frame))
             issues.push({file,line:lineOf(k.getStart()),tag,cls:'branch',expected:'valid frame'});
         }
         a[k.name.getText(ast)]=v?.text??(['class','className'].includes(k.name.getText(ast))?v?.getText(ast):v?'dynamic':'');
         if(tag==='dialog' && k.name.getText(ast)==='data-stn-part' && v && ts.isJsxExpression(v) &&
            v.expression && ts.isConditionalExpression(v.expression)){
           const choices=[v.expression.whenTrue,v.expression.whenFalse];
           if(choices.every(branch=>ts.isStringLiteral(branch)&&registrations.dialog.includes(branch.text)))
             a['data-stn-part']=choices[0].text;
         }
       }
       if(/^[a-z]/.test(tag) && !a.class && a.className)a.class=a.className;
       guard.jsx(n,a,ast);
       const caption=['button','ToolButton','summary'].includes(tag)&&ts.isJsxOpeningElement(n)
         ? n.parent.children.filter(ts.isJsxText).map(c=>c.text.trim()).join(''):'';
       if((tag==='button'||tag==='ToolButton') && ts.isJsxOpeningElement(n)){
         const marks=n.attributes.properties.find(k=>ts.isJsxAttribute(k)&&k.name.getText(ast)==='data-stn-intent');
         const literals=alternatives(marks?.initializer?.expression||marks?.initializer);
         const labels=n.parent.children.filter(ts.isJsxExpression).flatMap(c=>alternatives(c.expression));
         for(const label of labels){
           const expected=expectedIntent(a,label);
           if(expected&&!literals.includes(expected))issues.push({file,line:lineOf(n.getStart()),tag,cls:'branch',expected:'intent='+expected});
         }
       }
       if(/^[a-z]/.test(tag)||pageComponents.has(tag)){
         let parentPart='';
         if(tag==='button'){
           let parent=ts.isJsxOpeningElement(n)?n.parent.parent:n.parent;
           // map(...) and ternaries are expressions, not extra DOM levels.
           while(parent&&!ts.isJsxElement(parent)&&!ts.isSourceFile(parent))parent=parent.parent;
           if(parent&&ts.isJsxElement(parent)){
             const part=parent.openingElement.attributes.properties.find(k=>ts.isJsxAttribute(k)&&k.name.getText(ast)==='data-stn-part');
             parentPart=part?.initializer?.text||'';
           }
         }
         record(n.getStart(),tag,a,'jsx',caption,parentPart);
       }
     }
     // Check dynamically mounted backdrops as well as JSX and HTML strings.
     if(ts.isBinaryExpression(n)&&n.operatorToken.kind===ts.SyntaxKind.EqualsToken&&
        ts.isPropertyAccessExpression(n.left)&&n.left.name.text==='className'&&
        ts.isStringLiteralLike(n.right)&&overlayClass.test(n.right.text)){
       const variable=n.left.expression.getText(ast);
       const neighbors=n.parent.parent.statements ?? [];
       const at=neighbors.indexOf(n.parent);
       const nearby=neighbors.slice(Math.max(0,at-3),at+4).map(s=>s.getText(ast)).join('\n');
       const marked=nearby.split(variable+'.').slice(1).some(t=>/^(?:dataset\.stnPart\s*=\s*|setAttribute\(['"]data-stn-part['"],\s*)['"]overlay['"]/.test(t));
       record(n.getStart(),'div',{class:n.right.text,'data-stn-part':marked?'overlay':''},'dom');
     }
     if(ts.isObjectLiteralExpression(n)){
       const values={};
       for(const prop of n.properties)if(ts.isPropertyAssignment(prop)||ts.isShorthandPropertyAssignment(prop)){
         values[prop.name.getText(ast)]=alternatives(prop.initializer);
       }
       if(('icon' in values || 'key' in values) && ('onClick' in values || 'run' in values)){
         for(const expected of new Set((values.text||values.label||[]).map(t=>expectedIntent({},t)))){
           if(!expected)continue;
           const intent=values.intent?.[0]||'';
           const row={file,line:lineOf(n.getStart()),tag:'menu-item',cls:'',role:'menuitem',part:'menu-item',action:'',intent,format:'jsx',type:'',command:expected};
           controls.push(row);
           if(intent!==expected)issues.push({...row,expected:'intent='+expected});
         }
       }
     }
     if(ts.isCallExpression(n)&&ts.isPropertyAccessExpression(n.expression)&&n.expression.name.text==='createElement'&&
        n.arguments[0]?.text==='dialog'&&ts.isVariableDeclaration(n.parent)){
       const name=n.parent.name.getText(ast);
       const part=code.slice(n.end,n.end+220).match(new RegExp(name+"(?:\\.setAttribute\\(['\"]data-stn-part['\"],\\s*|\\.dataset\\.stnPart\\s*=\\s*)['\"]([a-z-]+)['\"]"))?.[1];
       record(n.getStart(),'dialog',{'data-stn-part':part},'dom');
     }
     if(ts.isCallExpression(n)){
       const call=n.expression.getText(ast);
       if(['document.body.append','document.body.appendChild','createPortal'].includes(call)){
         const what=n.arguments[0]?.getText(ast)||'';
         mounts.push({file,line:lineOf(n.getStart()),call,kind:/^(?:a|ta|link|fileInput|probe|ghost|guide|pickerFile)$/.test(what)?'helper':'review'});
       }
     }
     if(ts.isTemplateExpression(n)||ts.isNoSubstitutionTemplateLiteral(n)||ts.isStringLiteral(n)&&!ts.isJsxAttribute(n.parent)){
       // Ignore expression bodies (nested templates are visited separately).
       let text=n.getText(ast);
       if(text.includes('<')&&ts.isTemplateExpression(n)){
         for(const s of [...n.templateSpans].reverse()){
           const i=s.expression.getStart()-n.getStart(), j=s.expression.end-n.getStart();
           text=text.slice(0,i)+text.slice(i,j).replace(/[^\r\n]/g,' ')+text.slice(j);
         }
       }
       if(text.includes('<'))for(const m of text.matchAll(/<(dialog|input|button|textarea|select|section|article|fieldset|figure|main|div|summary|details|label|span|footer|nav|form|aside|header|i)\b([^<>]*)>/g)){
         const attrs={};
         for(const kv of m[2].matchAll(/\s([\w-]+)=["']([^"']*)["']/g))attrs[kv[1]]=kv[2].includes('$'+'{')&&kv[1]!=='class'?'dynamic':kv[2];
         if(/\sstyle=/.test(m[2])){
           const style=/\sstyle=(["'])(.*?)\1/s.exec(m[2]);
           if(style)guard.inline(lineOf(n.getStart()+m.index),m[1],attrs,style[2]);
         }
         const tail=['button','summary'].includes(m[1])?text.slice(m.index+m[0].length):'';
         const end=tail.indexOf('</'+m[1]+'>');
         const caption=end>=0 ? tail.slice(0,end).replace(/<[^>]+>/g,'').trim() : '';
         record(n.getStart()+m.index,m[1],attrs,'html',caption);
       }
     }
     ts.forEachChild(n,visit);
   }
   visit(ast);
 }
 return {files,controls,paint,mounts,issues,surfaces};
}
module.exports={inventory,expectedIntent};
if(require.main===module){
 const r=inventory(process.env.STN_SCAN_SRC);
 console.log('files',r.files.length,'CSS',r.files.filter(f=>f.endsWith('.css')).length,'paint candidates',r.paint.length,
   'control sites',r.controls.length,'framed or classified',r.controls.filter(s=>s.frame||['card','group','dialog','menu','artwork','subsection'].includes(s.part)).length,'checked',r.controls.filter(s=>s.expected).length,'commands',r.controls.filter(s=>s.command).length,'intents',r.controls.filter(s=>s.intent).length,'missing',r.issues.length);
 for(const i of r.issues)console.log(i.file+':'+i.line,i.tag,i.cls,i.expected,'→',i.expected.startsWith('intent=')?(i.intent||'missing'):(i.part||'missing'));
 if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(r));
 if(r.issues.length)process.exitCode=1;
}
