// Project Dragon's characters: portrait tabs, their arrow keys and the previous/next buttons show one character at a time.
const cast = document.querySelector<HTMLElement>('[data-cast]');
if (cast) {
  const row = cast.querySelector<HTMLElement>('[role=tablist]')!;
  const tabs = [...row.querySelectorAll<HTMLButtonElement>('[role=tab]')];
  const items = [...cast.querySelectorAll<HTMLElement>('[data-cast-item]')];
  let at = 0;
  const show = (n: number) => {
    at = (n + tabs.length) % tabs.length;
    items.forEach((item, i) => (item.hidden = i !== at));
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === at));
      tab.tabIndex = i === at ? 0 : -1;
    });
    cast.querySelector('[role=tabpanel]')!.setAttribute('aria-labelledby', tabs[at].id);
    cast.querySelector('[data-cast-at]')!.textContent = String(at + 1).padStart(2, '0');
    // On phones the portraits scroll sideways: bring the chosen one to the middle without moving the page.
    row.scrollTo({ left: tabs[at].offsetLeft - (row.clientWidth - tabs[at].offsetWidth) / 2 });
  };
  tabs.forEach((tab, i) => tab.addEventListener('click', () => show(i)));
  cast.querySelectorAll<HTMLElement>('[data-cast-step]').forEach((b) => b.addEventListener('click', () => show(at + Number(b.dataset.castStep))));
  row.addEventListener('keydown', (e) => {
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    show(to);
    tabs[at].focus({ preventScroll: true });
  });
}
