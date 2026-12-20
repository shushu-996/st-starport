// Each slot owns only the handle returned by its own toastr call. Passing
// undefined to toastr.clear would dismiss every extension's notifications.
export function timedNotice() {
  let dismiss: (() => void) | undefined;
  function close() { dismiss?.(); }
  function show(kind: 'info' | 'success' | 'warning', text: string, title: string, ms: number, action?: () => void) {
    close();
    const host = window.toastr;
    if (!host?.[kind]) return;
    const handle = host[kind](text, title, {
      closeButton: true, timeOut: ms, extendedTimeOut: 0, closeOnHover: false,
      hideDuration: 150, onclick: action,
    });
    if (!handle) return;
    const timer = setTimeout(close, ms + 300);
    dismiss = () => {
      dismiss = undefined;
      clearTimeout(timer);
      if (handle[0]?.isConnected === false || handle.isConnected === false) return;
      try {
        if (host.clear) {
          host.clear(handle, { force: true });
          handle.finish?.();
        } else handle.remove?.();
      } catch { /* Some hosts expose only their own timeout. */ }
    };
  }
  return { show, close };
}
