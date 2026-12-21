// Let focused controls and overlays own their keyboard interactions.
export function ignoresStudyKey(e: KeyboardEvent) {
  if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.repeat ||
      e.metaKey || e.altKey || e.ctrlKey || e.shiftKey || document.hidden) return true;
  const target = e.target instanceof HTMLElement ? e.target : document.activeElement;
  const controls = 'button,a[href],input,textarea,select,summary,[role="button"],[role="radiogroup"],[role="textbox"],[role="combobox"],[role="listbox"]';
  return (target instanceof HTMLElement && target.isContentEditable) ||
    !!target?.closest(controls) || !!document.querySelector('dialog[open],[role="dialog"]:not([aria-hidden="true"]),[aria-modal="true"]');
}
