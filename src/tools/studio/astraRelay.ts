import { uint8ToBase64 } from '../../core/illust';
import { ctx } from '../../st/st';

type Relay = 'models' | 'chat' | 'image' | 'novelai';
type AstraHost = { isAstraHost: boolean; hasCapability: (feature: string) => boolean };

// Only providers with an OpenAI-compatible protocol and a matching Astra credential bucket.
const compatible = new Set([
  'custom', 'openai', 'makersuite', 'deepseek', 'openrouter', 'siliconflow', 'xai', 'groq',
  'mistralai', 'minimax', 'moonshot', 'zai', 'cohere', 'perplexity', 'fireworks', 'nanogpt',
]);

export function hasAstraRelay(kind: Relay, source = 'custom'): boolean {
  const host = (globalThis as { __ASTRA_HOST__?: AstraHost }).__ASTRA_HOST__;
  return host?.isAstraHost === true && host.hasCapability('secret-relay-' + kind) && compatible.has(source);
}

interface RelayRequest {
  apiUrl: string;
  apiKey?: string;
  provider?: string;
  secretId?: string;
  headers?: Record<string, string>;
  mode?: 'chat' | 'decisions';
  action?: 'encode-vibe' | 'subscription';
  payload?: Record<string, unknown> | FormData;
}

/** Serialize only the upstream fields. Host headers stay on the same-origin request. */
export async function astraRelay(kind: Relay, request: RelayRequest, signal?: AbortSignal): Promise<Response> {
  const { payload, ...connection } = request;
  let body: unknown = payload;
  const files = [];
  if (payload instanceof FormData) {
    const fields: Record<string, string> = {};
    for (const [name, part] of payload) {
      if (typeof part === 'string') {
        fields[name] = part;
      } else {
        const bytes = new Uint8Array(await part.arrayBuffer());
        files.push({ name, type: part.type, data: uint8ToBase64(bytes) });
      }
    }
    body = fields;
  }
  signal?.throwIfAborted();
  return fetch('/api/astra/relay/' + kind, {
    method: 'POST', headers: ctx().getRequestHeaders(), signal,
    body: JSON.stringify({
      ...connection, payload: body, ...(files.length ? { files } : {}),
      ...(kind !== 'novelai' && !request.apiKey && !request.secretId ? { anonymous: true } : {}),
    }),
  });
}
