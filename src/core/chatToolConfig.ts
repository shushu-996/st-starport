// A resolved config contains defaults for rendering. Persist the enable
// switch only when the user actually chose one, including explicit false.
export function savedChatConfig<T extends { enabled: boolean }>(resolved: T, enabled: boolean | undefined): Partial<T> {
  const saved: Partial<T> = { ...resolved };
  if (enabled === undefined) delete saved.enabled;
  else saved.enabled = enabled;
  return saved;
}
