import type { AvatarRotationTarget } from '../core/avatarRotation';
import { currentRotationImage } from '../st/avatarRotation';

export function ChatAvatar({ target, fallback, className }: {
  target: AvatarRotationTarget;
  fallback: string;
  className?: string;
}) {
  const image = currentRotationImage(target);
  return <img class={className} src={image ?? fallback} alt="" onError={(event) => {
    if (image && event.currentTarget.getAttribute('src') === image) event.currentTarget.src = fallback;
  }} />;
}
