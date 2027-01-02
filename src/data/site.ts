// Links and lists shared by every page.
import { KIT_DISCORD_URL } from './kit';

export const KIT_URL = '/kit/';
export const GAME_NAME = 'Project Dragon';
export const GAME_LINE = 'A tactics RPG. More soon.';
export const GAME_URL = '/games/project-dragon/';
// Drop the real files at these paths: pages pick them up at the next build, and leave the spot empty until then.
export const GAME_LOGO = '/games/project-dragon/logo.png';
// The same logo, larger, for the hero and the box art.
export const GAME_LOGO_LARGE = '/games/project-dragon/s7/logo-large.webp';
// Steam page of the game. Empty until it exists: the Wishlist buttons are not links until then.
export const GAME_STEAM_URL = '';
export const GAME_INTRO = '/games/project-dragon/intro.mp4';
export const GAME_POSTER = '/games/project-dragon/intro-poster.jpg';
// The same film cut square (the middle of the frame), for phones and other tall screens.
export const GAME_INTRO_SQUARE = '/games/project-dragon/intro-square.mp4';
export const GAME_POSTER_SQUARE = '/games/project-dragon/intro-square-poster.jpg';
// The art on the game page's menu button. Swap this one path to change it.
export const GAME_MENU_ART = GAME_LOGO;

// The Sprite Lab page (pages/sprite-lab.astro) and its slide on the home page
export const LAB_NAME = 'Sprite Lab';
export const LAB_URL = '/sprite-lab/';
export const LAB_EMBLEM = '/sprite-lab/emblem.webp';
// Where "How we make them" goes. Swap this one path when there is a page or post about it.
export const LAB_HOW_URL = '/devlog/';

// The Visual Novel Kit: its slide on the home page. No page of its own yet.
export const VN_NAME = 'Visual Novel Kit';
export const VN_LOGO = '/vn-kit/logo.webp';
export const VN_LOGO_SMALL = '/vn-kit/logo-sm.webp';

// The picture shown when a page's link is shared (Base.astro's image prop).
export const SHARE_IMAGE = {
  src: '/art/red-maple-share.jpg',
  width: 1200,
  height: 630,
  alt: 'Red Maple: a knight in a red cape stands on a hill in front of a full moon, red maple leaves in the wind',
};

/** Links to other sites open in a new tab. */
export const ext = (href: string) => (href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {});

export const DISCORD_URL = KIT_DISCORD_URL;
export const CONTACT_EMAIL = 'info@neoprototype.ca';
export const CONTACT_MAILTO = `mailto:${CONTACT_EMAIL}?subject=Red%20Maple%20Gaming%20Studio`;
// The studio's accounts, in the order every social row shows them: those on the Turn-Based RPG Kit page of neoprototype.ca,
// plus the studio's YouTube channel. Only networks with a real address belong here.
export const SOCIALS = [
  { key: 'discord', name: 'Discord', href: DISCORD_URL },
  { key: 'facebook', name: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61569828615807' },
  { key: 'instagram', name: 'Instagram', href: 'https://www.instagram.com/noreplyneop/' },
  { key: 'linkedin', name: 'LinkedIn', href: 'https://www.linkedin.com/company/96636205/' },
  { key: 'youtube', name: 'YouTube', href: 'https://www.youtube.com/channel/UCQdT1jyFalKTMjeDrqmLiWQ' },
];

export const NAV = [
  { href: '/games/', label: 'Games', icon: 'squad' },
  { href: '/devlog/', label: 'Devlog', icon: 'scroll' },
  { href: '/tools/', label: 'Tools', icon: 'settings' },
  { href: '/studio/', label: 'Studio', icon: 'camp' },
];

export const UTIL = [
  { href: '/studio/#contact', label: 'Join the studio' },
  { href: '/press-kit/', label: 'Press kit' },
  { href: '/studio/#contact', label: 'Support' },
  { href: DISCORD_URL, label: 'Discord' },
];

// The devlog admin (worker/SETUP.md, step 7) is at https://redmaple-devlog-admin.<name>.workers.dev/
// Put only the <name> of the Cloudflare account here. While it is empty, there is no Sign in link.
const WORKERS_DEV_NAME: string = 'nam-phan-8a8';
export const ADMIN_URL = WORKERS_DEV_NAME && `https://redmaple-devlog-admin.${WORKERS_DEV_NAME}.workers.dev/`;

export const FOOTER_LINKS = [
  { href: '/studio/#contact', label: 'Contact us' },
  { href: '/studio/#contact', label: 'Support' },
  { href: '/press-kit/', label: 'Press kit' },
  { href: '#', label: 'Privacy' },
  { href: '#', label: 'Legal' },
];
