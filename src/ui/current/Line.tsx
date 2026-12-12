export function CurrentLine({ icon, label, value, onClick }: { icon: string; label: string; value?: string; onClick: () => void }) {
  return (
    <button type="button" class="stm-current-line" onClick={onClick}>
      <i class={'fa-solid fa-' + icon} aria-hidden="true" />
      <span class="stm-current-label">{label}</span>
      {value && <span class="stm-current-value">{value}</span>}
      <i class="fa-solid fa-chevron-right" aria-hidden="true" />
    </button>
  );
}
