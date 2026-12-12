import type { ComponentChildren } from 'preact';

export function StudioFold({ mobile, title, meta, children, initialOpen }: {
  mobile: boolean; title: string; meta: string; children: ComponentChildren; initialOpen?: boolean;
}) {
  if (!mobile) return <>{children}</>;
  return <details class="stm-studio-fold" open={initialOpen}>
    <summary>{title}<small>{meta}</small></summary>
    {children}
  </details>;
}
