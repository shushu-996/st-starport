import { describe, expect, it } from 'vitest';
import {
  clearRequestAuditHistory,
  configureRequestAuditStorage,
  getRequestAuditHistory,
  startRequestAudit,
} from './requestAudit';

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  };
}

describe('request audit', () => {
  it('persists only request phases and safe summary fields', () => {
    const storage = memoryStorage();
    configureRequestAuditStorage(storage);
    clearRequestAuditHistory();

    const audit = startRequestAudit({ task: '星绘导演', channel: 'auto-sub' });
    audit.beginAttempt({ route: 'st-proxy', model: 'gemini-test', stream: true });
    audit.markResponse(200);
    audit.markParsed(42);
    audit.complete(42);

    const [record] = getRequestAuditHistory();
    expect(record).toMatchObject({
      task: '星绘导演',
      channel: 'auto-sub',
      route: 'st-proxy',
      model: 'gemini-test',
      stream: true,
      attempts: 1,
      responseStatus: 200,
      outputChars: 42,
      status: 'completed',
    });
    expect(record.phases).toEqual(['queued', 'sent', 'received', 'parsed', 'completed']);
    expect(JSON.stringify(record)).not.toContain('prompt');
    expect(JSON.stringify(record)).not.toContain('secret');
  });

  it('records abort and caps history at fifty entries', () => {
    configureRequestAuditStorage(memoryStorage());
    clearRequestAuditHistory();
    for (let i = 0; i < 51; i++) {
      const audit = startRequestAudit({ task: `task-${i}` });
      audit.abort();
    }
    const records = getRequestAuditHistory();
    expect(records).toHaveLength(50);
    expect(records[0].task).toBe('task-1');
    expect(records.at(-1)?.status).toBe('aborted');
  });
});
