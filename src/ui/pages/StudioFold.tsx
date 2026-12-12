import type { ComponentChildren } from 'preact';

export function StudioFold({ mobile, title, meta, children }: {
  mobile: boolean; title: string; meta: string; children: ComponentChildren;
}) {
  if (!mobile) return <>{children}</>;
  return <details class="stm-studio-fold">
    <summary>{title}<small>{meta}</small></summary>
    {children}
  </details>;
}
