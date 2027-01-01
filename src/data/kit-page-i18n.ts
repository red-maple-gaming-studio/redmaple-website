// The kit page (/kit/) in the other five languages. The keys are the page's English words, as written in kit.ts and index.astro.
// Names stay in English: Turn-Based RPG Kit, Lite Kit, Core Kit, Ember Oath, Sample Kingdom, Unity. Game terms match the kit's own editor.
// Order: vi, zh-Hans, zh-Hant, ja, ko.
import { I18N, LANGS, LITE_VERSION } from './kit';
import { PARTS } from './ember-oath';

const N = PARTS.length;
export const SERIES_LABEL = `New tutorial series · ${N} parts · With video`;
export const DEMO_NOTE = `A mini web version of Lite Kit ${LITE_VERSION}, made for this page. The full editor in Unity has much more detail. Nothing you change here is saved.`;

const T: Record<string, [string, string, string, string, string]> = {
  // Hero
  'Build your tactics RPG inside Unity.': ['Làm game nhập vai chiến thuật ngay trong Unity.', '在 Unity 中打造你的战术 RPG。', '在 Unity 中打造你的戰術 RPG。', 'Unity の中でタクティクス RPG を作ろう。', 'Unity 안에서 택틱스 RPG를 만드세요.'],
  'Design classes, traits, gear and damage in one editor window, then play test the battle without writing code.': [
    'Thiết kế lớp, đặc điểm, trang bị và sát thương trong một cửa sổ, rồi chơi thử trận đấu mà không cần viết code.',
    '在一个编辑器窗口中设计职业、特质、装备和伤害，无需编写代码即可试玩战斗。',
    '在一個編輯器視窗中設計職業、特質、裝備和傷害，不必寫程式就能試玩戰鬥。',
    'クラス、特性、装備、ダメージを 1 つのエディターウィンドウで設計し、コードを書かずに戦闘をテストプレイできます。',
    '하나의 에디터 창에서 클래스, 특성, 장비, 대미지를 설계하고 코드 없이 전투를 플레이 테스트하세요.',
  ],
  'Coming soon to the Unity Asset Store': ['Sắp có trên Unity Asset Store', '即将登陆 Unity Asset Store', '即將登上 Unity Asset Store', 'Unity Asset Store で近日公開', 'Unity Asset Store 출시 예정'],
  [DEMO_NOTE]: [
    `Bản web thu nhỏ của Lite Kit ${LITE_VERSION}, làm riêng cho trang này. Trình soạn đầy đủ trong Unity có nhiều chi tiết hơn. Những gì bạn thay đổi ở đây không được lưu.`,
    `这是专为本页制作的 Lite Kit ${LITE_VERSION} 迷你网页版。Unity 中的完整编辑器有更多细节。你在这里的更改不会保存。`,
    `這是專為本頁製作的 Lite Kit ${LITE_VERSION} 迷你網頁版。Unity 中的完整編輯器有更多細節。你在這裡的變更不會儲存。`,
    `このページ用に作った Lite Kit ${LITE_VERSION} のミニ Web 版です。Unity の完全なエディターには、さらに多くの機能があります。ここでの変更は保存されません。`,
    `이 페이지를 위해 만든 Lite Kit ${LITE_VERSION}의 미니 웹 버전입니다. Unity의 전체 에디터는 훨씬 더 자세합니다. 여기서 바꾼 내용은 저장되지 않습니다.`,
  ],
  'Class editor': ['Trình soạn lớp', '职业编辑器', '職業編輯器', 'クラスエディター', '클래스 에디터'],
  Home: ['Trang chủ', '主页', '主頁', 'ホーム', '홈'],
  'Equipment, a tab for Core Kit only': ['Trang bị, thẻ chỉ có trong Core Kit', '装备，仅 Core Kit 提供的标签页', '裝備，僅 Core Kit 提供的分頁', '装備（Core Kit 専用のタブ）', '장비, Core Kit 전용 탭'],

  // Why
  'Everything in one window': ['Tất cả trong một cửa sổ', '一个窗口，包含一切', '一個視窗，包含一切', 'すべてを 1 つのウィンドウに', '모든 것을 하나의 창에서'],
  'Classes, traits, gear, damage and scenarios share one side menu, one search and one path bar.': [
    'Lớp, đặc điểm, trang bị, sát thương và kịch bản dùng chung một menu bên, một ô tìm kiếm và một thanh đường dẫn.',
    '职业、特质、装备、伤害和剧本共用一个侧边菜单、一个搜索框和一个路径栏。',
    '職業、特質、裝備、傷害和劇本共用一個側邊選單、一個搜尋框和一個路徑列。',
    'クラス、特性、装備、ダメージ、シナリオが、1 つのサイドメニュー、検索、パスバーを共有します。',
    '클래스, 특성, 장비, 대미지, 시나리오가 하나의 사이드 메뉴, 검색, 경로 표시줄을 함께 씁니다.',
  ],
  'Data you own': ['Dữ liệu là của bạn', '数据归你所有', '資料歸你所有', 'データはあなたのもの', '내 것인 데이터'],
  'Plain JSON files in your project, checked by the editor, read by a small C# API.': [
    'Các tệp JSON đơn giản trong dự án của bạn, được trình soạn kiểm tra và đọc bằng một C# API nhỏ gọn.',
    '项目中的普通 JSON 文件，由编辑器检查，通过小巧的 C# API 读取。',
    '專案中的一般 JSON 檔案，由編輯器檢查，透過小巧的 C# API 讀取。',
    'プロジェクト内のシンプルな JSON ファイルです。エディターが内容をチェックし、小さな C# API で読み込みます。',
    '프로젝트 안의 일반 JSON 파일을 에디터가 검사하고, 작은 C# API로 읽습니다.',
  ],
  'Test as you build': ['Vừa làm vừa thử', '边做边测', '邊做邊測', '作りながらテスト', '만들면서 테스트'],
  'Set up a scenario and play test the battle without writing code.': [
    'Dựng một kịch bản và chơi thử trận đấu mà không cần viết code.',
    '搭建剧本并试玩战斗，无需编写代码。',
    '搭建劇本並試玩戰鬥，不必寫程式。',
    'シナリオを用意し、コードを書かずに戦闘をテストプレイできます。',
    '시나리오를 만들고 코드 없이 전투를 플레이 테스트하세요.',
  ],

  // Features
  'What you can make': ['Bạn có thể làm gì', '你可以制作什么', '你可以製作什麼', '作れるもの', '만들 수 있는 것'],
  [SERIES_LABEL]: [`Loạt hướng dẫn mới · ${N} phần · Có video`, `全新系列教程 · 共 ${N} 部分 · 附视频`, `全新系列教學 · 共 ${N} 部分 · 附影片`, `新しいチュートリアルシリーズ · 全 ${N} パート · 動画付き`, `새 튜토리얼 시리즈 · ${N}부 · 영상 포함`],
  'Build Ember Oath': ['Xây dựng Ember Oath', '制作 Ember Oath', '製作 Ember Oath', 'Ember Oath を作る', 'Ember Oath 만들기'],
  'See everything on this page come together in one game. Seven parts take you from an empty game set to a finished tactics RPG chapter: a weapon triangle, heroes and bandits, a bridge map and an ambush.': [
    'Xem mọi thứ trên trang này kết hợp lại trong một game. Bảy phần đưa bạn từ một bộ game trống đến một chương nhập vai chiến thuật hoàn chỉnh: tam giác vũ khí, anh hùng và thổ phỉ, bản đồ cây cầu và một trận phục kích.',
    '看看本页的一切如何汇集成一款游戏。七个部分带你从空白游戏集做到完整的战术 RPG 章节：武器相克、英雄与山贼、桥梁地图和一场伏击。',
    '看看本頁的一切如何匯集成一款遊戲。七個部分帶你從空白遊戲集做到完整的戰術 RPG 章節：武器相剋、英雄與山賊、橋樑地圖和一場伏擊。',
    'このページのすべてが 1 つのゲームにまとまる様子を見てみましょう。全 7 パートで、空のゲームセットからタクティクス RPG の 1 章を完成させます。武器の三すくみ、英雄と山賊、橋のマップ、そして待ち伏せが登場します。',
    '이 페이지의 모든 것이 하나의 게임으로 완성되는 과정을 확인하세요. 7부에 걸쳐 빈 게임 세트에서 시작해 택틱스 RPG의 한 챕터를 완성합니다. 무기 상성, 영웅과 산적, 다리 맵, 매복이 등장합니다.',
  ],
  'Parts 1 to 5 need no code.': ['Phần 1 đến 5 không cần code.', '第 1 至 5 部分无需代码。', '第 1 至 5 部分不需要寫程式。', 'パート 1～5 はコード不要です。', '1~5부는 코드가 필요 없습니다.'],
  'Start the series': ['Bắt đầu loạt bài', '开始学习', '開始學習', 'シリーズを始める', '시리즈 시작하기'],
  'Watch the finished game': ['Xem game hoàn chỉnh', '观看完成的游戏', '觀看完成的遊戲', '完成したゲームを見る', '완성된 게임 보기'],
  'Classes and promotions': ['Lớp và thăng cấp', '职业与晋升', '職業與晉升', 'クラスと昇格', '클래스와 전직'],
  'Tier 1 to 3 plus Boss, promotion trees with more than one parent, growth ranges per level.': [
    'Bậc 1 đến 3 và Trùm, cây thăng cấp có thể có nhiều lớp gốc, khoảng tăng trưởng theo từng cấp.',
    '1 至 3 阶加首领，晋升树可有多个上级职业，每级都有成长范围。',
    '1 至 3 階加首領，晉升樹可有多個上級職業，每級都有成長範圍。',
    'ティア 1～3 とボス、複数の昇格元を持てる昇格ツリー、レベルごとの成長幅。',
    '티어 1~3과 보스, 여러 상위 클래스를 둘 수 있는 전직 트리, 레벨별 성장 범위.',
  ],
  'One shared library built from 7 parts: trigger, chance, target, action, value, condition and limits.': [
    'Một thư viện dùng chung, ghép từ 7 phần: kích hoạt, tỷ lệ, mục tiêu, hành động, giá trị, điều kiện và giới hạn.',
    '一个共享库，由 7 个部分组成：触发、概率、目标、动作、数值、条件和限制。',
    '一個共用庫，由 7 個部分組成：觸發、機率、目標、動作、數值、條件和限制。',
    'トリガー、確率、対象、アクション、値、条件、制限の 7 つの要素で作る共有ライブラリ。',
    '트리거, 확률, 대상, 효과, 값, 조건, 제한의 7가지 요소로 만드는 공유 라이브러리.',
  ],
  'Attack, armor and shield gear that belongs to a class, with ranges and advantage over armor.': [
    'Trang bị tấn công, giáp và khiên thuộc về từng lớp, có tầm đánh và lợi thế trước giáp.',
    '属于职业的攻击、护甲和盾牌装备，带有攻击范围和对护甲的优势。',
    '屬於職業的攻擊、護甲和盾牌裝備，帶有攻擊範圍和對護甲的優勢。',
    'クラスに属する攻撃・防具・盾の装備。射程と、防具に対する有利を設定できます。',
    '클래스에 속한 공격, 방어구, 방패 장비. 사거리와 방어구에 대한 유리함을 설정합니다.',
  ],
  'Damage tuning': ['Tinh chỉnh sát thương', '伤害调整', '傷害調整', 'ダメージ調整', '대미지 조정'],
  'Tune the numbers the battle formula uses and see who hits whom for how much.': [
    'Chỉnh các con số trong công thức trận đấu và xem ai đánh ai mất bao nhiêu máu.',
    '调整战斗公式使用的数值，查看谁对谁造成多少伤害。',
    '調整戰鬥公式使用的數值，查看誰對誰造成多少傷害。',
    '戦闘の計算式に使う数値を調整し、誰が誰にどれだけダメージを与えるかを確認できます。',
    '전투 공식에 쓰이는 수치를 조정하고 누가 누구에게 얼마나 대미지를 주는지 확인하세요.',
  ],
  'Scenario Builder and play test': ['Trình dựng kịch bản và chơi thử', '剧本编辑器与试玩', '劇本編輯器與試玩', 'シナリオビルダーとテストプレイ', '시나리오 빌더와 플레이 테스트'],
  'Place both teams on a tile map, set goals, then play. Every attack plays in a battle scene.': [
    'Đặt hai đội lên bản đồ ô, đặt mục tiêu rồi chơi. Mỗi đòn tấn công diễn ra trong một cảnh chiến đấu.',
    '在格子地图上布置双方队伍，设定目标，然后开玩。每次攻击都会在战斗场景中演出。',
    '在格子地圖上布置雙方隊伍，設定目標，然後開玩。每次攻擊都會在戰鬥場景中演出。',
    'タイルマップに両チームを配置し、目標を決めてプレイ。攻撃はすべて戦闘シーンで再生されます。',
    '타일 맵에 양 팀을 배치하고 목표를 정한 뒤 플레이하세요. 모든 공격은 전투 장면으로 재생됩니다.',
  ],
  'Units and levels': ['Đơn vị và cấp', '单位与等级', '單位與等級', 'ユニットとレベル', '유닛과 레벨'],
  'Named characters made from a class. They earn XP, level up and promote to the next tier.': [
    'Nhân vật có tên, tạo từ một lớp. Họ nhận XP, lên cấp và thăng lên bậc tiếp theo.',
    '由职业创建的有名角色。他们获得 XP、升级并晋升到下一阶。',
    '由職業建立的有名角色。他們獲得 XP、升級並晉升到下一階。',
    'クラスから作る名前付きのキャラクター。経験値を得てレベルアップし、次のティアに昇格します。',
    '클래스로 만드는 이름 있는 캐릭터. XP를 얻어 레벨을 올리고 다음 티어로 전직합니다.',
  ],
  'Terrain painting': ['Vẽ địa hình', '地形绘制', '地形繪製', '地形ペイント', '지형 페인팅'],
  'Move costs, who can enter and terrain traits, painted tile by tile on scenario maps.': [
    'Chi phí di chuyển, ai được đi vào và đặc điểm địa hình, vẽ từng ô trên bản đồ kịch bản.',
    '移动消耗、谁能进入以及地形特质，在剧本地图上逐格绘制。',
    '移動消耗、誰能進入以及地形特質，在劇本地圖上逐格繪製。',
    '移動コスト、進入できるユニット、地形の特性を、シナリオのマップに 1 タイルずつ塗れます。',
    '이동 비용, 진입 가능한 유닛, 지형 특성을 시나리오 맵에 타일 단위로 칠합니다.',
  ],
  'Portraits and conversations': ['Chân dung và hội thoại', '头像与对话', '頭像與對話', 'ポートレートと会話', '초상화와 대화'],
  'Face images and talk sprites for the conversations before and during a battle.': [
    'Ảnh khuôn mặt và sprite trò chuyện cho các đoạn hội thoại trước và trong trận đấu.',
    '用于战斗前和战斗中对话的头像图片和对话立绘。',
    '用於戰鬥前和戰鬥中對話的頭像圖片和對話立繪。',
    '戦闘前や戦闘中の会話に使う顔画像と会話用スプライト。',
    '전투 전과 전투 중 대화에 쓰는 얼굴 이미지와 대화 스프라이트.',
  ],
  'Potions and other items that fire traits when used, with a carry limit per unit.': [
    'Thuốc và các vật phẩm khác kích hoạt đặc điểm khi dùng, có giới hạn mang theo cho mỗi đơn vị.',
    '药水等物品，使用时触发特质，每个单位有携带上限。',
    '藥水等物品，使用時觸發特質，每個單位有攜帶上限。',
    '使うと特性が発動するポーションなどのアイテム。ユニットごとに所持数の上限があります。',
    '사용하면 특성이 발동하는 포션 등의 아이템. 유닛마다 소지 한도가 있습니다.',
  ],

  // In action
  'See it in action': ['Xem thực tế', '实际效果', '實際效果', '実際の画面', '실제 화면 보기'],
  'One battle, play tested in the Core Kit editor. The conversation and the painted river, forest and forts are Core Kit parts.': [
    'Một trận đấu được chơi thử trong trình soạn Core Kit. Đoạn hội thoại cùng dòng sông, khu rừng và pháo đài được vẽ là các phần của Core Kit.',
    '在 Core Kit 编辑器中试玩的一场战斗。对话以及绘制的河流、森林和堡垒属于 Core Kit 功能。',
    '在 Core Kit 編輯器中試玩的一場戰鬥。對話以及繪製的河流、森林和堡壘屬於 Core Kit 功能。',
    'Core Kit のエディターでテストプレイした 1 つの戦闘です。会話と、ペイントした川・森・砦は Core Kit の機能です。',
    'Core Kit 에디터에서 플레이 테스트한 전투입니다. 대화와 직접 칠한 강, 숲, 요새는 Core Kit 기능입니다.',
  ],
  'Conversation before the battle': ['Hội thoại trước trận', '战斗前的对话', '戰鬥前的對話', '戦闘前の会話', '전투 전 대화'],
  'Player phase': ['Giai đoạn người chơi', '玩家阶段', '玩家階段', 'プレイヤーフェイズ', '플레이어 페이즈'],
  'Pick where to go': ['Chọn nơi để đi', '选择移动位置', '選擇移動位置', '移動先を選択', '이동할 곳 고르기'],
  'Attack scene': ['Cảnh tấn công', '攻击场景', '攻擊場景', '攻撃シーン', '공격 장면'],
  'Enemy phase': ['Giai đoạn địch', '敌方阶段', '敵方階段', '敵フェイズ', '적 페이즈'],
  Victory: ['Chiến thắng', '胜利', '勝利', '勝利', '승리'],

  // Compare
  'Lite Kit or Core Kit': ['Lite Kit hay Core Kit', 'Lite Kit 还是 Core Kit', 'Lite Kit 還是 Core Kit', 'Lite Kit と Core Kit の比較', 'Lite Kit와 Core Kit 비교'],
  'Both use the same data files, so a game set made in Lite Kit opens in Core Kit as it is.': [
    'Cả hai dùng chung tệp dữ liệu, nên bộ game làm trong Lite Kit mở được ngay trong Core Kit.',
    '两者使用相同的数据文件，因此用 Lite Kit 制作的游戏集可以直接在 Core Kit 中打开。',
    '兩者使用相同的資料檔案，因此用 Lite Kit 製作的遊戲集可以直接在 Core Kit 中開啟。',
    'どちらも同じデータファイルを使うため、Lite Kit で作ったゲームセットはそのまま Core Kit で開けます。',
    '둘 다 같은 데이터 파일을 쓰므로 Lite Kit로 만든 게임 세트를 Core Kit에서 그대로 열 수 있습니다.',
  ],
  Feature: ['Tính năng', '功能', '功能', '機能', '기능'],
  Yes: ['Có', '是', '是', 'はい', '예'],
  No: ['Không', '否', '否', 'いいえ', '아니요'],
  'View only': ['Chỉ xem', '仅查看', '僅檢視', '表示のみ', '보기 전용'],
  Included: ['Có sẵn', '已包含', '已包含', '付属', '포함'],
  'Game sets, Home, Settings and Search': ['Bộ game, Trang chủ, Cài đặt và Tìm kiếm', '游戏集、主页、设置和搜索', '遊戲集、主頁、設定和搜尋', 'ゲームセット、ホーム、設定、検索', '게임 세트, 홈, 설정, 검색'],
  'Classes, tier tree and promotions': ['Lớp, cây bậc và thăng cấp', '职业、阶级树和晋升', '職業、階級樹和晉升', 'クラス、ティアツリー、昇格', '클래스, 티어 트리, 전직'],
  Units: ['Đơn vị', '单位', '單位', 'ユニット', '유닛'],
  'gear lists view only': ['danh sách trang bị chỉ xem', '装备列表仅查看', '裝備清單僅檢視', '装備リストは表示のみ', '장비 목록은 보기 전용'],
  'Traits and class gear': ['Đặc điểm và trang bị lớp', '特质和职业装备', '特質和職業裝備', '特性とクラス装備', '특성과 클래스 장비'],
  'Rules: teams, move types, tiers, rarity': ['Quy tắc: đội, kiểu di chuyển, bậc, độ hiếm', '规则：队伍、移动类型、阶级、稀有度', '規則：隊伍、移動類型、階級、稀有度', 'ルール：チーム、移動タイプ、ティア、レア度', '규칙: 팀, 이동 유형, 티어, 희귀도'],
  'Formulas: battle, damage, XP and levels': ['Công thức: trận đấu, sát thương, XP và cấp', '公式：战斗、伤害、XP 和等级', '公式：戰鬥、傷害、XP 和等級', '計算式：戦闘、ダメージ、経験値、レベル', '공식: 전투, 대미지, XP, 레벨'],
  'no conversations or terrain painting': ['không có hội thoại và vẽ địa hình', '不含对话和地形绘制', '不含對話和地形繪製', '会話と地形ペイントはなし', '대화와 지형 페인팅 제외'],
  'Equipment and consumables': ['Trang bị và vật phẩm tiêu hao', '装备和消耗品', '裝備和消耗品', '装備と消耗品', '장비와 소모품'],
  'Resources (gold and currencies)': ['Tài nguyên (vàng và các loại tiền)', '资源（金币和货币）', '資源（金幣和貨幣）', 'リソース（ゴールドと通貨）', '자원(골드와 화폐)'],
  'Class animations': ['Hoạt ảnh của lớp', '职业动画', '職業動畫', 'クラスのアニメーション', '클래스 애니메이션'],
  'Six languages, Dark and White themes': ['Sáu ngôn ngữ, giao diện Tối và Trắng', '六种语言，深色和白色主题', '六種語言，深色和白色主題', '6 言語、ダークとホワイトのテーマ', '6개 언어, 다크 및 화이트 테마'],
  'C# runtime and full source code': ['C# runtime và toàn bộ mã nguồn', 'C# 运行时和完整源代码', 'C# 執行階段和完整原始碼', 'C# ランタイムと全ソースコード', 'C# 런타임과 전체 소스 코드'],
  'AI Connection (MCP)': ['Kết nối AI (MCP)', 'AI 连接 (MCP)', 'AI 連線 (MCP)', 'AI 接続 (MCP)', 'AI 연결(MCP)'],
  'Included, edits every kind and field like Core Kit': ['Có sẵn, sửa được mọi loại và mọi trường như Core Kit', '已包含，可像 Core Kit 一样编辑所有类型和字段', '已包含，可像 Core Kit 一樣編輯所有類型和欄位', '付属。Core Kit と同じく全種類・全項目を編集可能', '포함, Core Kit처럼 모든 종류와 필드 편집'],
  'Sample game set': ['Bộ game mẫu', '示例游戏集', '範例遊戲集', 'サンプルゲームセット', '샘플 게임 세트'],
  'Lite parts only': ['Chỉ các phần của Lite', '仅 Lite 部分', '僅 Lite 部分', 'Lite の範囲のみ', 'Lite 부분만'],
  'Full Sample Kingdom': ['Sample Kingdom đầy đủ', '完整的 Sample Kingdom', '完整的 Sample Kingdom', 'Sample Kingdom 完全版', 'Sample Kingdom 전체'],
  Support: ['Hỗ trợ', '支持', '支援', 'サポート', '지원'],
  'Discord community': ['Cộng đồng Discord', 'Discord 社区', 'Discord 社群', 'Discord コミュニティ', 'Discord 커뮤니티'],
  'Discord and support email': ['Discord và email hỗ trợ', 'Discord 和支持邮箱', 'Discord 和支援信箱', 'Discord とサポートメール', 'Discord 및 지원 이메일'],
  'Paid add-ons later': ['Gói mở rộng trả phí sau này', '后续付费扩展包', '後續付費擴充包', '今後の有料アドオン', '추후 유료 애드온'],
  "In Lite Kit, AI Connection (MCP) can edit every kind and field, the same as Core Kit; only Lite Kit's own pages are limited.": [
    'Trong Lite Kit, Kết nối AI (MCP) sửa được mọi loại và mọi trường như Core Kit; chỉ các trang của chính Lite Kit bị giới hạn.',
    '在 Lite Kit 中，AI 连接 (MCP) 与 Core Kit 一样可以编辑所有类型和字段；只有 Lite Kit 自身的页面有限制。',
    '在 Lite Kit 中，AI 連線 (MCP) 與 Core Kit 一樣可以編輯所有類型和欄位；只有 Lite Kit 本身的頁面有限制。',
    'Lite Kit でも、AI 接続 (MCP) は Core Kit と同じくすべての種類と項目を編集できます。制限があるのは Lite Kit 自体のページだけです。',
    'Lite Kit에서도 AI 연결(MCP)은 Core Kit와 똑같이 모든 종류와 필드를 편집할 수 있습니다. Lite Kit 자체 페이지만 제한됩니다.',
  ],

  // What you get
  'What you get': ['Bạn nhận được gì', '你将获得', '你將獲得', '含まれるもの', '제공되는 것'],
  'Full C# source code': ['Toàn bộ mã nguồn C#', '完整的 C# 源代码', '完整的 C# 原始碼', 'C# の全ソースコード', '전체 C# 소스 코드'],
  'Every editor and the runtime layer, in the namespace RedMapleGS.': [
    'Mọi trình soạn và lớp runtime, trong namespace RedMapleGS.',
    '所有编辑器和运行时层，位于命名空间 RedMapleGS。',
    '所有編輯器和執行階段層，位於命名空間 RedMapleGS。',
    'すべてのエディターとランタイム層。名前空間は RedMapleGS です。',
    '모든 에디터와 런타임 계층. 네임스페이스는 RedMapleGS입니다.',
  ],
  'A sample to start from': ['Một bản mẫu để bắt đầu', '可供入门的示例', '可供入門的範例', 'すぐに始められるサンプル', '바로 시작할 수 있는 샘플'],
  'The Sample Kingdom game set and a demo battle scene you can play right away.': [
    'Bộ game Sample Kingdom và một cảnh trận đấu demo chơi được ngay.',
    'Sample Kingdom 游戏集和可立即游玩的演示战斗场景。',
    'Sample Kingdom 遊戲集和可立即遊玩的示範戰鬥場景。',
    'Sample Kingdom ゲームセットと、すぐに遊べるデモ戦闘シーン。',
    'Sample Kingdom 게임 세트와 바로 플레이할 수 있는 데모 전투 씬.',
  ],
  'Docs and a Discord server': ['Tài liệu và máy chủ Discord', '文档和 Discord 服务器', '文件和 Discord 伺服器', 'ドキュメントと Discord サーバー', '문서와 Discord 서버'],
  'Step-by-step guides on this site, and a place to ask questions.': [
    'Hướng dẫn từng bước trên trang này, và một nơi để đặt câu hỏi.',
    '本站提供分步指南，还有可以提问的地方。',
    '本站提供逐步指南，還有可以提問的地方。',
    'このサイトの手順ガイドと、質問できる場所があります。',
    '이 사이트의 단계별 가이드와 질문할 수 있는 공간.',
  ],
  'Made for Unity 6 LTS': ['Dành cho Unity 6 LTS', '为 Unity 6 LTS 打造', '為 Unity 6 LTS 打造', 'Unity 6 LTS 対応', 'Unity 6 LTS용'],
  'Made for Unity 6 LTS (6000.0). No sign-up, no DRM, no time limit.': [
    'Dành cho Unity 6 LTS (6000.0). Không cần đăng ký, không DRM, không giới hạn thời gian.',
    '为 Unity 6 LTS (6000.0) 打造。无需注册，无 DRM，无时间限制。',
    '為 Unity 6 LTS (6000.0) 打造。無需註冊，無 DRM，無時間限制。',
    'Unity 6 LTS (6000.0) 対応。登録不要、DRM なし、期間制限なし。',
    'Unity 6 LTS(6000.0)용입니다. 가입, DRM, 기간 제한이 없습니다.',
  ],

  // Themes
  'Dark or White, in six languages': ['Tối hoặc Trắng, với sáu ngôn ngữ', '深色或白色，支持六种语言', '深色或白色，支援六種語言', 'ダークもホワイトも、6 言語で', '다크 또는 화이트, 6개 언어로'],
  'English, Tiếng Việt, 简体中文, 繁體中文, 日本語 and 한국어.': [
    'English, Tiếng Việt, 简体中文, 繁體中文, 日本語 và 한국어.',
    'English、Tiếng Việt、简体中文、繁體中文、日本語和 한국어。',
    'English、Tiếng Việt、简体中文、繁體中文、日本語和 한국어。',
    'English、Tiếng Việt、简体中文、繁體中文、日本語、한국어。',
    'English, Tiếng Việt, 简体中文, 繁體中文, 日本語, 한국어.',
  ],
  'Dark theme': ['Giao diện Tối', '深色主题', '深色主題', 'ダークテーマ', '다크 테마'],
  'White theme': ['Giao diện Trắng', '白色主题', '白色主題', 'ホワイトテーマ', '화이트 테마'],

  // Docs and tutorials
  'All docs': ['Tất cả tài liệu', '全部文档', '全部文件', 'すべてのドキュメント', '모든 문서'],
  'Start here: your first battle': ['Bắt đầu tại đây: trận đầu tiên', '从这里开始：你的第一场战斗', '從這裡開始：你的第一場戰鬥', 'ここから開始：最初の戦闘', '여기서 시작: 첫 전투'],
  'Make your first class': ['Tạo lớp đầu tiên', '创建你的第一个职业', '建立你的第一個職業', '最初のクラスを作る', '첫 클래스 만들기'],
  'Make a trait for class gear': ['Tạo đặc điểm cho trang bị lớp', '为职业装备创建特质', '為職業裝備建立特質', 'クラス装備の特性を作る', '클래스 장비용 특성 만들기'],
  'Make a small battle and play test it': ['Tạo một trận nhỏ và chơi thử', '制作一场小战斗并试玩', '製作一場小戰鬥並試玩', '小さな戦闘を作ってテストプレイする', '작은 전투를 만들고 플레이 테스트하기'],
  'Build your battle as a game': ['Xuất trận đấu thành game', '把战斗构建成游戏', '把戰鬥建置成遊戲', '戦闘をゲームとしてビルドする', '전투를 게임으로 빌드하기'],

  // Questions
  Questions: ['Câu hỏi thường gặp', '常见问题', '常見問題', 'よくある質問', '자주 묻는 질문'],
  'Do I need to write code?': ['Tôi có cần viết code không?', '我需要编写代码吗？', '我需要寫程式嗎？', 'コードを書く必要はありますか？', '코드를 작성해야 하나요?'],
  'No. You design classes, rules and battles in the editor and play test them without code. To read the data in your own game you use the small C# API.': [
    'Không. Bạn thiết kế lớp, quy tắc và trận đấu trong trình soạn rồi chơi thử mà không cần code. Để đọc dữ liệu trong game của mình, bạn dùng C# API nhỏ gọn.',
    '不需要。你可以在编辑器中设计职业、规则和战斗，并在不写代码的情况下试玩。要在自己的游戏中读取数据，可使用小巧的 C# API。',
    '不需要。你可以在編輯器中設計職業、規則和戰鬥，不寫程式就能試玩。要在自己的遊戲中讀取資料，可使用小巧的 C# API。',
    'いいえ。クラス、ルール、戦闘はエディターで設計し、コードなしでテストプレイできます。自分のゲームでデータを読み込むときは、小さな C# API を使います。',
    '아니요. 에디터에서 클래스, 규칙, 전투를 설계하고 코드 없이 플레이 테스트할 수 있습니다. 내 게임에서 데이터를 읽을 때는 작은 C# API를 사용합니다.',
  ],
  'What does the kit make?': ['Bộ kit tạo ra những gì?', '这个工具包能制作什么？', '這個工具包能製作什麼？', 'このキットで何が作れますか？', '이 키트로 무엇을 만드나요?'],
  'The data for a tactics RPG (classes, units, traits, items and rules) and battles you can play test. Your game’s menus, story and art stay yours.': [
    'Dữ liệu cho một game nhập vai chiến thuật (lớp, đơn vị, đặc điểm, vật phẩm và quy tắc) và các trận đấu chơi thử được. Menu, cốt truyện và hình ảnh của game vẫn do bạn làm.',
    '战术 RPG 的数据（职业、单位、特质、物品和规则）以及可试玩的战斗。游戏的菜单、故事和美术仍由你来做。',
    '戰術 RPG 的資料（職業、單位、特質、物品和規則）以及可試玩的戰鬥。遊戲的選單、故事和美術仍由你來做。',
    'タクティクス RPG のデータ（クラス、ユニット、特性、アイテム、ルール）と、テストプレイできる戦闘です。ゲームのメニュー、ストーリー、アートはご自身で作ります。',
    '택틱스 RPG의 데이터(클래스, 유닛, 특성, 아이템, 규칙)와 플레이 테스트할 수 있는 전투입니다. 게임의 메뉴, 스토리, 아트는 직접 만듭니다.',
  ],
  'Can I start with Lite Kit and move to Core Kit?': ['Tôi có thể bắt đầu với Lite Kit rồi chuyển sang Core Kit không?', '我可以先用 Lite Kit，再换到 Core Kit 吗？', '我可以先用 Lite Kit，再換到 Core Kit 嗎？', 'Lite Kit から始めて Core Kit に移れますか？', 'Lite Kit로 시작해서 Core Kit로 옮길 수 있나요?'],
  'Yes. Both use the same data files and folders, so every game set you made in Lite Kit opens in Core Kit as it is.': [
    'Có. Cả hai dùng chung tệp và thư mục dữ liệu, nên mọi bộ game bạn làm trong Lite Kit đều mở được ngay trong Core Kit.',
    '可以。两者使用相同的数据文件和文件夹，因此你在 Lite Kit 中制作的每个游戏集都能直接在 Core Kit 中打开。',
    '可以。兩者使用相同的資料檔案和資料夾，因此你在 Lite Kit 中製作的每個遊戲集都能直接在 Core Kit 中開啟。',
    'はい。どちらも同じデータファイルとフォルダーを使うため、Lite Kit で作ったゲームセットはすべてそのまま Core Kit で開けます。',
    '네. 둘 다 같은 데이터 파일과 폴더를 쓰므로 Lite Kit에서 만든 모든 게임 세트가 Core Kit에서 그대로 열립니다.',
  ],
  'Which languages does the editor speak?': ['Trình soạn có những ngôn ngữ nào?', '编辑器支持哪些语言？', '編輯器支援哪些語言？', 'エディターはどの言語に対応していますか？', '에디터는 어떤 언어를 지원하나요?'],
  'Six: English, Tiếng Việt, Simplified Chinese, Traditional Chinese, Japanese and Korean. Pick one in Settings › Appearance & language.': [
    'Sáu: tiếng Anh, tiếng Việt, tiếng Trung giản thể, tiếng Trung phồn thể, tiếng Nhật và tiếng Hàn. Chọn trong Cài đặt › Giao diện & ngôn ngữ.',
    '六种：英语、越南语、简体中文、繁体中文、日语和韩语。在“设置 › 外观与语言”中选择。',
    '六種：英文、越南文、簡體中文、繁體中文、日文和韓文。在「設定 › 外觀與語言」中選擇。',
    '英語、ベトナム語、簡体字中国語、繁体字中国語、日本語、韓国語の 6 言語です。「設定 › 外観と言語」で選べます。',
    '영어, 베트남어, 중국어 간체, 중국어 번체, 일본어, 한국어의 6개 언어입니다. 설정 › 모양 및 언어에서 고르세요.',
  ],
  'Which Unity version do I need?': ['Tôi cần phiên bản Unity nào?', '我需要哪个 Unity 版本？', '我需要哪個 Unity 版本？', 'どのバージョンの Unity が必要ですか？', '어떤 Unity 버전이 필요한가요?'],
  'The kit is made for Unity 6 LTS (6000.0).': ['Bộ kit dành cho Unity 6 LTS (6000.0).', '本工具包为 Unity 6 LTS (6000.0) 打造。', '本工具包為 Unity 6 LTS (6000.0) 打造。', 'このキットは Unity 6 LTS (6000.0) 向けです。', '이 키트는 Unity 6 LTS(6000.0)용입니다.'],
  'Where do I get help?': ['Tôi tìm trợ giúp ở đâu?', '在哪里可以获得帮助？', '在哪裡可以獲得協助？', 'どこでサポートを受けられますか？', '어디에서 도움을 받을 수 있나요?'],
  'The docs on this site, and our Discord server.': ['Tài liệu trên trang này và máy chủ Discord của chúng tôi.', '本站的文档，以及我们的 Discord 服务器。', '本站的文件，以及我們的 Discord 伺服器。', 'このサイトのドキュメントと、Discord サーバーをご利用ください。', '이 사이트의 문서와 Discord 서버를 이용하세요.'],
  'Start with Lite Kit, move to Core Kit when you need it.': ['Bắt đầu với Lite Kit, chuyển sang Core Kit khi bạn cần.', '从 Lite Kit 开始，需要时再换到 Core Kit。', '從 Lite Kit 開始，需要時再換到 Core Kit。', 'まずは Lite Kit から。必要になったら Core Kit へ。', 'Lite Kit로 시작하고, 필요할 때 Core Kit로 옮기세요.'],

  // Footer
  Cookies: ['Cookie', 'Cookie', 'Cookie', 'Cookie', '쿠키'],
  'Cookie settings': ['Cài đặt cookie', 'Cookie 设置', 'Cookie 設定', 'Cookie の設定', '쿠키 설정'],
};

export const KIT_PAGE_I18N: Record<string, Record<string, string>> = Object.fromEntries(
  LANGS.slice(1).map((l, i) => [l.code, { ...I18N[l.code], ...Object.fromEntries(Object.entries(T).map(([k, v]) => [k, v[i]])) }]),
);
