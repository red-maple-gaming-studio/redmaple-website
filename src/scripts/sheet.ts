// The studio menu behind the tile on the kit and game bars: tile, X, Esc or a click outside.
const leaf = document.querySelector<HTMLButtonElement>('[data-leaf]');
const sheet = document.querySelector<HTMLElement>('[data-studio-sheet]');
function setSheet(open: boolean, focusTile = false) {
  if (!leaf || !sheet) return;
  sheet.hidden = !open;
  leaf.setAttribute('aria-expanded', String(open));
  if (focusTile) leaf.focus();
}
leaf?.addEventListener('click', () => setSheet(sheet!.hidden));
document.querySelector('[data-sheet-close]')?.addEventListener('click', () => setSheet(false, true));
document.addEventListener('click', (e) => {
  if (sheet && !sheet.hidden && !sheet.contains(e.target as Node) && !leaf!.contains(e.target as Node)) setSheet(false);
});
// Links to a section of this page
sheet?.addEventListener('click', (e) => {
  if ((e.target as Element).closest('a[href^="#"]')) setSheet(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && sheet && !sheet.hidden) setSheet(false, true);
});
