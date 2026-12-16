// Measure field borders against the nearest visible card, not the viewport.
() => {
  const issues = [];
  const fields = 'textarea, input:not([type=range],[type=hidden],[type=checkbox],[type=radio],[type=color],[type=file]), select, button[aria-haspopup=listbox], [data-stn-part=search-box]';
  for (const field of document.querySelectorAll(fields)) {
    const rect = field.getBoundingClientRect();
    if (rect.width < 26 || rect.height < 14 || getComputedStyle(field).visibility !== 'visible') continue;
    for (let p = field.parentElement; p && p !== document.body; p = p.parentElement) {
      const box = p.getBoundingClientRect();
      if (!box.width || box.height < rect.height + 10) continue;
      const style = getComputedStyle(p);
      const border = parseFloat(style.borderRightWidth) && style.borderRightColor !== 'rgba(0, 0, 0, 0)';
      if (!border && style.borderImageSource === 'none' && !p.matches('.st-ps-inline-editor,.stm-flat-card,.stn-sheet-body,.mem-window,dialog,[role=dialog]')) continue;
      const left = Math.round(rect.left - box.left), right = Math.round(box.right - rect.right);
      if (Math.min(left,right) < 5) issues.push({parent:p.className, field:field.className, left, right});
      break;
    }
  }
  return issues;
}
