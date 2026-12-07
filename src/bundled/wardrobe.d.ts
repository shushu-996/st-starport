export function ensureBundledWardrobeInitialized(opts?: { backgroundHooks?: boolean }): Promise<void>;
export interface WardrobeSelection { avatarId: string; name: string; title: string; avatarUrl: string }
export function mountInlineWardrobe(hostEl: HTMLElement, options?: {
  initialAvatarId?: string;
  detail?: { element: HTMLElement; select: (persona: WardrobeSelection | null) => void };
  openAvatarRotation?: (avatarId: string) => void;
}): Promise<void>;
export function unmountInlineWardrobe(): void;
export function openStandaloneWardrobeModal(initialAvatarId?: string | null): Promise<void>;
export function runBundledWardrobeInterceptor(chat: unknown[], contextSize: number, abort: unknown, type: string): Promise<void>;
