import type { Any } from '../../st/st';
import { charaFileName } from '../../st/st';

// One reverse index per loaded library. Neither a chat switch nor a new
// status badge invalidates the other characters' primary books.
type Owners = Map<string, Map<string, string>>;
function add(map: Owners, book: string, avatar: string, name: string) {
  if (!book) return;
  let rows = map.get(book);
  if (!rows) map.set(book, rows = new Map());
  rows.set(avatar, name);
}

export class WorldOwners {
  readonly length: number;
  // Track only embedded books and shallow cards with saved counts to check.
  readonly embedded = new Map<string, { ch: Any; bound: string; bookName?: string; key?: string }>();
  private primary: Owners = new Map();
  private extra: Owners = new Map();
  private byFile = new Map<string, Any>();
  private byAvatar = new Map<string, string>();
  private lore?: Any[];
  private loreLength = 0;

  constructor(readonly chars: Any[]) {
    this.length = chars.length;
  }

  record(ch: Any, book: string, data: Any = {}) {
    const avatar = ch?.avatar;
    if (!avatar) return;
    if (ch.shallow) {
      this.embedded.set(avatar, { ch, bound: book, key: `${ch.data_size ?? ''}|${data.character_version ?? ''}` });
    } else if (data.character_book?.entries?.length) {
      this.embedded.set(avatar, { ch, bound: book, bookName: data.character_book.name });
    } else this.embedded.delete(avatar);
    const old = this.byAvatar.get(avatar);
    if (old && old !== book) {
      const rows = this.primary.get(old);
      rows?.delete(avatar);
      if (!rows?.size) this.primary.delete(old);
    }
    this.byAvatar.set(avatar, book);
    if (book) add(this.primary, book, avatar, ch.name);
    const file = charaFileName(avatar);
    if (!this.byFile.has(file) || this.byFile.get(file)?.avatar === avatar) this.byFile.set(file, ch);
  }

  invalidateExtras() { this.lore = undefined; }

  owners(avatar: string, lore: Any[], wanted?: readonly string[]) {
    if (this.lore !== lore || this.loreLength !== lore.length) {
      this.extra.clear();
      for (const entry of lore) {
        const ch = this.byFile.get(entry.name);
        if (ch) for (const book of entry.extraBooks ?? []) add(this.extra, book, ch.avatar, ch.name);
      }
      this.lore = lore;
      this.loreLength = lore.length;
    }
    const out = new Map<string, string>();
    for (const source of [this.primary, this.extra]) {
      for (const book of wanted ?? source.keys()) {
        if (out.has(book)) continue;
        const rows = source.get(book);
        if (rows) for (const [id, name] of rows) {
          if (id !== avatar) { out.set(book, name); break; }
        }
      }
    }
    return out;
  }
}

let index: WorldOwners | undefined;
const empty: Any[] = [];
export function publishWorldOwners(next: WorldOwners) { index = next; }
export function invalidateWorldOwners() { index = undefined; }
export function invalidateExtraBooks() { index?.invalidateExtras(); }
export function refreshCardWorld(ch?: Any) {
  if (index && ch?.avatar) {
    const data = ch.data ?? {};
    index.record(ch, data.extensions?.world ?? '', data);
  }
}
export function worldIndex(chars: Any[]) {
  if (!index || index.chars !== chars || index.length !== chars.length) {
    const next = new WorldOwners(chars);
    for (const ch of chars) {
      const data = ch?.data ?? {};
      next.record(ch, data.extensions?.world ?? '', data);
    }
    index = next;
  }
  return index;
}
export function indexedBookOwners(chars: Any[], avatar: string, lore?: Any[], wanted?: string[]) {
  return worldIndex(chars).owners(avatar, lore ?? empty, wanted);
}
