// Project Dragon's page text (Figma S7 order). The game is not announced:
// no story, character names or system details here until it is.
// Translations in order: vi, zh-Hans, zh-Hant, ja, ko.
import { LANGS } from './kit';

export const GAME_NAV = [
  ['about', 'The game'],
  ['story', 'Story'],
  ['characters', 'Characters'],
  ['system', 'System'],
  ['info', 'Info'],
];
export const TRAILERS = ['Announcement trailer', 'Gameplay trailer'];
// One entry per portrait tab. Real names, classes, quotes and text go here at the announcement.
const CAST_NOS = ['01', '02', '03', '04', '05', '06'];
export const CAST_LEAD = 'Six heroes, to be revealed closer to launch.';
export const CAST_JOIN = 'Join our Discord to hear about them first.';
export const CAST = CAST_NOS.map((no) => ({
  no,
  eyebrow: `No. ${no}  ·  of 06`,
  name: 'To be revealed',
  role: 'Class · to be revealed',
  quote: 'Their first words will be heard closer to launch.',
  text: 'Name, story and battle role stay under wraps for now.',
}));
export const INFO: [string, string][] = [
  ['Title', 'Project Dragon'],
  ['Genre', 'Tactics RPG'],
  ['Platforms', 'PC (Steam)'],
  ['Release date', 'To be revealed'],
  ['Players', '1'],
];
export const ROWS: [string, string][] = [
  ['Front', '#9e3d31'],
  ['Middle', '#495994'],
  ['Back', '#5a8153'],
];

