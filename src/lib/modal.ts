// Toggling scrollbar-gutter also changes vw units in Chromium. Preserve the
// existing content width instead, without changing how vw is resolved.
export function showModal(dialog: HTMLDialogElement) {
  const root = document.documentElement;
  const gutter = innerWidth - root.clientWidth;
  if (gutter > 0) {
    root.style.setProperty('--modal-gutter', gutter + 'px');
    dialog.addEventListener('close', () => root.style.removeProperty('--modal-gutter'), { once: true });
  }
  dialog.showModal();
}
