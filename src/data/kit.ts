// Turn-Based RPG Kit pages: links, copy lists and the page language strings.
import tutorialsJson from './kit-tutorials.json';

export const KIT_NAME = 'Turn-Based RPG Kit';
// Until the Unity Asset Store pages are live, both go to the Lite Kit / Core Kit table on the kit page.
export const CORE_URL = '/kit/#compare';
export const LITE_URL = '/kit/#compare';
export const LITE_VERSION = 'v1.0.5';
export const GET_CORE = 'Get Core Kit';
export const GET_LITE = 'Get Lite Kit (Free)';
// The studio's Discord invite, used on every page (see site.ts).
export const KIT_DISCORD_URL = 'https://discord.gg/zpW6JG34F';

export const KIT_TABS = [
  { key: 'overview', href: '/kit/', label: 'Overview' },
  { key: 'docs', href: '/kit/docs/', label: 'Docs' },
  { key: 'api', href: '/kit/api/', label: 'API' },
  { key: 'tutorials', href: '/kit/tutorials/', label: 'Tutorials' },
];

const UNITY_MARKS = 'Unity and Made with Unity are trademarks or registered trademarks of Unity Technologies or its affiliates in the U.S. and elsewhere.';
// Unity's own notice wording, for the kit pages and for the home page.
export const UNITY_NOTICE =
  `Built for Unity® 6 LTS. The Turn-Based RPG Kit is not sponsored by or affiliated with Unity Technologies or its affiliates. ${UNITY_MARKS}`;
export const UNITY_NOTICE_SITE = `This website is not sponsored by or affiliated with Unity Technologies or its affiliates. ${UNITY_MARKS}`;

export interface Tutorial {
  slug: string;
  title: string;
  meta: string[];
  intro: string;
  before: string;
  steps: { title: string; text: string; shots: { src: string; caption: string; w: number; h: number }[] }[];
  endTitle: string;
  end: string;
}
export const TUTORIALS: Tutorial[] = tutorialsJson;
// The short tutorials' pictures and clips, and the picture on each card.
export const TUTORIAL_MEDIA = '/kit/tutorials/short';
export const TUTORIAL_CARDS: Record<string, string> = {
  'start-here-your-first-battle': 'card-1',
  'make-your-first-class': 'card-2',
  'make-a-trait-for-class-gear': 'card-3',
  'make-a-small-battle-and-play-test-it': 'card-4',
  'build-your-battle-as-a-game': 'card-5',
};
export const tutorialHref = (slug: string) => `/kit/tutorials/${slug}/`;

export const WHY = [
  { title: 'Everything in one window', text: 'Classes, traits, gear, damage and scenarios share one side menu, one search and one path bar.' },
  { title: 'Data you own', text: 'Plain JSON files in your project, checked by the editor, read by a small C# API.' },
  { title: 'Test as you build', text: 'Set up a scenario and play test the battle without writing code.' },
];

export type Edition = 'Lite Kit + Core Kit' | 'Core Kit';
export const FEATURES: { title: string; text: string; image: string; edition: Edition }[] = [
  { title: 'Classes and promotions', text: 'Tier 1 to 3 plus Boss, promotion trees with more than one parent, growth ranges per level.', image: 'w5-076-dark', edition: 'Lite Kit + Core Kit' },
  { title: 'Traits', text: 'One shared library built from 7 parts: trigger, chance, target, action, value, condition and limits.', image: 'w5-018-dark', edition: 'Lite Kit + Core Kit' },
  { title: 'Class gear', text: 'Attack, armor and shield gear that belongs to a class, with ranges and advantage over armor.', image: 'w5-025-dark', edition: 'Lite Kit + Core Kit' },
  { title: 'Damage tuning', text: 'Tune the numbers the battle formula uses and see who hits whom for how much.', image: 'w5-039-dark', edition: 'Lite Kit + Core Kit' },
  { title: 'Scenario Builder and play test', text: 'Place both teams on a tile map, set goals, then play. Every attack plays in a battle scene.', image: 'w5-053-dark', edition: 'Lite Kit + Core Kit' },
  { title: 'Units and levels', text: 'Named characters made from a class. They earn XP, level up and promote to the next tier.', image: 'w3-02-units-dark', edition: 'Lite Kit + Core Kit' },
  { title: 'Terrain painting', text: 'Move costs, who can enter and terrain traits, painted tile by tile on scenario maps.', image: 'w3-06-scenario-terrain-dark', edition: 'Core Kit' },
  { title: 'Portraits and conversations', text: 'Face images and talk sprites for the conversations before and during a battle.', image: 'w3-07-portraits-dark', edition: 'Core Kit' },
  { title: 'Consumables', text: 'Potions and other items that fire traits when used, with a carry limit per unit.', image: 'w3-05-consumables-dark', edition: 'Core Kit' },
];

