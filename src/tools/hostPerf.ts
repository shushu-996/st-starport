type Host = typeof globalThis & {
  Luker?: unknown;
  __ASTRA_HOST__?: { isAstraHost: boolean };
  __TAURITAVERN__?: { api?: { chatSurface?: { isManagedOwnershipRequired?: () => boolean } } };
};
const host = globalThis as Host;
export const virtualChat = () => host.__TAURITAVERN__?.api?.chatSurface?.isManagedOwnershipRequired?.() === true;
const luker = () => Boolean(host.Luker || globalThis.document?.getElementById?.('luker_update_controls'));
export const hostWindow = () => virtualChat() || luker();
export const hostSave = () => Boolean(host.__ASTRA_HOST__?.isAstraHost || luker());
