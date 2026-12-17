// Luker ships this pure helper with its built-in image extension. Never probe
// generate-image or encode-vibe: both can incur charges.
type Protocol = {
  supportsStyleReference?:boolean; maxStyleReferences?:number;
  supportsCharacterReference?:boolean; maxPreciseReferences?:number;
  sharedPreciseReferenceSlots?:boolean;
};
type Compute = (settings:{source:'novel'; model:string})=>Protocol;
export type LukerProtocol = 'full' | 'cached' | 'unknown';

export function classifyLukerNai(compute:Compute):LukerProtocol {
  const v45=compute({source:'novel', model:'nai-diffusion-4-5-full'});
  const v5=compute({source:'novel', model:'nai-diffusion-5-full'});
  if (v45?.supportsStyleReference !== true) return 'unknown';
  if (v45.maxStyleReferences===16 && v5?.supportsCharacterReference===true &&
      v5.sharedPreciseReferenceSlots===true && v5.maxPreciseReferences===16) return 'full';
  if (v45.maxStyleReferences===4 && v5?.supportsCharacterReference===false &&
      v5.supportsStyleReference===false) return 'cached';
  return 'unknown';
}

export async function readLukerNaiProtocol():Promise<LukerProtocol> {
  if (typeof window==='undefined' || !window.location?.origin) return 'unknown';
  const path='/scripts/extensions/stable-diffusion/capabilities.js?stn_check='+Date.now();
  let timer:number|undefined;
  try {
    const module=await Promise.race([
      import(/* @vite-ignore */ path),
      new Promise<null>(resolve=>{timer=window.setTimeout(()=>resolve(null),3500);}),
    ]);
    if (typeof module?.computeProtocolCapabilities==='function')
      return classifyLukerNai(module.computeProtocolCapabilities);
  } catch { /* Missing or blocked host module. Use the version fallback. */ }
  finally { window.clearTimeout(timer); }
  return 'unknown';
}
