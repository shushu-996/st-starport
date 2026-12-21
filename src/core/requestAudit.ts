/**
 * 星港模型请求的轻量审计记录。
 * 只保存阶段、路由、模型、耗时、状态和输出长度，不保存 prompt、回复正文或密钥。
 */

export type RequestAuditPhase = 'queued' | 'sent' | 'received' | 'parsed' | 'completed' | 'failed' | 'aborted';
export type RequestAuditFinalStatus = 'completed' | 'failed' | 'aborted';

export interface RequestAuditRecord {
  id: string;
  task: string;
  channel?: string;
  route?: string;
  model?: string;
  stream: boolean;
  attempts: number;
  phases: RequestAuditPhase[];
  status: RequestAuditFinalStatus;
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  responseStatus?: number;
  outputChars?: number;
  errorKind?: string;
}

export interface RequestAuditStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface RequestAuditStart {
  task: string;
  channel?: string;
  route?: string;
  model?: string;
  stream?: boolean;
}

export interface RequestAuditAttempt {
  route?: string;
  model?: string;
  stream?: boolean;
}

export const REQUEST_AUDIT_STORAGE_KEY = 'starmap_request_audit_v1';
export const REQUEST_AUDIT_MAX_RECORDS = 50;

let history: RequestAuditRecord[] = [];
let storage: RequestAuditStorage | undefined =
  typeof localStorage === 'undefined' ? undefined : localStorage;

function makeId(): string {
  return `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function persist(): void {
  storage?.setItem(REQUEST_AUDIT_STORAGE_KEY, JSON.stringify(history));
}

function append(record: RequestAuditRecord): void {
  history = [...history, record].slice(-REQUEST_AUDIT_MAX_RECORDS);
  persist();
}

function addPhase(phases: RequestAuditPhase[], phase: RequestAuditPhase): RequestAuditPhase[] {
  return phases[phases.length - 1] === phase || phases.includes(phase) ? phases : [...phases, phase];
}

export function configureRequestAuditStorage(next?: RequestAuditStorage): void {
  storage = next;
  if (!storage) return;
  const raw = storage.getItem(REQUEST_AUDIT_STORAGE_KEY);
  history = raw ? JSON.parse(raw) as RequestAuditRecord[] : [];
}

export function getRequestAuditHistory(): RequestAuditRecord[] {
  return history.map((record) => ({ ...record, phases: [...record.phases] }));
}

export function clearRequestAuditHistory(): void {
  history = [];
  storage?.removeItem(REQUEST_AUDIT_STORAGE_KEY);
}

export interface RequestAuditSession {
  readonly id: string;
  beginAttempt(meta?: RequestAuditAttempt): void;
  markResponse(status?: number): void;
  markParsed(outputChars?: number): void;
  complete(outputChars?: number): void;
  fail(errorKind: string): void;
  abort(): void;
}

export function startRequestAudit(start: RequestAuditStart): RequestAuditSession {
  const id = makeId();
  const startedMs = Date.now();
  let record: Omit<RequestAuditRecord, 'status' | 'finishedAt' | 'durationMs'> = {
    id,
    task: start.task,
    ...(start.channel ? { channel: start.channel } : {}),
    ...(start.route ? { route: start.route } : {}),
    ...(start.model ? { model: start.model } : {}),
    stream: Boolean(start.stream),
    attempts: 0,
    phases: ['queued'],
    startedAt: new Date(startedMs).toISOString(),
  };
  let closed = false;

  const finish = (status: RequestAuditFinalStatus, errorKind?: string, outputChars?: number) => {
    if (closed) return;
    closed = true;
    const finishedMs = Date.now();
    const phases = addPhase(record.phases, status);
    append({
      ...record,
      phases,
      status,
      finishedAt: new Date(finishedMs).toISOString(),
      durationMs: Math.max(0, finishedMs - startedMs),
      ...(outputChars !== undefined ? { outputChars } : {}),
      ...(errorKind ? { errorKind } : {}),
    });
  };

  return {
    id,
    beginAttempt(meta) {
      if (closed) return;
      record = {
        ...record,
        attempts: record.attempts + 1,
        ...(meta?.route ? { route: meta.route } : {}),
        ...(meta?.model ? { model: meta.model } : {}),
        ...(meta?.stream !== undefined ? { stream: meta.stream } : {}),
        phases: addPhase(record.phases, 'sent'),
      };
    },
    markResponse(status) {
      if (closed) return;
      record = {
        ...record,
        ...(status !== undefined ? { responseStatus: status } : {}),
        phases: addPhase(record.phases, 'received'),
      };
    },
    markParsed(outputChars) {
      if (closed) return;
      record = {
        ...record,
        ...(outputChars !== undefined ? { outputChars } : {}),
        phases: addPhase(record.phases, 'parsed'),
      };
    },
    complete(outputChars) {
      finish('completed', undefined, outputChars);
    },
    fail(errorKind) {
      finish('failed', errorKind);
    },
    abort() {
      finish('aborted');
    },
  };
}
