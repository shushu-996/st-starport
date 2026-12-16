export function ensureBundledStitcherInitialized(): Promise<void>;
export function mountInlineStitcher(
  hostEl: HTMLElement,
  initialMode?: 'manage' | 'manage_preset' | 'manage_wb' | 'preset' | 'worldbook' | 'convert',
  targetName?: string,
  defaultTargetName?: string,
): Promise<void>;
export function pendingInlineStitcherTarget(domain: 'preset' | 'worldbook'): string | null;
export function editInlineSearchEntry(domain: 'preset' | 'worldbook', owner: string, id: string): void;
export function unmountInlineStitcher(): void;
export function openStandaloneStitcherModal(
  initialMode?: 'manage' | 'manage_preset' | 'manage_wb' | 'preset' | 'worldbook' | 'convert',
  targetName?: string,
): Promise<void>;
export function extractPresetInspectItems(presetData: unknown): Array<{
  identifier: string;
  name: string;
  slotLabel: string;
  role: string;
  content: string;
  charCount: number;
  enabled: boolean;
  inOrder: boolean;
  isPureMarker: boolean;
  isBuiltin: boolean;
  raw: Record<string, unknown>;
}>;
export function buildPresetGroupingModel(
  items: unknown[],
  presetData: unknown,
): {
  hasGroups: boolean;
  hasExplicitGroup: boolean;
  groupCount: number;
  entries: Array<
    | { kind: 'item'; item: Record<string, unknown> }
    | {
        kind: 'group';
        groupKey: string;
        groupName: string;
        sourceGroupId: string;
        groupEnabled: boolean;
        isBaibaiGroup: boolean;
        isNativeBaibai: boolean;
        items: Array<Record<string, unknown>>;
      }
  >;
};
export function attachPromptIdsToTargetBaibaiGroup(
  presetData: unknown, promptIds: string[], groupName: string, groupId?: string, keepOrder?: boolean
): { id: string; name: string } | null;
export function detachPromptIdsFromTargetBaibaiGroup(presetData: unknown, promptIds: string[]): void;
export function movePresetGroupBlock(
  presetData: unknown, movingIds: string[], anchorIds: string[], side: 'before' | 'after'
): boolean;
export function dropPresetItemsIntoGroup(
  presetData: unknown, movingIds: string[], groupKey: string, position?: { identifier: string; side: 'before' | 'after' } | null
): { id: string; name: string } | null;
export function stepPresetItemInGroupedOrder(
  presetData: unknown, itemId: string, direction: 'up' | 'down'
): boolean;
export function extractWorldbookInspectItems(
  worldData: unknown, customUidOrder?: number[] | null, direction?: 'asc' | 'desc'
): Array<{ uid: number; order: number }>;
export function getWbViewUids(draft: {
  data: { entries: Record<string, { order?: number }> };
  uidOrder: number[];
  previewOrderDir?: 'asc' | 'desc' | null;
}, view?: 'stitch' | 'manage'): number[];
export function ensureValidWorldbookObject(raw: unknown): { entries: Record<string, Record<string, unknown>>; [key: string]: unknown };

export function duplicatePresetDraftPrompt(presetData: unknown, sourceId: string): string | null;
