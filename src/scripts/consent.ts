// Cookie choice and Google Analytics (GA4, Consent Mode v2).
// Nothing from Google loads until the visitor accepts: gtag.js is added to the page only then.
// The choice is kept in this browser as rm_consent and asked for again after 12 months.
const GA_ID = 'G-5J1KWCFVLM';
const KEY = 'rm_consent';
const MONTHS = 12;
type Choice = 'accepted' | 'rejected';

const w = window as unknown as Record<string, unknown> & { dataLayer: unknown[] };
w.dataLayer = w.dataLayer || [];
// gtag.js reads the arguments object itself, so this can't be an arrow function with a rest list.
function gtag(..._args: unknown[]) {
  w.dataLayer.push(arguments);
}
gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });

const banner = document.querySelector<HTMLElement>('[data-cc-banner]');
const panel = document.querySelector<HTMLDialogElement>('[data-cc-panel]');
const analytics = document.querySelector<HTMLInputElement>('[data-cc-analytics]');

/** What the visitor chose, or null when never asked, unreadable or older than 12 months. */
let memory: Choice | null = null; // for browsers that block storage: the choice then lasts for this page
function read(): Choice | null {
  try {
    const { choice, date } = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    const until = new Date(date);
    until.setMonth(until.getMonth() + MONTHS);
    if ((choice === 'accepted' || choice === 'rejected') && until.getTime() > Date.now()) return choice;
    return null;
  } catch {
    return memory;
  }
}

let loaded = false;
function start() {
  w[`ga-disable-${GA_ID}`] = false;
  gtag('consent', 'update', { analytics_storage: 'granted' }); // the ad settings stay denied
  if (loaded) return;
  loaded = true;
  gtag('js', new Date());
  gtag('config', GA_ID, { cookie_domain: location.hostname }); // this site only, not all of neoprototype.ca
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.append(s);
}

function stop() {
  w[`ga-disable-${GA_ID}`] = true;
  gtag('consent', 'update', { analytics_storage: 'denied' });
  // Cookies can only be deleted with the domain they were set for: this host, or one above it.
  const parts = location.hostname.split('.');
  const domains = ['', ...parts.map((_, i) => `; domain=${parts.slice(i).join('.')}`)];
  for (const c of document.cookie.split('; ')) {
    const name = c.split('=')[0];
    if (name === '_ga' || name.startsWith('_ga_')) domains.forEach((d) => (document.cookie = `${name}=; max-age=0; path=/${d}`));
  }
}

function choose(choice: Choice) {
  memory = choice;
  try {
    localStorage.setItem(KEY, JSON.stringify({ choice, date: new Date().toISOString() }));
  } catch {}
  if (choice === 'accepted') start();
  else stop();
  if (banner) banner.hidden = true;
  panel?.close();
}

function openPanel() {
  if (!panel || !analytics) return;
  analytics.checked = read() === 'accepted';
  panel.showModal(); // keeps focus inside, closes on Esc and gives focus back
}

document.addEventListener('click', (e) => {
  const el = (e.target as Element).closest('[data-cc]');
  if (!el) return;
  const act = el.getAttribute('data-cc');
  if (act === 'accept') choose('accepted');
  else if (act === 'reject') choose('rejected');
  else if (act === 'save') choose(analytics?.checked ? 'accepted' : 'rejected');
  else if (act === 'settings') openPanel();
  else if (act === 'close') panel?.close();
});
// A click on the dark area around the panel
panel?.addEventListener('click', (e) => {
  if (e.target === panel) panel.close();
});
// The choice was made or changed in another tab
window.addEventListener('storage', (e) => {
  if (e.key !== KEY) return;
  const choice = read();
  if (!choice) return;
  if (choice === 'accepted') start();
  else stop();
  if (banner) banner.hidden = true;
});

const now = read();
if (now === 'accepted') start();
else if (!now && banner) {
  // After the studio intro (home) or the game's film.
  const show = () => {
    if (document.documentElement.classList.contains('intro-on') || document.querySelector('[data-gintro]')) return void setTimeout(show, 200);
    if (!read()) banner.hidden = false;
  };
  show();
}
