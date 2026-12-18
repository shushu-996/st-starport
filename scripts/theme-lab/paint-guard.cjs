// New local surface paint must use shared controls. Existing fallback CSS
// remains usable for non-paper layouts. Match declarations, never line numbers.
const crypto = require('node:crypto');
const ts = require('typescript');
const postcss = require('postcss');

function property(prop, value) {
  const name=prop.replace(/[A-Z]/g,c=>'-'+c.toLowerCase());
  const v=value.trim().replace(/\s*!important\s*$/i,'');
  if (/^(?:none|unset|initial|inherit|revert|transparent|0(?:px|%|em|rem)?(?:\s+0(?:px|%|em|rem)?)*)$/i.test(v))return;
  if (/^var\(--(?:stn-ui-|page-ui-)[\w-]+\)$/.test(v))return;
  if (/^(?:border(?:-[a-z-]+)?-radius|box-shadow|border|background(?:-color|-image)?)$/.test(name))return name;
  if (name==='filter'&&/drop-shadow\(/.test(v))return name;
}

function collector(file, output) {
  const add=(line,selector,prop,value)=>{
    if(!prop)return;
    const signature=[selector,prop,value.trim()].map(s=>s.replace(/\r\n?/g,'\n'));
    const id=crypto.createHash('sha256').update(JSON.stringify(signature)).digest('hex').slice(0,20);
    output.push({file,line,selector,prop,id});
  };
  function css(root) {
    // These files implement the contract itself. Scoping by exact file keeps
    // future page styles, even in the same directory, subject to the check.
    if(/^look\/paper(?:Controls|Dock|Frames|Host|Layout|Roles|States|Template|Typography|Writer)\.css$/.test(file))return;
    root.walkDecls(d=>{
      const prop=property(d.prop,d.value);
      if(!prop||d.parent.type!=='rule')return;
      const chain=[];
      for(let r=d.parent;r&&r.type!=='root';r=r.parent)chain.unshift(r.selector||('@'+r.name+' '+r.params));
      const selector=chain.join(' ');
      if(/\[data-stn-part=["']?(?:artwork|viewer)["']?\]$/.test(selector))return;
      const prev=d.parent.prev();
      if(prev?.type==='comment'&&/^stn-visual:\s*\S.{3,}/u.test(prev.text.trim()))return;
      add(d.source.start.line,selector,prop,d.value+(d.important?' !important':''));
    });
  }
  function inline(line,tag,attrs,text) {
    if('data-stn-native' in attrs||['artwork','viewer'].includes(attrs['data-stn-part']))return;
    const selector=tag+' '+(attrs.class||attrs.className||attrs.id||'');
    try {
      const rule=postcss.parse('x{'+text+'}').first;
      rule.walkDecls(d=>add(line,selector,property(d.prop,d.value),d.value));
    } catch {
      // HTML templates may contain unresolved interpolations.
      for(const m of text.matchAll(/(?:^|;)\s*([\w-]+)\s*:\s*([^;]+)/g))
        add(line,selector,property(m[1],m[2]),m[2]);
    }
  }
  function jsx(n,attrs,ast) {
    const tag=n.tagName.getText(ast);
    if('data-stn-native' in attrs||['artwork','viewer'].includes(attrs['data-stn-part']))return;
    const style=n.attributes.properties.find(k=>ts.isJsxAttribute(k)&&k.name.getText(ast)==='style')?.initializer;
    if(!style)return;
    const line=pos=>ast.getLineAndCharacterOfPosition(pos).line+1;
    const selector=tag+' '+(attrs.class||attrs.className||attrs.id||'');
    function walk(node){
      if(!node)return;
      if(ts.isStringLiteralLike(node))inline(line(node.getStart()),tag,attrs,node.text);
      else if(ts.isTemplateExpression(node))inline(line(node.getStart()),tag,attrs,node.getText(ast).slice(1,-1));
      else if(ts.isObjectLiteralExpression(node)){
        for(const k of node.properties){
          if(ts.isSpreadAssignment(k)){walk(k.expression);continue}
          if(!ts.isPropertyAssignment(k)&&!ts.isShorthandPropertyAssignment(k))continue;
          const p=k.name.text||k.name.getText(ast);
          const v=k.initializer?.text??k.initializer?.getText(ast)??p;
          add(line(k.getStart()),selector,property(p,v),v);
        }
      }else if(ts.isConditionalExpression(node)){walk(node.whenTrue);walk(node.whenFalse)}
      else if(ts.isParenthesizedExpression(node)||ts.isAsExpression(node))walk(node.expression);
      else if(ts.isBinaryExpression(node))walk(node.right);
    }
    walk(ts.isJsxExpression(style)?style.expression:style);
  }
  function dom(node,ast){
    let target,prop,value;
    if(ts.isBinaryExpression(node)&&node.operatorToken.kind===ts.SyntaxKind.EqualsToken&&
       ts.isPropertyAccessExpression(node.left)&&ts.isPropertyAccessExpression(node.left.expression)&&
       node.left.expression.name.text==='style'){
      target=node.left.expression.expression;
      prop=node.left.name.text;
      value=node.right;
    }else if(ts.isCallExpression(node)&&ts.isPropertyAccessExpression(node.expression)){
      const call=node.expression;
      if(call.name.text==='setProperty'&&ts.isPropertyAccessExpression(call.expression)&&call.expression.name.text==='style'){
        target=call.expression.expression;
        prop=node.arguments[0]?.text;
        value=node.arguments[1];
      }else if(call.name.text==='setAttribute'&&node.arguments[0]?.text==='style'){
        target=call.expression;
        prop='cssText';
        value=node.arguments[1];
      }
    }
    if(!target||!prop||!value)return;
    const line=ast.getLineAndCharacterOfPosition(node.getStart()).line+1;
    const selector=target.getText(ast);
    const v=value.text??value.getText(ast);
    if(prop==='cssText')inline(line,selector,{},v);
    else if(v)add(line,selector,property(prop,v),v);
  }
  return {css,inline,jsx,dom};
}

function violations(rows, approved) {
  const left=new Map();
  return rows.filter(r=>{
    if(!left.has(r.file)) {
      const counts=new Map();
      for(const k of approved[r.file]||[])counts.set(k,(counts.get(k)||0)+1);
      left.set(r.file,counts);
    }
    const counts=left.get(r.file);
    if(!counts.get(r.id))return true;
    counts.set(r.id,counts.get(r.id)-1);
    return false;
  });
}
module.exports={collector,violations};
