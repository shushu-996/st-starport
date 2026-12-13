export function ensureBundledWardrobeInitialized(opts?: { backgroundHooks?: boolean }): Promise<void>;
export interface WardrobeSelection { avatarId: string; name: string; title: string; avatarUrl: string }
export function mountInlineWardrobe(hostEl: HTMLElement, options?: {
  initialAvatarId?: string;
  detail?: { element: HTMLElement; select: (persona: WardrobeSelection | null) => void };
  openAvatarRotation?: (avatarId: string) => void;
  openWorldbook?: (name: string) => void;
  openWeaver?: (avatarId?: string) => void;
}): Promise<void>;
export function hasInlineWardrobeDraft(): boolean;
export function unmountInlineWardrobe(): void;
export function openStandaloneWardrobeModal(initialAvatarId?: string | null): Promise<void>;
export function runBundledWardrobeInterceptor(chat: unknown[], contextSize: number, abort: unknown, type: string): Promise<void>;
export function clonePersonaVariant(
  sourcePersona: { avatarId: string; name: string; avatarUrl?: string; description?: string; lorebook?: string; meta: object },
  options?: { customName?: string; fromPreset?: { id: string; name: string; description?: string; lorebook?: string } | null },
): Promise<string | null>;
export function exportPersonaSharePack(rawIds: string | string[]): Promise<boolean>;
export function importPersonaSharePackData(parsed: unknown): Promise<string[]>;
