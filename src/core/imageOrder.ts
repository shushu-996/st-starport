/** A provider acknowledged a job, not that it completed with an image. Don't follow its preview
 * or polling URL, persist it, retry it, or promote this receipt to a plain image response. */
export const imageOrderPendingHint = '线路已接单，尚未返回成品。不会重新提交或换线，请查看该站的生图记录。';
export class ImageOrderPending extends Error {
  constructor() {
    super(imageOrderPendingHint);
    this.name = 'ImageOrderPending';
  }
}

const statuses = ['status', 'state', 'job_status', 'jobStatus', 'task_status', 'taskStatus', 'phase'] as const;
const ticketIds = ['task_id', 'taskId', 'job_id', 'jobId', 'operation_id', 'operationId'] as const;
const ticketLinks = ['status_url', 'statusUrl', 'poll_url', 'pollUrl', 'polling_url', 'pollingUrl'] as const;
const states = new Set([
  'accepted', 'queued', 'enqueued', 'in_queue', 'waiting', 'pending', 'in_progress', 'processing', 'running',
  'submitted', 'scheduled', 'starting', 'not_started', 'generating', 'partial', 'partial_image',
  '已接单', '排队中', '待处理', '生成中', '处理中',
]);
const finished = new Set(['complete', 'completed', 'done', 'finished', 'success', 'succeeded', 'ready']);
const wrappers = ['data', 'result', 'response', 'task', 'job', 'operation', 'images', 'output', 'choices', 'message', 'delta', 'image_url'] as const;
const token = (s: unknown) => typeof s === 'string' && s.length < 120 ? s.trim().toLowerCase().replace(/[\s-]+/g, '_') : '';
const hasId = (v: unknown) => typeof v === 'string' && v.length > 0 && v.length < 300 || typeof v === 'number' && Number.isFinite(v);

/** Inspect the structured envelope, not generated prose, prompt, or base64. Look at the same list
 * item the legacy extractor uses; only content parts are individually selectable. The shallow cap
 * protects the common image path from walking arbitrary provider metadata. */
export function imageOrderState(value: unknown): 'pending' | 'complete' | 'plain' {
  let ticket = false;
  let pollLink = false;
  let final = false;
  let encodedImage = false;
  function visit(input: unknown, depth: number): boolean {
    if (!input || typeof input !== 'object' || depth > 6) return false;
    if (Array.isArray(input)) return input.length > 0 && visit(input[0], depth + 1);
    const o = input as Record<string, unknown>;
    for (const key of statuses) {
      const s = token(o[key]);
      if (states.has(s)) return true;
      if (finished.has(s)) final = true;
    }
    // Typed image progress events can carry a valid image too. Exact tokens keep ordinary
    // responses such as 'chat.completion' and generated captions out of the order check.
    const event = token(o.type);
    if (/^(?:response|image_generation|response\.image_generation_call)\.(?:queued|in_progress|pending|partial_image|processing)$/.test(event)) return true;
    if (/^(?:response|image_generation|response\.image_generation_call)\.completed$/.test(event)) final = true;
    if (ticketIds.some(k => hasId(o[k])) ||
        (hasId(o.id) && /(?:^|[._])(?:task|job|operation)$/.test(token(o.object)))) ticket = true;
    if (ticketLinks.some(k => typeof o[k] === 'string' && o[k].length > 0)) pollLink = true;
    // A synchronous POST may also have a correlation task ID. Treat a real encoded-image field
    // as a result unless the envelope explicitly says progress or supplies a poll link.
    for (const field of [o.b64_json, o.base64, o.image]) {
      if (typeof field === 'string' && /^(?:data:image\/[^;]+;base64,)?(?:iVBORw0KGgo|\/9j\/|UklGR)/.test(field.slice(0, 100))) encodedImage = true;
    }
    for (const key of wrappers) {
      if (visit(o[key], depth + 1)) return true;
    }
    if (Array.isArray(o.content)) {
      for (const part of o.content.slice(0, 64)) if (visit(part, depth + 1)) return true;
    }
    return false;
  }
  return visit(value, 0) || (!final && (pollLink || (ticket && !encodedImage))) ? 'pending' : final ? 'complete' : 'plain';
}
