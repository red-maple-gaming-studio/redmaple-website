// Project Dragon's characters: portrait tabs and the previous/next arrows show one character at a time.
const cast = document.querySelector<HTMLElement>('[data-cast]');
if (cast) {
  const tabs = [...cast.querySelectorAll<HTMLButtonElement>('[role=tab]')];
  const show = (n: number) => {
    const at = (n + tabs.length) % tabs.length;
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === at));
      tab.tabIndex = i === at ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')!)!.hidden = i !== at;
    });
    return tabs[at];
  };
  const current = () => tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
  tabs.forEach((tab, i) => tab.addEventListener('click', () => show(i)));
  cast.querySelectorAll<HTMLElement>('[data-cast-step]').forEach((b) => b.addEventListener('click', () => show(current() + Number(b.dataset.castStep))));
  cast.querySelector('[role=tablist]')!.addEventListener('keydown', (e) => {
    const to = { ArrowRight: current() + 1, ArrowLeft: current() - 1, Home: 0, End: tabs.length - 1 }[(e as KeyboardEvent).key];
    if (to === undefined) return;
    e.preventDefault();
    show(to).focus();
  });
}
