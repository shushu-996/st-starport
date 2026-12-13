import { describe, expect, it, vi } from 'vitest';
import { applyGlobalWorldBookChange, syncWorldInfoSelectElement } from './worldInfoGlobal';

const names = ['保留', 'AbC', '甲|乙,丙', 'abc'];

function select(labels: string[]) {
  const options = labels.map((textContent, i) => ({ value: String(i), textContent, selected: false }));
  return { options } as unknown as HTMLSelectElement;
}

describe('global worldbook identity', () => {
  it('matches exact option labels without expanding a selection to its case siblings', () => {
    const el = select(names);
    expect(syncWorldInfoSelectElement(el, ['abc', '保留'])).toEqual(['0', '3']);
    expect(syncWorldInfoSelectElement(el, ['AbC'])).toEqual(['1']);
    expect(syncWorldInfoSelectElement(el, ['AbC', 'abc'])).toEqual(['1', '3']);
    expect(syncWorldInfoSelectElement(el, ['ABC'])).toEqual([]);
  });

  it('keeps Luker native selections, success status and silent Select2 sync aligned', async () => {
    const el = select(names);
    const trigger = vi.fn();
    const wi = {
      world_names: names,
      selected_world_info: ['保留', 'abc'],
      setGlobalWorldInfoSelection(name: string, on: boolean) {
        this.selected_world_info = on ? [...this.selected_world_info, name] : this.selected_world_info.filter(n => n !== name);
      },
    };
    const change = (on: boolean) => applyGlobalWorldBookChange('AbC', on, { wi, getSelectEl: () => el, jq: () => ({ trigger }) });
    expect(await change(true)).toBe(true);
    expect(await change(false)).toBe(true);
    expect(wi.selected_world_info).toEqual(['保留', 'abc']);
    expect(Array.from(el.options).filter(o => o.selected).map(o => o.textContent)).toEqual(['保留', 'abc']);
    expect(trigger.mock.calls).toEqual([['change.select2'], ['change.select2']]);
  });

  it('changes just the requested TRT books in sequence, including mixed case and punctuation', async () => {
    const el = select(names);
    const wi = { world_names: names, selected_world_info: ['保留'], world_info: { globalSelect: ['保留'] } };
    const trigger = vi.fn((ev: string) => {
      if (ev === 'change') {
        wi.selected_world_info = Array.from(el.options).filter(o => o.selected).map(o => wi.world_names[Number(o.value)]);
      }
    });
    const change = (name: string, on: boolean) => applyGlobalWorldBookChange(name, on, { wi, getSelectEl: () => el, jq: () => ({ trigger }) });
    expect(await change('abc', true)).toBe(true);
    expect(wi.selected_world_info).toEqual(['保留', 'abc']);
    expect(await change('AbC', true)).toBe(true);
    expect(wi.selected_world_info).toEqual(['保留', 'AbC', 'abc']);
    expect(await change('甲|乙,丙', true)).toBe(true);
    expect(await change('abc', false)).toBe(true);
    expect(wi.selected_world_info).toEqual(['保留', 'AbC', '甲|乙,丙']);
    expect(wi.world_info.globalSelect).toEqual(wi.selected_world_info);
    expect(await change('ABC', false)).toBe(false);
    expect(await change('ABC', true)).toBe(false);
    expect(wi.selected_world_info).toEqual(['保留', 'AbC', '甲|乙,丙']);
    expect(trigger).toHaveBeenCalledTimes(4);
  });

  it('refreshes the TRT catalog for a newly imported exact name before using a unique legacy alias', async () => {
    const save = vi.fn();
    const wi = {
      world_names: ['abc', 'Legacy'],
      selected_world_info: ['abc'],
      updateWorldInfoList() { this.world_names = ['abc', 'Legacy', 'AbC']; },
    };
    const deps = { wi, save, emitSettingsUpdated: vi.fn(), getSelectEl: () => null };
    expect(await applyGlobalWorldBookChange('AbC', true, deps)).toBe(true);
    expect(wi.selected_world_info).toEqual(['abc', 'AbC']);
    expect(await applyGlobalWorldBookChange('legacy', true, deps)).toBe(true);
    expect(wi.selected_world_info).toEqual(['abc', 'AbC', 'Legacy']);
    expect(save).toHaveBeenCalledTimes(2);
  });
});
