import { loaded } from './st';

// ST、Luker 和 TRT 的默认编号。优先使用宿主导出的枚举，避免跨范围写入。
const defaults = { GLOBAL: 0, SCOPED: 1, PRESET: 2 };
export type RegexType = keyof typeof defaults;

export function regexType(key: RegexType): number {
  return loaded.regexEngine?.SCRIPT_TYPES?.[key] ?? defaults[key];
}
