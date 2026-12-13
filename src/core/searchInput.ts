/** 原生输入框只在组词确认后过滤，忽略紧随 compositionend 的重复 input。 */
export function bindSearchInput(input: HTMLInputElement | null, commit: (value: string) => void) {
  if (!input) return;
  let composing = false;
  let last = input.value;
  const apply = () => {
    if (last === input.value) return;
    last = input.value;
    commit(last);
  };
  input.addEventListener('compositionstart', () => { composing = true; });
  input.addEventListener('compositionend', () => { composing = false; apply(); });
  input.addEventListener('input', e => { if (!composing && !(e as InputEvent).isComposing) apply(); });
}
