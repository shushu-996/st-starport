/// <reference types="vite/client" />
import { createExtractorFromData } from 'node-unrar-js/esm/index.esm';
import wasm from 'node-unrar-js/esm/js/unrar.wasm?url';

export async function unpack(data:ArrayBuffer, remaining:number, maxCount:number) {
  const wasmBinary = await (await fetch(wasm)).arrayBuffer();
  const reader = await createExtractorFromData({ data, wasmBinary });
  const {arcHeader, fileHeaders} = reader.getFileList();
  if (arcHeader.flags.volume || arcHeader.flags.headerEncrypted) throw Error('不支持分卷或加密 RAR');
  for (const h of fileHeaders) {
    remaining -= h.unpSize;
    if (--maxCount < 0 || remaining < 0 || h.flags.encrypted) throw Error('RAR 已加密或超出限制');
  }
  const entries = [];
  for (const {fileHeader, extraction} of reader.extract().files) {
    if (fileHeader.flags.directory) continue;
    if (!extraction || extraction.length !== fileHeader.unpSize) throw Error('RAR 文件损坏');
    entries.push({path:fileHeader.name, bytes:extraction});
  }
  return entries;
}
