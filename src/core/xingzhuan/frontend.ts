/// <reference types="vite/client" />
import variant from '@jitl/quickjs-singlefile-browser-release-sync';
import { newQuickJSWASMModuleFromVariant, shouldInterruptAfterDeadline } from 'quickjs-emscripten-core';
import ejs from 'ejs/ejs.min.js?raw';
import runtime from './previewRuntime.js?raw';
import type { State } from './mvu';

export interface PreviewInput { template: string; message: string; state: State }
export interface PreviewOutput { html: string; missing: string[]; error?: string }
const engine = newQuickJSWASMModuleFromVariant(variant);

export async function renderFrontend(input:PreviewInput): Promise<PreviewOutput> {
  const vm = await engine;
  const payload = JSON.stringify(JSON.stringify(input));
  const result = vm.evalCode(
    'var self=globalThis;\n' + ejs + '\n' + runtime + '\nrenderPreview(JSON.parse(' + payload + '))',
    { memoryLimitBytes: 32*1024*1024, shouldInterrupt: shouldInterruptAfterDeadline(Date.now()+1200) },
  ) as PreviewOutput;
  if (typeof result?.html !== 'string' || !Array.isArray(result.missing) ||
      result.missing.some(path=>typeof path !== 'string') || (result.error !== undefined && typeof result.error !== 'string'))
    throw Error('模板返回的预览格式无效');
  return result;
}
