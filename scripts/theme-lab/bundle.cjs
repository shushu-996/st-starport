// Inject the actual application components into a disposable offline browser.
const esbuild = require('esbuild');
const fs = require('node:fs');
const path = require('node:path');
// Match Vite's raw imports both in the UI and inside the MVU preview workers.
const raw = {name:'raw',setup(b){
  b.onLoad({filter:/\.(?:txt|css|js)$/},a=>a.suffix==='?raw'?{contents:fs.readFileSync(a.path,'utf8'),loader:'text'}:undefined);
  b.onLoad({filter:/\.wasm$/},a=>a.suffix==='?url'?{contents:'',loader:'text'}:undefined);
}};
esbuild.build({
  entryPoints: [path.join(__dirname,'scenes.jsx')], bundle:true, write:false,
  jsx:'automatic', jsxImportSource:'preact', format:'iife',
  define:{__PRIVATE_EDITION__:'false','import.meta.glob':'window.fakeGlob','import.meta.url':'"https://preview.invalid/dist/index.js"'},
  loader:{'.webp':'dataurl','.css':'empty','.txt':'text'}, external:['/scripts/*','/script.js'],
  plugins:[raw,{name:'theme-lab',setup(b){
    b.onResolve({filter:/^\.\/toast-deck\.js$/},()=>({path:path.join(__dirname,'toast-deck.js')}));
    b.onResolve({filter:/^\.\/host-dialog\.js$/},()=>({path:path.join(__dirname,'host-dialog.js'),namespace:'host-fixture'}));
    b.onLoad({filter:/.*/,namespace:'host-fixture'},a=>({contents:'export default '+fs.readFileSync(a.path,'utf8'),loader:'js'}));
    // Mirror the preview*.webp glob used by the live portrait picker.
    b.onLoad({filter:/[\\/]portraits[\\/]thumbs\.ts$/},a=>{
      const names=fs.readdirSync(path.dirname(a.path)).filter(n=>/^preview\d+\.webp$/.test(n));
      const urls=Object.fromEntries(names.map(n=>['./'+n,'data:image/webp;base64,'+fs.readFileSync(path.join(path.dirname(a.path),n)).toString('base64')]));
      return {contents:fs.readFileSync(a.path,'utf8').replace(/import\.meta\.glob\([^)]+\)/,JSON.stringify(urls)),loader:'ts'};
    });
    b.onLoad({filter:/\.worker\.ts$/},async a=>{
      if(a.suffix!=='?worker&inline')return;
      const result=await esbuild.build({entryPoints:[a.path],bundle:true,write:false,format:'iife',minify:true,plugins:[raw]});
      const url='data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64');
      return {contents:'export default class extends Worker { constructor(){ super('+JSON.stringify(url)+'); } }',loader:'js'};
    });
  }}],
}).then(r=>process.stdout.write(r.outputFiles[0].text)).catch(()=>process.exit(1));
