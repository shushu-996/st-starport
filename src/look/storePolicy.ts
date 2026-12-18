import { signal } from '@preact/signals';

export const customPaperLayout = signal(false);
export const pauseAvatars = signal(false);
export const pauseThoughts = signal(false);
export const policyTick = signal(0);

// Individual opt-ins. A theme can style the thought timer without taking
// ownership of avatar placement, and vice versa. User preferences stay intact.
export function policy(builtIn: boolean, preferences: {pauseExternalAvatar?: boolean; pauseExternalThought?: boolean},
                       external: boolean, capabilities: {portrait?: string; clock?: boolean} = {}) {
  const pause = !builtIn && external;
  return {
    avatar: pause && !capabilities.portrait && (preferences.pauseExternalAvatar ?? true),
    thought: pause && !capabilities.clock && (preferences.pauseExternalThought ?? true),
  };
}
