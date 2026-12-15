// Inject the actual application components into a disposable offline browser.
const esbuild = require('esbuild');
const fs = require('node:fs');
const path = require('node:path');
esbuild.build({
  entryPoints: [path.join(__dirname,'scenes.jsx')], bundle:true, write:false,
  jsx:'automatic', jsxImportSource:'preact', format:'iife',
  define:{__PRIVATE_EDITION__:'false','import.meta.glob':'window.fakeGlob','import.meta.url':'"https://preview.invalid/dist/index.js"'},
  loader:{'.webp':'dataurl','.css':'empty','.txt':'text'}, external:['/scripts/*','/script.js'],
  plugins:[{name:'raw',setup(b){
    b.onLoad({filter:/\.(?:txt|css)$/},a=>a.suffix==='?raw'?{contents:fs.readFileSync(a.path,'utf8'),loader:'text'}:undefined);
  }}],
}).then(r=>process.stdout.write(r.outputFiles[0].text)).catch(()=>process.exit(1));
