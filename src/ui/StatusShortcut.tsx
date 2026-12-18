/** Navigate to a configuration page while showing whether it is ready. */
export function StatusShortcut({ label, ready, onClick }: {
  label: string;
  ready: boolean;
  onClick: () => void;
}) {
  return <button type="button" data-stn-part="status-shortcut" data-ready={String(ready)}
    class={ready ? '' : 'warn'} aria-label={label + (ready ? '，已就绪' : '，待配置')} onClick={onClick}>
    {ready ? '✓' : '!'} {label}
  </button>;
}
