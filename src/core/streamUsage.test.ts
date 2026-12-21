import { expect, it } from 'vitest';
import { parseUsage, readUsageResponse, streamedReplyBody } from './usage';

it('counts split SSE usage without consuming the host response or losing Unicode', async () => {
  const replies = [
    'data: {"choices":[{"delta":{"content":"内容"}}]}\r\ndata: {"model":"模型","usage":{"prompt_tokens":23}}\r\ndata: [DONE]',
    'data: {"type":"message_start","message":{"id":"1","usage":{"input_tokens":13}}}\n\ndata: {"type":"message_delta","usage":{"output_tokens":19}}',
    'event: update\ndata: {"responseId":"2","usageMetadata":{"promptTokenCount":90}}\ndata: {"usageMetadata":{"thoughtsTokenCount":12}}',
    'data: bad "usage"\ndata: [DONE]\n',
    '  {\n"usage": {"prompt_tokens": 22}\n}',
  ];
  for (const text of replies) {
    const raw = new TextEncoder().encode(text);
    const stream = new ReadableStream({start(controller) {
      for (let i = 0; i < raw.length; i += 3) controller.enqueue(raw.slice(i, i + 3));
      controller.close();
    }});
    const res = new Response(stream, {headers: {'content-type': 'text/event-stream; charset=utf-8'}});
    expect(await readUsageResponse(res.clone())).toEqual(parseUsage(text));
    expect(await res.text()).toBe(text);
  }
});

it('preserves the previous reply body at every partial and rewritten thinking tag', () => {
  const reference = /^\s*<(think|thinking|reasoning)>[\s\S]*?(<\/\1>|$)/i;
  for (const s of ['\n<THINK>思考\n 答案</tHink> 正文 ', '普通正文', '<reasoning>a</think>b</reasoning>c',
    '<thinking>中文 👨‍💻</THINKING> <think>hello</think>', '<think>未结束\n', '  \n  ', '正文<think>不处理</think>']) {
    for (let i = 0; i <= s.length; i++) {
      const raw = s.slice(0, i);
      expect(streamedReplyBody(raw)).toBe(raw.replace(reference, '').trim());
    }
  }
});
