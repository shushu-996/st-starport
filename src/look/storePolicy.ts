import { signal } from '@preact/signals';

// Custom paper packages share the mobile layout without loading Fufu assets.
export const customPaperLayout = signal(false);
export const selectedPaperTheme=signal('');
export const fufuActive = signal(false);
export const pauseAvatars = signal(false);
export const pauseThoughts = signal(false);
export const policyTick = signal(0);
export function isFufu(name:string) {
  return /^芙芙的手[账帐](?:\s*·\s*(?:轻量版|清晰版))?$/.test(name);
}
export function policy(name:string, builtIn:boolean, preferences:{pauseExternalAvatar?:boolean;pauseExternalThought?:boolean}, external=true) {
  const fufu=!builtIn && isFufu(name);
  const pause=!builtIn && (external||fufu);
  return {fufu,avatar:pause && (preferences.pauseExternalAvatar??true),thought:pause && !fufu && (preferences.pauseExternalThought??true)};
}

// Registered after the shell is mounted to avoid a look.ts ↔ Shell.tsx cycle.
let enable: (()=>boolean)|undefined;
export function registerShellGate(ensure:()=>boolean){enable=ensure}
export function prepareTheme(name:string){return !isFufu(name)||!!enable?.()}
