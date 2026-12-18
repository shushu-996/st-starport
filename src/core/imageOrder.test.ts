import { describe, expect, it } from 'vitest';
import { extractGeneratedImageFromApiPayload } from './illust';
import { ImageOrderPending } from './imageOrder';

const ready = 'https://fixture.invalid/final.png';
const preview = 'https://fixture.invalid/preview.png';
const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const completed = { finalizedOnly:true };
const image = (body: unknown) => extractGeneratedImageFromApiPayload(JSON.stringify(body), completed);

describe('image order receipts', () => {
  it.each([
    { status:'queued', url:preview },
    [{ status:'queued', url:preview }],
    { state:'processing', url:preview },
    { data:[{ status:'in_progress', url:preview }] },
    { result:{ job:{ state:'RUNNING', id:'test' } }, url:preview },
    { response:{ data:{ task_status:' pending ', taskId:'test' } }, data:[{ b64_json:png }] },
    { status:'success', data:{ task:{ state:'accepted' } }, url:preview },
    { jobId:'job-fixture', url:preview },
    { status_url:'https://fixture.invalid/status', data:[{ b64_json:png }] },
    { choices:[{ message:{ content:[{ image_url:{ status:'partial', url:preview } }] } }] },
  ])('never extracts a preview from a structured job receipt %#', body => {
    expect(() => image(body)).toThrow(ImageOrderPending);
  });

  it('does not regress unmarked, synchronous, explicitly completed, or legacy outputs', () => {
    expect(image({ status:'completed', task_id:'job-fixture', data:[{ url:ready }] })).toEqual({ url:ready });
    expect(image({ data:[{ url:ready }], request_id:'req-fixture' })).toEqual({ url:ready });
    expect(image([{ url:ready }])).toEqual({ url:ready });
    expect(image({ data:[{ b64_json:png }], task_id:'trace-fixture' })).toEqual({ base64:png, mime:'image/png' });
    expect(image({ choices:[{ message:{ content:'The boats are queued at the harbor. ![painting]('+ready+')' } }] })).toEqual({ url:ready });
    expect(extractGeneratedImageFromApiPayload({ status:'queued', url:preview })).toEqual({ url:preview });
    expect(extractGeneratedImageFromApiPayload({ image:png, format:'jpg' }, { ...completed, lukerNativeImage:true })).toEqual({ base64:png,mime:'image/jpeg' });
    expect(() => extractGeneratedImageFromApiPayload(
      { image:png, format:'png', state:'pending' }, { ...completed, lukerNativeImage:true },
    )).toThrow(ImageOrderPending);
  });

  it('does not treat a link embedded in truncated JSON as an image', () => {
    expect(extractGeneratedImageFromApiPayload('{"status":"queued","url":"'+preview+'"', completed)).toBeNull();
    expect(extractGeneratedImageFromApiPayload('[preview]('+ready+')', completed)).toEqual({url:ready});
  });

  it('ignores structured SSE previews; a genuine terminal frame and ordinary SSE still work', () => {
    const progress = 'data: '+JSON.stringify({
      type:'response.image_generation_call.partial_image',
      choices:[{delta:{content:'![progress]('+preview+')'}}],
    });
    const terminal = 'data: '+JSON.stringify({status:'completed',data:[{url:ready}]});
    expect(() => extractGeneratedImageFromApiPayload(progress+'\ndata: [DONE]', completed)).toThrow(ImageOrderPending);
    expect(extractGeneratedImageFromApiPayload(progress+'\n'+terminal+'\ndata: [DONE]', completed)).toEqual({url:ready});
    const standard = 'data: {"choices":[{"delta":{"content":"![result]("}}]}\ndata: '+JSON.stringify({choices:[{delta:{content:ready+')'}}]})+'\ndata: [DONE]';
    expect(extractGeneratedImageFromApiPayload(standard, completed)).toEqual({url:ready});
  });
});