type Cell = true | false | string;
export const COMPARE: { feature: string; lite: Cell; note?: string; core: Cell; ai?: boolean }[] = [
  { feature: 'Game sets, Home, Settings and Search', lite: true, core: true },
  { feature: 'Classes, tier tree and promotions', lite: true, core: true },
  { feature: 'Units', lite: true, note: 'gear lists view only', core: true },
  { feature: 'Traits and class gear', lite: true, core: true },
  { feature: 'Rules: teams, move types, tiers, rarity', lite: true, core: true },
  { feature: 'Formulas: battle, damage, XP and levels', lite: true, core: true },
  { feature: 'Scenario Builder and play test', lite: true, note: 'no conversations or terrain painting', core: true },
  { feature: 'Equipment and consumables', lite: 'View only', core: true },
  { feature: 'Terrain', lite: 'View only', core: true },
  { feature: 'Portraits and conversations', lite: 'View only', core: true },
  { feature: 'Resources (gold and currencies)', lite: 'View only', core: true },
  { feature: 'Class animations', lite: 'View only', core: true },
  { feature: 'Six languages, Dark and White themes', lite: true, core: true },
  { feature: 'C# runtime and full source code', lite: true, core: true },
  { feature: 'AI Connection (MCP)', lite: 'Included, edits every kind and field like Core Kit', core: 'Included', ai: true },
  { feature: 'Sample game set', lite: 'Lite parts only', core: 'Full Sample Kingdom' },
  { feature: 'Support', lite: 'Discord community', core: 'Discord and support email' },
  { feature: 'Paid add-ons later', lite: false, core: true },
];

export const GET = [
  { title: 'Full C# source code', text: 'Every editor and the runtime layer, in the namespace RedMapleGS.' },
  { title: 'A sample to start from', text: 'The Sample Kingdom game set and a demo battle scene you can play right away.' },
  { title: 'Docs and a Discord server', text: 'Step-by-step guides on this site, and a place to ask questions.' },
  { title: 'Made for Unity 6 LTS', text: 'Made for Unity 6 LTS (6000.0). No sign-up, no DRM, no time limit.' },
];
export const ACTION = [
  { image: 'w5-055-dark', caption: 'Conversation before the battle' },
  { image: 'w5-056-dark', caption: 'Player phase' },
  { image: 'w5-057-dark', caption: 'Pick where to go' },
  { image: 'w5-058-dark', caption: 'Attack scene' },
  { image: 'w5-059-dark', caption: 'Enemy phase' },
  { image: 'w5-060-dark', caption: 'Victory' },
];

export const FAQ = [
  { q: 'Do I need to write code?', a: 'No. You design classes, rules and battles in the editor and play test them without code. To read the data in your own game you use the small C# API.' },
  { q: 'What does the kit make?', a: 'The data for a tactics RPG (classes, units, traits, items and rules) and battles you can play test. Your game’s menus, story and art stay yours.' },
  { q: 'Can I start with Lite Kit and move to Core Kit?', a: 'Yes. Both use the same data files and folders, so every game set you made in Lite Kit opens in Core Kit as it is.' },
  { q: 'Which languages does the editor speak?', a: 'Six: English, Tiếng Việt, Simplified Chinese, Traditional Chinese, Japanese and Korean. Pick one in Settings › Appearance & language.' },
  { q: 'Which Unity version do I need?', a: 'The kit is made for Unity 6 LTS (6000.0).' },
  { q: 'Where do I get help?', a: 'The docs on this site, and our Discord server.' },
];

// ---------- Page languages (Docs and Tutorials) ----------
export const LANGS = [
  { code: 'en', name: 'English' },
  { code: 'vi', name: 'Tiếng Việt' },
  { code: 'zh-Hans', name: '简体中文' },
  { code: 'zh-Hant', name: '繁體中文' },
  { code: 'ja', name: '日本語' },
  { code: 'ko', name: '한국어' },
];

