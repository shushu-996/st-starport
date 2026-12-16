export type ApiMode = 'cc' | 'embed' | 'rerank';
export type UrlMode = 'required' | 'proxy' | 'hidden';

export interface ApiSourceDef {
  value: string;
  label: string;
  short: string;
  secretKey: string;
  keySel: string;
  modelSel: string;
  modelField: string;
  urlMode: UrlMode;
  urlField?: string;
  urlSel?: string;
  defaultModel?: string;
  proxyKey?: boolean;
}

function chat(
  value: string, label: string, urlMode: UrlMode = 'hidden', overrides: Partial<ApiSourceDef> = {},
): ApiSourceDef {
  return {
    value, label, short: label, urlMode,
    secretKey: `api_key_${value}`, keySel: `#api_key_${value}`,
    modelSel: `#model_${value}_select`, modelField: `${value}_model`,
    ...(urlMode === 'proxy' ? { urlField: 'reverse_proxy', urlSel: '#openai_reverse_proxy' } : {}),
    ...overrides,
  };
}

export const API_SOURCES = [
  chat('custom', '自定义（OpenAI 兼容反代）', 'required', {
    short: '反代', modelField: 'custom_model', urlField: 'custom_url', urlSel: '#custom_api_url_text',
  }),
  chat('openai', 'OpenAI 官方', 'proxy', { short: 'OpenAI' }),
  chat('claude', 'Claude (Anthropic)', 'proxy', { short: 'Claude' }),
  chat('makersuite', 'Google AI Studio (Gemini)', 'proxy', {
    short: 'Gemini', modelSel: '#model_google_select', modelField: 'google_model',
  }),
  chat('deepseek', 'DeepSeek', 'proxy'),
  chat('openrouter', 'OpenRouter'),
  chat('siliconflow', '硅基流动 (SiliconFlow)', 'hidden', { short: 'SiliconFlow' }),
  chat('moonshot', 'Moonshot', 'proxy'),
  chat('zai', 'Z.AI', 'proxy'),
  chat('xai', 'xAI (Grok)', 'proxy', { short: 'xAI' }),
  chat('vertexai', 'Google Vertex AI', 'proxy', { short: 'Vertex AI' }),
  chat('openai_responses', 'OpenAI Responses', 'proxy', {
    keySel: '#api_key_responses', modelSel: '#model_responses_select',
  }),
  chat('minimax', 'MiniMax'),
  chat('mistralai', 'Mistral AI', 'proxy'),
  chat('groq', 'Groq'),
  chat('cohere', 'Cohere'),
  chat('chutes', 'Chutes'),
  chat('nanogpt', 'NanoGPT'),
  chat('perplexity', 'Perplexity'),
  chat('fireworks', 'Fireworks'),
  chat('electronhub', 'ElectronHub'),
  chat('cometapi', 'CometAPI'),
  chat('pollinations', 'Pollinations'),
  chat('azure_openai', 'Azure OpenAI', 'required', {
    modelSel: '#azure_openai_model', urlField: 'azure_base_url', urlSel: '#azure_base_url',
  }),
  chat('workers_ai', 'Cloudflare Workers AI'),
  chat('aimlapi', 'AI/ML API'),
  chat('ai21', 'AI21'),
];
export const COMMON_API_SOURCE_COUNT = 11;

function auxiliary(
  value: string, label: string, defaultModel = '', urlMode: UrlMode = 'proxy',
  secretKey = `api_key_${value}`,
): ApiSourceDef {
  return {
    value, label, short: label, urlMode, defaultModel, secretKey,
    proxyKey: urlMode === 'required' && !secretKey, keySel: '', modelSel: '', modelField: 'model',
  };
}

const EMBED_SOURCES = [
  auxiliary('siliconflow', '硅基流动 (SiliconFlow)', 'Qwen/Qwen3-Embedding-0.6B'),
  auxiliary('openai', 'OpenAI', 'text-embedding-3-small'),
  auxiliary('jina', 'Jina AI', 'jina-embeddings-v3'),
  auxiliary('cohere', 'Cohere', 'embed-multilingual-v3.0'),
  auxiliary('palm', 'Google AI Studio', 'text-embedding-005', 'proxy', 'api_key_makersuite'),
  auxiliary('openrouter', 'OpenRouter', 'openai/text-embedding-3-large'),
  auxiliary('ollama', 'Ollama (本地)', 'mxbai-embed-large', 'required', ''),
  auxiliary('vllm', 'vLLM (自定义地址)', '', 'required', ''),
  auxiliary('transformers', 'Local (Transformers.js 浏览器本地)', '', 'hidden', ''),
  auxiliary('llamacpp', 'llama.cpp', '', 'required', ''),
  auxiliary('webllm', 'WebLLM', '', 'hidden', ''),
  auxiliary('mistral', 'Mistral', 'mistral-embed', 'proxy', 'api_key_mistralai'),
  auxiliary('nomicai', 'NomicAI', 'nomic-embed-text-v1.5'),
  auxiliary('togetherai', 'Together AI'),
  auxiliary('electronhub', 'ElectronHub'),
  auxiliary('chutes', 'Chutes'),
  auxiliary('nanogpt', 'NanoGPT'),
  auxiliary('workers_ai', 'Cloudflare Workers AI', '@cf/baai/bge-m3', 'hidden'),
  auxiliary('vertexai', 'Google Vertex AI', 'text-embedding-005'),
  auxiliary('koboldcpp', 'KoboldCpp', '', 'required', ''),
];

const RERANK_SOURCES = [
  auxiliary('jina', 'Jina AI', 'jina-reranker-v2-base-multilingual'),
  auxiliary('cohere', 'Cohere', 'rerank-v3.5'),
  auxiliary('custom', '自定义（OpenAI 兼容反代）', 'bge-reranker-v2-m3', 'required', ''),
];

function modeSources(mode: ApiMode): ApiSourceDef[] {
  return mode === 'cc' ? API_SOURCES : mode === 'embed' ? EMBED_SOURCES : RERANK_SOURCES;
}

export function isRegisteredApiSource(source: string, mode: ApiMode): boolean {
  return modeSources(mode).some((item) => item.value === source);
}

export function getApiSourceMeta(source: string, mode: ApiMode = 'cc'): ApiSourceDef {
  return modeSources(mode).find((item) => item.value === source)
    ?? { ...chat(source, source || '未知来源'), secretKey: '', keySel: '' };
}

export function getAvailableApiSources(mode: ApiMode): ApiSourceDef[] {
  const sources = modeSources(mode);
  if (mode !== 'cc') return sources;
  const select = document.querySelector<HTMLSelectElement>('#chat_completion_source');
  if (!select?.options.length) return [];
  const supported = new Set(Array.from(select.options, (option) => option.value));
  return sources.filter(({ value }) => supported.has(value));
}

// The host's /model command can silently pick a similar ID. Register the exact
// value on this provider's own select before the native profile command runs.
export function ensureModelOption(source: string, model: string) {
  if (!model || !isRegisteredApiSource(source, 'cc') || source === 'custom') return;
  const select = document.querySelector<HTMLSelectElement>(getApiSourceMeta(source).modelSel);
  if (!select?.options || Array.from(select.options).some(o => o.value === model)) return;
  select.add(new Option(model, model));
}