const T: Record<string, string[]> = {
  'The game': ['Trò chơi', '游戏', '遊戲', 'ゲーム', '게임'],
  Story: ['Cốt truyện', '故事', '故事', 'ストーリー', '스토리'],
  Characters: ['Nhân vật', '角色', '角色', 'キャラクター', '캐릭터'],
  System: ['Hệ thống', '系统', '系統', 'システム', '시스템'],
  Info: ['Thông tin', '信息', '資訊', '情報', '정보'],
  'Coming soon': ['Sắp ra mắt', '即将推出', '即將推出', '近日公開', '출시 예정'],
  'To be revealed': ['Sẽ công bố sau', '即将揭晓', '即將揭曉', '近日公開', '추후 공개'],
  'A tactics RPG. More soon.': ['Một game nhập vai chiến thuật. Sẽ có thêm tin sớm.', '一款战术角色扮演游戏。更多消息即将公布。', '一款戰術角色扮演遊戲。更多消息即將公布。', 'タクティクスRPG。続報をお待ちください。', '택틱스 RPG. 곧 더 알려 드리겠습니다.'],
  'Wishlist on Steam': ['Thêm vào wishlist Steam', '加入 Steam 愿望单', '加入 Steam 願望清單', 'Steamでウィッシュリストに追加', 'Steam 찜하기'],
  'Announcement trailer': ['Trailer công bố', '公布预告片', '公布預告片', '発表トレーラー', '공개 트레일러'],
  'Gameplay trailer': ['Trailer gameplay', '实机预告片', '實機預告片', 'ゲームプレイトレーラー', '게임플레이 트레일러'],
  'What is this game?': ['Đây là game gì?', '这是什么游戏？', '這是什麼遊戲？', 'どんなゲーム？', '어떤 게임인가요?'],
  'Project Dragon is a tactics RPG we are making at Red Maple.': ['Project Dragon là game nhập vai chiến thuật do Red Maple thực hiện.', 'Project Dragon 是 Red Maple 正在制作的战术角色扮演游戏。', 'Project Dragon 是 Red Maple 正在製作的戰術角色扮演遊戲。', 'Project Dragonは、Red Mapleが開発中のタクティクスRPGです。', 'Project Dragon은 Red Maple이 만들고 있는 택틱스 RPG입니다.'],
  'We are keeping the rest quiet until it is ready to show.': ['Phần còn lại sẽ được giữ kín cho đến khi sẵn sàng.', '其余内容将在准备好后公布。', '其餘內容將在準備好後公布。', 'そのほかの内容は、準備ができ次第お見せします。', '나머지는 준비가 되면 보여 드리겠습니다.'],
  'The first page is still sealed.': ['Trang đầu tiên vẫn còn niêm phong.', '第一页尚未启封。', '第一頁尚未啟封。', '最初のページは、まだ封じられている。', '첫 장은 아직 봉인되어 있다.'],
  'The story will be told here when we announce the game.': ['Cốt truyện sẽ được kể tại đây khi game được công bố.', '游戏正式公布时，故事将在这里展开。', '遊戲正式公布時，故事將在這裡展開。', '物語は、ゲームの正式発表時にここで紹介します。', '스토리는 게임을 정식으로 공개할 때 이곳에서 소개합니다.'],
  'Six heroes, to be revealed closer to launch.': ['Sáu anh hùng, sẽ được công bố khi gần ngày ra mắt.', '六位英雄，将在临近发售时揭晓。', '六位英雄，將在臨近發售時揭曉。', '六人の英雄は、発売が近づいた頃に公開します。', '여섯 영웅은 출시가 가까워지면 공개합니다.'],
  'Class · to be revealed': ['Lớp nhân vật · sẽ công bố sau', '职业 · 即将揭晓', '職業 · 即將揭曉', 'クラス · 近日公開', '클래스 · 추후 공개'],
  'Their first words will be heard closer to launch.': ['Những lời đầu tiên của họ sẽ vang lên khi gần ngày ra mắt.', '他们的第一句话，将在临近发售时响起。', '他們的第一句話，將在臨近發售時響起。', '最初の言葉は、発売が近づいた頃に。', '그들의 첫마디는 출시가 가까워지면 들을 수 있습니다.'],
  'Name, story and battle role stay under wraps for now.': ['Tên, câu chuyện và vai trò chiến đấu tạm thời được giữ kín.', '姓名、故事和战斗定位暂时保密。', '姓名、故事和戰鬥定位暫時保密。', '名前、物語、戦闘での役割は、今はまだ秘密です。', '이름과 이야기, 전투 역할은 아직 비밀입니다.'],
  'Join our Discord to hear about them first.': ['Tham gia Discord để biết tin sớm nhất.', '加入我们的 Discord，抢先获取消息。', '加入我們的 Discord，搶先獲得消息。', 'Discordに参加して、最新情報をいち早くチェック。', 'Discord에 참여해 가장 먼저 소식을 받아 보세요.'],
  ...Object.fromEntries(CAST_NOS.map((n) => [`No. ${n}  ·  of 06`, [`Số ${n} · trên 06`, `第 ${n} 位 · 共 06 位`, `第 ${n} 位 · 共 06 位`, `No. ${n} · 全06名`, `No. ${n} · 총 06명`]])),
  'Game system': ['Hệ thống game', '游戏系统', '遊戲系統', 'ゲームシステム', '게임 시스템'],
  'Red Maple Gaming Studio presents': ['Red Maple Gaming Studio giới thiệu', 'Red Maple Gaming Studio 呈献', 'Red Maple Gaming Studio 呈獻', 'Red Maple Gaming Studio が贈る', 'Red Maple Gaming Studio 제공'],
  'Project Dragon · working title': ['Project Dragon · tên tạm thời', 'Project Dragon · 暂定名', 'Project Dragon · 暫定名', 'Project Dragon · 仮題', 'Project Dragon · 가제'],
  Wishlist: ['Wishlist', '愿望单', '願望清單', 'ウィッシュリスト', '찜하기'],
  'Raise your banner, march for your homeland': ['Giương cao ngọn cờ, tiến bước vì quê hương', '高举战旗，为故土而战', '高舉戰旗，為故土而戰', '旗を掲げ、故郷のために進め', '깃발을 들고 고향을 위해 진군하라'],
  'Picture to come': ['Hình ảnh sẽ có sau', '图片即将公布', '圖片即將公布', '画像は近日公開', '이미지 준비 중'],
  Commander: ['Chỉ huy', '指挥官', '指揮官', '指揮官', '지휘관'],
  'How it plays,': ['Cách chơi', '玩法内容，', '玩法內容，', '遊び方は、', '플레이 방식은'],
  'shown when it is ready.': ['sẽ được giới thiệu khi sẵn sàng.', '将在准备好后公布。', '將在準備好後公布。', '準備ができ次第お見せします。', '준비가 되면 보여 드리겠습니다.'],
  Point: ['Điểm nhấn', '要点', '要點', 'ポイント', '포인트'],
  Front: ['Trước', '前排', '前排', '前列', '전열'],
  Middle: ['Giữa', '中排', '中排', '中列', '중열'],
  Back: ['Sau', '后排', '後排', '後列', '후열'],
  Devlog: ['Nhật ký phát triển', '开发日志', '開發日誌', '開発日誌', '개발 일지'],
  'News from the studio as we build Project Dragon.': ['Tin từ studio trong quá trình làm Project Dragon.', '制作 Project Dragon 期间，来自工作室的消息。', '製作 Project Dragon 期間，來自工作室的消息。', 'Project Dragon 制作中のスタジオからのお知らせ。', 'Project Dragon을 만들며 전하는 스튜디오 소식.'],
  'Read more →': ['Đọc tiếp →', '阅读更多 →', '閱讀更多 →', '続きを読む →', '더 읽기 →'],
  'Swipe for more →': ['Vuốt để xem thêm →', '滑动查看更多 →', '滑動查看更多 →', 'スワイプでもっと見る →', '밀어서 더 보기 →'],
  'Read the devlog': ['Đọc nhật ký', '阅读开发日志', '閱讀開發日誌', '開発日誌を読む', '개발 일지 읽기'],
  'Product\ninformation': ['Thông tin\nsản phẩm', '产品信息', '產品資訊', '製品情報', '제품 정보'],
  Platforms: ['Nền tảng', '平台', '平台', 'プラットフォーム', '플랫폼'],
  Players: ['Số người chơi', '玩家人数', '玩家人數', 'プレイ人数', '플레이어 수'],
  'Join the Red Maple Discord': ['Tham gia Discord của Red Maple', '加入 Red Maple Discord', '加入 Red Maple Discord', 'Red MapleのDiscordに参加', 'Red Maple Discord 참여하기'],
  PageTop: ['Đầu trang', '返回顶部', '返回頂部', 'ページ上部へ', '맨 위로'],
  Title: ['Tên', '名称', '名稱', 'タイトル', '제목'],
  Genre: ['Thể loại', '类型', '類型', 'ジャンル', '장르'],
  'Tactics RPG': ['Nhập vai chiến thuật', '战术角色扮演', '戰術角色扮演', 'タクティクスRPG', '택틱스 RPG'],
  'Release date': ['Ngày phát hành', '发售日期', '發售日期', '発売日', '출시일'],
};
export const GAME_I18N: Record<string, Record<string, string>> = Object.fromEntries(
  LANGS.slice(1).map((l, i) => [l.code, Object.fromEntries(Object.entries(T).map(([k, v]) => [k, v[i]]))]),
);