// Labels around the guides. Editor names match the kit's own translations. The guides themselves are English for now.
// Order: vi, zh-Hans, zh-Hant, ja, ko.
const T: Record<string, [string, string, string, string, string]> = {
  Overview: ['Tổng quan', '概览', '概覽', '概要', '개요'],
  Docs: ['Tài liệu', '文档', '文件', 'ドキュメント', '문서'],
  'Short tutorials': ['Hướng dẫn ngắn', '短教程', '短教學', '短いチュートリアル', '짧은 튜토리얼'],
  Tutorials: ['Hướng dẫn', '教程', '教學', 'チュートリアル', '튜토리얼'],
  START: ['BẮT ĐẦU', '入门', '入門', 'はじめに', '시작'],
  EDITORS: ['TRÌNH SOẠN', '编辑器', '編輯器', 'エディター', '에디터'],
  TEST: ['CHẠY THỬ', '测试', '測試', 'テスト', '테스트'],
  MORE: ['THÊM', '更多', '更多', 'その他', '더 보기'],
  'Docs home': ['Trang tài liệu', '文档首页', '文件首頁', 'ドキュメントのホーム', '문서 홈'],
  'Getting started': ['Bắt đầu', '快速入门', '快速入門', 'はじめての方へ', '시작하기'],
  'Install and use': ['Cài đặt và dùng', '安装与使用', '安裝與使用', 'インストールと使い方', '설치와 사용'],
  Examples: ['Ví dụ', '示例', '範例', '例', '예제'],
  Classes: ['Lớp', '职业', '職業', 'クラス', '클래스'],
  Traits: ['Đặc điểm', '特质', '特質', '特性', '특성'],
  'Class gear': ['Trang bị lớp', '职业装备', '職業裝備', 'クラス装備', '클래스 장비'],
  Equipment: ['Trang bị', '装备', '裝備', '装備', '장비'],
  Consumables: ['Vật phẩm tiêu hao', '消耗品', '消耗品', '消耗品', '소모품'],
  Formula: ['Công thức', '公式', '公式', '計算式', '공식'],
  Terrain: ['Địa hình', '地形', '地形', '地形', '지형'],
  Portraits: ['Chân dung', '头像', '頭像', 'ポートレート', '초상화'],
  Settings: ['Cài đặt', '设置', '設定', '設定', '설정'],
  'Scenario Builder': ['Trình dựng kịch bản', '剧本编辑器', '劇本編輯器', 'シナリオビルダー', '시나리오 빌더'],
  Playtest: ['Chơi thử', '试玩', '試玩', 'テストプレイ', '플레이 테스트'],
  'Search and shortcuts': ['Tìm kiếm và phím tắt', '搜索与快捷键', '搜尋與快速鍵', '検索とショートカット', '검색과 단축키'],
  'Data files': ['Tệp dữ liệu', '数据文件', '資料檔案', 'データファイル', '데이터 파일'],
  'C# API': ['C# API', 'C# API', 'C# API', 'C# API', 'C# API'],
  'MCP instructions': ['Hướng dẫn MCP', 'MCP 说明', 'MCP 說明', 'MCP の手順', 'MCP 안내'],
  Changelog: ['Nhật ký thay đổi', '更新日志', '更新日誌', '変更履歴', '변경 기록'],
  'On this page': ['Trên trang này', '本页内容', '本頁內容', 'このページの内容', '이 페이지에서'],
  Previous: ['Trước', '上一页', '上一頁', '前へ', '이전'],
  Next: ['Tiếp', '下一页', '下一頁', '次へ', '다음'],
  'All tutorials': ['Tất cả hướng dẫn', '全部教程', '全部教學', 'すべてのチュートリアル', '모든 튜토리얼'],
  'Docs menu': ['Menu tài liệu', '文档菜单', '文件選單', 'ドキュメントメニュー', '문서 메뉴'],
  'Before you start': ['Trước khi bắt đầu', '开始之前', '開始之前', '始める前に', '시작하기 전에'],
  'Start tutorial': ['Bắt đầu hướng dẫn', '开始教程', '開始教學', 'チュートリアルを始める', '튜토리얼 시작'],
  'Ask on Discord': ['Hỏi trên Discord', '在 Discord 提问', '在 Discord 提問', 'Discord で質問', 'Discord에서 질문하기'],
  'Search the docs': ['Tìm trong tài liệu', '搜索文档', '搜尋文件', 'ドキュメントを検索', '문서 검색'],
  'Get Lite Kit (Free)': ['Tải Lite Kit (Miễn phí)', '获取 Lite Kit（免费）', '取得 Lite Kit（免費）', 'Lite Kit を入手（無料）', 'Lite Kit 받기(무료)'],
  'Get Core Kit': ['Tải Core Kit', '获取 Core Kit', '取得 Core Kit', 'Core Kit を入手', 'Core Kit 받기'],
  'This page is in English for now. Only the menus are translated.': [
    'Trang này hiện chỉ có tiếng Anh. Mới dịch phần menu.',
    '本页内容目前只有英文，仅菜单已翻译。',
    '本頁內容目前只有英文，僅選單已翻譯。',
    'このページの本文は現在英語のみです。翻訳済みなのはメニューだけです。',
    '이 페이지의 본문은 아직 영어로만 제공됩니다. 메뉴만 번역되어 있습니다.',
  ],
};
export const I18N: Record<string, Record<string, string>> = Object.fromEntries(
  LANGS.slice(1).map((l, i) => [l.code, Object.fromEntries(Object.entries(T).map(([k, v]) => [k, v[i]]))]),
);
