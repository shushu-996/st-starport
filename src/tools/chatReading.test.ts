import { expect, it } from 'vitest';
import { trackReading } from './chatReading';

it('does not mistake host auto-scroll for manual reading', () => {
  const chat = new EventTarget();
  const state = trackReading(chat as HTMLElement, () => 1);
  chat.dispatchEvent(new Event('scroll'));
  expect(state.busy()).toBe(false);
  expect(state.revision()).toBe(0);
});

it.each(['touchstart', 'touchmove', 'wheel'])('yields through inertia after %s without cancelling events', type => {
  let time = 0;
  const chat = new EventTarget();
  const state = trackReading(chat as HTMLElement, () => time);
  const before = state.revision();
  expect(chat.dispatchEvent(new Event(type, { cancelable: true }))).toBe(true);
  expect(state.busy()).toBe(true);
  time = 160;
  chat.dispatchEvent(new Event('scroll'));
  time = 300;
  expect(state.busy()).toBe(true);
  time = 400;
  chat.dispatchEvent(new Event('scroll'));
  expect(state.busy()).toBe(false);
  expect(state.revision()).not.toBe(before);
});
