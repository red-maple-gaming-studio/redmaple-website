// The tutorial series "Build Ember Oath": seven parts, from an empty game set to a finished chapter.
// Every number here is Ember Oath's own data (game set gs_ember_oath); the pictures are in public/kit/tutorials/ember-oath/.
// Texts may hold simple HTML (<b>, <code>, <a>, <img>): they are ours, never a visitor's.
import { codeGame, codeChapter, codeSetup, codeMapPicture, codeLook } from './ember-oath-code';

// The demo's project. The page links to it, so visitors need access: a private repo shows them a 404.
export const REPO_URL = 'https://github.com/red-maple-gaming-studio/ember-oath-demo';
export const SERIES_BASE = '/kit/tutorials/ember-oath/';
export const MEDIA = '/kit/tutorials/ember-oath';
export const partHref = (slug: string) => `${SERIES_BASE}${slug}/`;

export type Block =
  | { p: string }
  | { list: string[] }
  | { shot: string; caption: string; w?: number; h?: number }
  | { clip: string; caption: string; w: number; h: number }
  | { compare: { before: string; after: string; labels: [string, string]; w: number; h: number }; caption: string }
  | { table: { head: string[]; rows: string[][] } }
  | { code: string; lang: 'csharp' | 'json' | 'css'; file: string }
  | { tip: string; text: string }
  | { figure: 'triangle' | 'sheet'; caption: string };
export interface Part {
  slug: string;
  title: string;
  edition: string;
  card: string;
  intro: string;
  result: string;
  steps: { title: string; blocks: Block[] }[];
  end: string;
}

const icon = (name: string, alt = '') => `<img class="eo-ico" src="${MEDIA}/art/${name}.png" alt="${alt}" loading="lazy" />`;

export const SERIES = {
  title: 'Build Ember Oath',
  intro: 'Make a real tactics RPG chapter with the kit, from an empty game set to a game with a title, a world map, a battle and an ending. Ember Oath is our own demo, and every number and picture in this series comes from its project.',
  need: [
    'Unity 6 LTS (6000.0) and Turn-Based RPG Kit 1.0.5. Parts 6 and 7 use the battle events of that version.',
    'Core Kit for the whole series. With Lite Kit you can follow parts 1, 2, 3, 6 and 7, but equipment, terrain, animations and conversations are view only.',
    'No code for parts 1 to 5. Parts 6 and 7 use about 160 lines of C#, all of them on the page.',
    'Pictures of your own, or stand-ins from Sample Kingdom (see the table in part 1). Ember Oath’s art isn’t part of the kit; it is in the demo’s project.',
  ],
};

export const PARTS: Part[] = [
  {
    slug: 'plan-the-chapter',
    title: 'Plan the chapter',
    edition: 'Lite Kit and Core Kit',
    card: 'shots/home.webp',
    intro: 'A small chapter works when it teaches one thing and has one surprise. Decide both on paper, then make the game set that will hold everything.',
    result: 'A one-table plan of the battle, and an empty game set called Ember Oath.',
    steps: [
      {
        title: 'Write the chapter in one table',
        blocks: [
          { p: 'A scenario holds up to 4 allies and 4 enemies on a map of 16 × 9 tiles. That is small on purpose, so give every unit a reason to be there. This is the whole plan of <b>The Border Bridge</b>:' },
          {
            table: {
              head: ['Question', 'Ember Oath’s answer', 'Where you build it'],
              rows: [
                ['What does the player learn?', 'Swords beat axes, axes beat lances, lances beat swords', 'Part 2'],
                ['Who is there?', '4 heroes with 4 different jobs against 3 axes and 1 spear', 'Part 3'],
                ['Why here?', 'One bridge, one tile wide: two units can hold it', 'Part 4'],
                ['What is the surprise?', 'On turn 3 a soldier comes up the road behind you', 'Part 5'],
                ['What happens around it?', 'Title, story, world map, battle, chapter end', 'Parts 6 and 7'],
              ],
            },
          },
          { tip: 'Let the enemies carry the lesson', text: 'Three of the four enemies have axes, so “swords beat axes” pays off in the first turns. The fourth has a spear, which beats Lysa’s sword: the surprise also tests what the player just learned.' },
        ],
      },
      {
        title: 'Make the game set',
        blocks: [
          { p: 'Open <b>Window › Turn-Based RPG Kit › Editor</b>, go to <b>Game sets</b> and press <b>+ New game set</b>. Name it <b>Ember Oath</b>; its ID becomes <code>gs_ember_oath</code>. Keep the kind <b>Classic</b> and start from <b>Empty</b>. Then press <b>Start</b> on the next page to create its data files.' },
          { shot: 'shots/new-game-set.webp', caption: 'New game set: name, ID, kind, icon and what to start from' },
          { p: 'Everything you make now lives in one folder of plain JSON files: <code>Assets/StreamingAssets/TurnBased2DRPGKit/GameSets/gs_ember_oath/</code>. The game you build in part 6 reads the same files.' },
        ],
      },
      {
        title: 'Follow the order on Home',
        blocks: [
          { p: 'Home shows a <b>Workflow</b> panel: traits first, then class gear and equipment, then classes, then terrain and portraits, and scenarios last. Each step uses what the one before it made. This series goes the same way, so you never have to pick something that doesn’t exist yet.' },
          { shot: 'shots/home.webp', caption: 'Ember Oath’s Home with the Workflow panel' },
        ],
      },
      {
        title: 'Get the pictures ready',
        blocks: [
          { p: 'The kit reads PNG files. These are the sizes Ember Oath uses:' },
          {
            table: {
              head: ['Picture', 'Size', 'Notes'],
              rows: [
                ['Unit', '64 × 64', 'Side view, facing right'],
                ['Unit animation frame', '96 × 96', 'One sheet per unit with its Aseprite JSON, all feet on one line'],
                ['Terrain tile', '32 × 32', 'Has to tile with itself'],
                ['Gear and trait icon', '16 × 16', ''],
                ['Portrait', '256 × 256', 'One still picture is enough'],
              ],
            },
          },
          { p: 'No art yet? Press <b>Import PNG…</b> in any editor and take stand-ins from Sample Kingdom, in <code>GameSets/gs_sample_kingdom/Sprites/units/</code>:' },
          {
            table: {
              head: ['Ember Oath', 'Class', 'Stand-in'],
              rows: [
                [`${icon('lysa')} Lysa`, 'Oathblade', '<code>fighter.png</code>'],
                [`${icon('bram')} Bram`, 'Lancer', '<code>cavalier.png</code>'],
                [`${icon('wren')} Wren`, 'Ranger', '<code>bowman.png</code>'],
                [`${icon('tobin')} Tobin`, 'Lampbearer', '<code>medic.png</code>'],
                [`${icon('brigand')} Rusk and 2 Brigands`, 'Brigand Chief, Brigand', '<code>warlord.png</code>, <code>militia.png</code>'],
                [`${icon('soldier')} Ashen Soldier`, 'Ashen Soldier', '<code>knight.png</code>'],
              ],
            },
          },
        ],
      },
    ],
    end: 'You have a plan and a place to put it. Next, make the rule the whole chapter teaches.',
  },
  {
    slug: 'weapon-triangle',
    title: 'Make the weapon triangle',
    edition: 'Lite Kit and Core Kit',
    card: 'shots/gear-sword.webp',
    intro: 'Swords beat axes, axes beat lances, lances beat swords. In the kit that is one field on each class gear, plus three traits that give the heroes a personality.',
    result: '8 class gear and 3 traits, and damage numbers you can work out by hand.',
    steps: [
      {
        title: 'Draw the triangle first',
        blocks: [
          { figure: 'triangle', caption: 'Each arrow points at the weapon it beats: +25% damage that way, −20% the other way' },
          { p: 'The bonus is a little larger than the penalty. A good match-up feels great and a bad one is still possible, so the player is never stuck.' },
        ],
      },
      {
        title: 'Make the Oath Sword',
        blocks: [
          { p: 'Open <b>Class gear</b> and press <b>+ New class gear</b>. Name it <b>Oath Sword</b>, keep the type <b>Attack</b>, set Damage kinds to <b>Physical 100%</b> and Hit range to <b>+1</b>. The triangle goes in <b>Advantage vs</b>: +25% vs Axe, −20% vs Lance and −20% vs Ashen Spear. You can only pick gear that exists, so make all the weapons first and then come back to fill this in.' },
          { shot: 'shots/gear-sword.webp', caption: 'Class gear › Oath Sword with its three advantages' },
        ],
      },
      {
        title: 'Make the other weapons and the armor',
        blocks: [
          {
            table: {
              head: ['Class gear', 'Type', 'Hit range', 'Advantage or effect'],
              rows: [
                [`${icon('oath_sword')} Oath Sword`, 'Physical', '1', '+25% vs Axe, −20% vs Lance and Ashen Spear'],
                [`${icon('lance')} Lance`, 'Physical', '1', '+25% vs Oath Sword, −20% vs Axe'],
                [`${icon('lance')} Ashen Spear`, 'Physical', '1', '+25% vs Oath Sword, −20% vs Axe'],
                [`${icon('axe')} Axe`, 'Physical', '1', '+25% vs Lance and Ashen Spear, −20% vs Oath Sword'],
                [`${icon('longbow')} Longbow`, 'Physical', '2', '+50% vs flying units'],
                [`${icon('lamp_staff')} Lamp Staff`, 'Heal', '2', 'Heals an ally, can’t fight'],
                [`${icon('light_armor')} Light Armor`, 'Armor', '', 'Takes 100% of physical and magic'],
                [`${icon('plate_armor')} Plate Armor`, 'Armor', '', 'Takes 90% of physical, 110% of magic'],
              ],
            },
          },
          { tip: 'Why the spear is its own gear', text: 'The Ashen Spear has the Lance’s match-ups but not its Charge trait. Two gears let you make the enemy’s weapon weaker or stronger without touching Bram.' },
        ],
      },
      {
        title: 'Give the lance a charge',
        blocks: [
          { p: 'Open <b>Traits</b> and press <b>+ New trait</b>. <b>Charge</b> makes Bram’s first blow against each enemy count. Set Used on to <b>Class gear</b>, then fill in the seven parts:' },
          {
            table: {
              head: ['Part', 'Charge', 'Oath', 'Marksman'],
              rows: [
                ['Used on', 'Class gear', 'Class', 'Class'],
                ['1 Trigger', 'On hit', 'Always', 'Always'],
                ['2 Chance', '100', '100', '100'],
                ['3 Condition', 'Round 1', 'HP below 50%', 'None'],
                ['4 Target', 'Self', 'Self', 'Self'],
                ['5 Action', 'Change damage', 'Change damage', 'Change a stat: Crit'],
                ['6 Value', '+25% of damage dealt', '+20% of damage dealt', '+10'],
                ['7 Limits', 'None', 'None', 'None'],
              ],
            },
          },
          { shot: 'shots/trait-charge.webp', caption: 'Traits › Charge. The “Reads as” line says the rule back to you in words' },
          { p: 'Go back to <b>Class gear › Lance</b> and add Charge under <b>Traits</b>. Oath and Marksman wait for part 3: they belong to a class, not to a weapon.' },
        ],
      },
      {
        title: 'Check the numbers by hand',
        blocks: [
          { p: 'Open <b>Rules › Damage</b>. The formula is on the page: Attack × traits × damage taken × advantage, minus the target’s Guard, rounded down. With the stats of part 3, Bram’s charge into a Brigand is a <i>bad</i> match-up, lance against axe. Work it out:' },
          {
            table: {
              head: ['Step', 'Bram, first round', 'Bram, later rounds', 'Lysa'],
              rows: [
                ['Attack (STR)', '11', '11', '9'],
                ['Trait', '× 1.25 (Charge)', '× 1', '× 1'],
                ['Advantage vs Axe', '× 0.80', '× 0.80', '× 1.25'],
                ['Brigand’s Guard (DEF 3 × 0.5)', '− 1.5', '− 1.5', '− 1.5'],
                ['<b>Damage, rounded down</b>', '<b>9</b>', '<b>7</b>', '<b>9</b>'],
              ],
            },
          },
          { shot: 'shots/play-preview.webp', caption: 'The attack preview in Play test agrees: 9 damage for Bram’s charge' },
          { tip: 'What the numbers say', text: 'Lysa has 2 less STR than Bram, yet she matches his best hit on every blow. That is the lesson of the chapter, and the player can read it in the preview before attacking.' },
        ],
      },
    ],
    end: 'The rules are ready. Next, make the people who use them.',
  },
  {
    slug: 'heroes-and-bandits',
    title: 'Make the heroes and the bandits',
    edition: 'Lite Kit and Core Kit · equipment and animations need Core Kit',
    card: 'shots/class-oathblade.webp',
    intro: 'Seven classes, eight units. Each hero is best at one thing and clearly bad at another, so the player always has a reason to pick one over the other.',
    result: 'Lysa, Bram, Wren and Tobin, Rusk’s gang and the Ashen Soldier, animated and ready for a battle.',
    steps: [
      {
        title: 'Make the Oathblade',
        blocks: [
          { p: 'Open <b>Classes</b> and press <b>+ New class</b>. On <b>General</b>, name it <b>Oathblade</b>, set Tier 1, Level cap 10 and the move type Land. On <b>Combat</b>, type the Core stats and add the class gear Oath Sword ★ and Light Armor. Then add the trait <b>Oath</b> at the top right.' },
          { shot: 'shots/class-oathblade.webp', caption: 'Classes › Oathblade › Combat. Battle stats are worked out for you as you type' },
        ],
      },
      {
        title: 'Make the other six',
        blocks: [
          {
            table: {
              head: ['Class', 'HP', 'STR', 'MAG', 'SKL', 'DEF', 'MDF', 'MOV', 'Gear', 'Trait'],
              rows: [
                [`${icon('lysa')} Oathblade`, '26', '9', '1', '10', '6', '4', '5', 'Oath Sword, Light', 'Oath'],
                [`${icon('bram')} Lancer`, '32', '11', '0', '6', '9', '2', '<b>7</b>', 'Lance, Plate', ''],
                [`${icon('wren')} Ranger`, '22', '9', '0', '<b>11</b>', '3', '4', '5', 'Longbow, Light', 'Marksman'],
                [`${icon('tobin')} Lampbearer`, '20', '2', '<b>8</b>', '5', '2', '8', '5', 'Lamp Staff, Light', ''],
                [`${icon('brigand')} Brigand`, '26', '10', '0', '5', '3', '1', '5', 'Axe, Light', ''],
                [`${icon('brigand')} Brigand Chief`, '<b>36</b>', '<b>13</b>', '0', '7', '5', '2', '4', 'Axe, Light', ''],
                [`${icon('soldier')} Ashen Soldier`, '30', '11', '0', '7', '7', '2', '5', 'Ashen Spear, Plate', ''],
              ],
            },
          },
          { p: 'Read it by column, not by row. SKL gives Hit, Avoid and Crit, so Wren rarely misses. MOV 7 lets Bram cross the bridge on turn 1. The chief is slower than his men, so he arrives after them.' },
          { shot: 'shots/classes.webp', caption: 'All seven classes in the list' },
          { tip: 'Leave growth alone for now', text: 'All seven classes share the same growth per level. One chapter at level 1 never uses it, so tune it when you make the second battle.' },
        ],
      },
      {
        title: 'Bring them to life',
        blocks: [
          { p: 'Each unit has one sheet with all its frames and the JSON that Aseprite writes next to it. A tag in Aseprite becomes an animation in the kit:' },
          { figure: 'sheet', caption: 'Lysa’s sheet: idle (4 frames), attack (6) and move (8), each frame 96 × 96' },
          { p: 'Put both files in <code>Sprites/units/lysa/</code>. The Animations page of a class shows its animations and is read only, so add them to the class in <code>classes.json</code> and press <b>Reload</b> on Home:' },
          {
            code: `"animations": [
  { "id": "idle",   "sheet": "units/lysa/lysa_anim.png", "data": "units/lysa/lysa_anim.json", "tag": "idle",   "fps": 6,  "loop": true },
  { "id": "move",   "sheet": "units/lysa/lysa_anim.png", "data": "units/lysa/lysa_anim.json", "tag": "move",   "fps": 18, "loop": true },
  { "id": "attack", "sheet": "units/lysa/lysa_anim.png", "data": "units/lysa/lysa_anim.json", "tag": "attack", "fps": 0,  "loop": false, "hitFrame": 4 }
]`,
            lang: 'json',
            file: 'classes.json, in class_oathblade',
          },
          {
            list: [
              '<b>hitFrame</b> is the frame where the blade touches. The damage, the flash and the sound all land on it: frame 4 for the melee units, 5 for Wren’s bow.',
              '<b>fps 0</b> uses the time of each frame in the Aseprite file. That is how a wind-up can be slow and the swing quick.',
              '<b>move</b> plays while a unit runs up to strike. Wren and Tobin don’t run up, so they have none.',
            ],
          },
          { shot: 'shots/class-animations.webp', caption: 'Classes › Oathblade › Animations: three filled, two that play Idle instead' },
        ],
      },
      {
        title: 'Turn classes into people',
        blocks: [
          { p: 'A class is a job; a unit is someone who has it. Open the <b>Units</b> tab and press <b>+ New unit</b> eight times: the four heroes on the team Allies, and Rusk, two Brigands and the Ashen Soldier on Enemies, all at level 1. Both Brigands use the same class, so one change fixes both.' },
          { shot: 'shots/units.webp', caption: 'Classes › Units: eight units from seven classes' },
          { p: 'In <b>Equipment</b>, make a <b>Chainmail</b> (Armor, DEF +1, used by Lancer) and a <b>Watch Cloak</b> (Accessory, Avoid +5, used by any class). Give them to Bram and Wren in their unit editors. Two small items are enough to show that heroes own things.' },
          { shot: 'shots/unit-bram.webp', caption: 'The unit editor: Bram with his Chainmail' },
        ],
      },
    ],
    end: 'Everyone is ready to fight. Next, give them a place worth fighting over.',
  },
  {
    slug: 'the-bridge',
    title: 'Paint the bridge',
    edition: 'Core Kit',
    card: 'shots/map-terrain.webp',
    intro: 'The map does half of the design. A river nobody can cross and one bridge turn eight units on a field into a fight about a place.',
    result: '11 terrain types and the painted map of The Border Bridge.',
    steps: [
      {
        title: 'Make the terrain types',
        blocks: [
          { p: 'Open <b>Terrain</b>. Each type has a move cost, a rule for each move type and, if you like, traits for the unit that stands on it.' },
          {
            table: {
              head: ['Terrain', 'Move cost', 'Land units', 'Trait for who stands there'],
              rows: [
                [`${icon('tn_plains')} Grass`, '1', 'Can stop', ''],
                [`${icon('tn_road')} Road`, '1', 'Can stop', ''],
                [`${icon('tn_forest')} Forest`, '2', 'Can stop', 'Forest cover: +2 DEF, +10 Avoid'],
                [`${icon('tn_hill')} Hill`, '2', 'Can stop', 'High ground: +10 Hit'],
                [`${icon('tn_mountain')} Mountain`, '3', 'Blocked', ''],
                [`${icon('tn_village')} Village`, '1', 'Can stop', 'Narrow lanes: +10 Avoid'],
                [`${icon('tn_fort')} Fort`, '1', 'Can stop', 'Fort walls: +3 DEF'],
                [`${icon('tn_water')} River, West bank, East bank`, '1', 'Blocked', ''],
                [`${icon('tn_bridge')} Bridge`, '1', 'Can stop', ''],
              ],
            },
          },
          { p: 'The four terrain traits are made like the ones in part 2, with Used on set to <b>Terrain</b> and the trigger <b>Always</b>.' },
          { shot: 'shots/terrain-forest.webp', caption: 'Terrain › Forest: slow to enter, good to stand in' },
        ],
      },
      {
        title: 'Block the river',
        blocks: [
          { p: 'In <b>River</b>, set Enter for <b>Land</b> to <b>Blocked</b> and leave <b>Fly</b> on <b>Can stop here</b>. That one setting makes the bridge matter. The two banks have the same rules and only a different picture, so the edge of the water looks right.' },
          { shot: 'shots/terrain-river.webp', caption: 'Terrain › River: blocked for land units, open to flying ones' },
          { tip: 'Arrows still cross it', text: 'Blocked is about moving. The kit has no line of sight rule, so a bow hits over water as usual. This river is three tiles wide and the Longbow reaches two, so Wren still has to step onto the bridge. Make a river one tile wide and she won’t.' },
        ],
      },
      {
        title: 'Paint the map',
        blocks: [
          { p: 'Open <b>Scenarios</b>, press <b>+ New scenario</b> and name it <b>The Border Bridge</b>. Go to step <b>3 Map</b> and switch from Zones to <b>Terrain</b>. Paint in this order, from what blocks to what decorates:' },
          {
            list: [
              'the river from top to bottom: one column of West bank, one of River, one of East bank',
              'the road, straight across the middle row, and the bridge where they meet',
              'forest, hills and mountains at the edges, so the road is the fast way',
              'two villages and a fort, a few steps off the road: a reason to leave it',
            ],
          },
          { clip: 'paint-map', caption: 'The whole map in the order above, sped up', w: 1440, h: 896 },
        ],
      },
      {
        title: 'Read the map as text',
        blocks: [
          { p: 'A painted map is saved as nine lines of letters. You can check it, compare it in version control or fix a tile by hand:' },
          {
            code: `"legend": { ".": "tn_plains", "f": "tn_forest", "h": "tn_hill", "m": "tn_mountain",
            "v": "tn_village", "o": "tn_fort", "w": "tn_water", "<": "tn_bank_west",
            ">": "tn_bank_east", "b": "tn_bridge", "-": "tn_road" },
"tiles": [
  "ff..f..<w>..hmmm",
  "f......<w>...hmm",
  "...v...<w>..f..h",
  ".......<w>......",
  "-------bbb------",
  ".......<w>..f...",
  "..f..o.<w>....v.",
  "ff..h..<w>..ff..",
  "fff.hh.<w>.fffff"
]`,
            lang: 'json',
            file: 'scenarios/scn_border_bridge.json',
          },
          { tip: 'Count the choke point', text: 'The bridge is three tiles long and one tile wide, so one unit can close it. Bram in front and Wren right behind him, where her range of 2 reaches the enemy he fights: that is the position the map asks for.' },
        ],
      },
    ],
    end: 'The place is ready. Next, put the units on it and plan the ambush.',
  },
  {
    slug: 'the-ambush',
    title: 'Set the ambush and play test it',
    edition: 'Lite Kit and Core Kit · conversations need Core Kit',
    card: 'shots/map-ambush.webp',
    intro: 'Put both teams on the map, hide one soldier until turn 3, write what they say, and play the battle in the editor before there is any game around it.',
    result: 'A finished, playable battle with an opening talk, a surprise and an ending.',
    steps: [
      {
        title: 'Pick the units',
        blocks: [
          { p: 'In step <b>2 Battle setup</b>, use <b>+ Add unit › Saved units</b> to fill the 4 ally and the 4 enemy slots. Set the AI of every enemy to <b>Charge</b>: they walk to the nearest ally and attack. On this map that sends them all onto the bridge.' },
          { shot: 'shots/battle-setup.webp', caption: 'Battle setup: four heroes against four enemies' },
        ],
      },
      {
        title: 'Draw three zones',
        blocks: [
          { p: 'Back in step <b>3 Map</b>, switch to <b>Zones</b> and drag these areas with <b>Select area</b>:' },
          {
            table: {
              head: ['Zone', 'Side', 'Tiles', 'Appears on turn', 'Who'],
              rows: [
                ['West road', 'Allies', '3,3 to 5,5', '', 'Lysa, Bram, Wren, Tobin'],
                ['East road', 'Enemy', '11,3 to 13,5', '1', 'Rusk and both Brigands'],
                ['The road behind', 'Enemy', '0,3 to 1,5', '<b>3</b>', 'Ashen Soldier'],
              ],
            },
          },
          { shot: 'shots/map-ambush.webp', caption: 'The third zone, behind the player’s start, with Appears on turn set to 3' },
          { tip: 'Why turn 3', text: 'By then the heroes have moved onto the bridge and Tobin, who can’t fight, stands at the back. The soldier comes from exactly there. A turn earlier and nobody has left; much later and the fight is over.' },
          { clip: 'ambush', caption: 'The same zone in the game: turn 3, Reinforcements!', w: 1280, h: 720 },
        ],
      },
      {
        title: 'Write the talks',
        blocks: [
          { p: 'First add the faces in <b>Portraits</b>: one for each speaker, and one more for each strong feeling. Lysa has three (calm, resolved, shaken) and Rusk has two. Then open step <b>1 Conversations</b>. The opening talk has six short messages and does three jobs:' },
          {
            list: [
              '<b>Says what is wrong.</b> Bram: “Smoke on the far bank. The bridge village, my lady.”',
              '<b>Says who you are against.</b> Rusk: “The fire’s dead, girl. Hand over your oil and walk home.”',
              '<b>Teaches the rule.</b> Tobin: “Swords beat axes. Let Lysa take the bridge... and please, stay close to my lamp.”',
            ],
          },
          { shot: 'shots/talk.webp', caption: 'The opening talk. A new speaker takes the other side by itself' },
          { p: 'The talk after victory explains the ambush and opens the next chapter. Keep the best line for the end.' },
        ],
      },
      {
        title: 'Check the goal and the summary',
        blocks: [
          { p: 'In step <b>4 Goals</b>, keep <b>Defeat all enemies</b> and <b>All player units lost</b>. Then open <b>5 Summary</b>. A green tick is fine, and a warning links to the step that fixes it. Ember Oath keeps one warning on purpose: most units wear no armor item, and the battle still plays.' },
          { shot: 'shots/summary.webp', caption: 'Summary › Ready to play?' },
        ],
      },
      {
        title: 'Play it',
        blocks: [
          { p: 'Press <b>Play test</b>. Click Bram, click the far end of the bridge, press <b>Attack</b>, read the preview and confirm.' },
          { clip: 'play-test', caption: 'Turn 1 in Play test: Bram crosses the bridge and lands a critical, 9 × 2 = 18', w: 1440, h: 896 },
          { p: 'Play it a few times and ask three questions:' },
          {
            list: [
              '<b>Does the lesson pay?</b> Fight one battle with Bram in front and one with Lysa. You should feel the difference.',
              '<b>Does the surprise hurt, but not kill?</b> If the soldier always takes Tobin, let him appear one turn later.',
              '<b>Does anyone have nothing to do?</b> Then change that unit’s start, not its stats.',
            ],
          },
          { tip: 'The same seed, the same battle', text: 'A scenario has a random seed; ours is 1807. The same choices always give the same hits and crits, so you can change one number and see only what that number did.' },
        ],
      },
    ],
    end: 'The battle is done, and nobody has written code yet. Next, build a game around it.',
  },
  {
    slug: 'around-the-battle',
    title: 'Build the game around the battle',
    edition: 'Lite Kit and Core Kit · C#',
    card: 'shots/game-map.webp',
    intro: 'The kit plays the battle. Your game decides when it starts and what comes after. One component and two events connect them.',
    result: 'A scene with a chapter menu that starts The Border Bridge, plays its sounds and comes back when it ends.',
    steps: [
      {
        title: 'See who does what',
        blocks: [
          { clip: 'screens', caption: 'Ember Oath’s own screens: title, story and world map. The battle takes over from the talk', w: 1280, h: 720 },
          {
            table: {
              head: ['The kit', 'Your game'],
              rows: [
                ['The map, the units, moves and ranges', 'Title, story, world map'],
                ['Every rule and roll, the enemy’s turns', 'Which chapter is open and which is won'],
                ['The talks, the attack scene, Victory and Defeat', 'Music and sounds'],
              ],
            },
          },
          { p: 'The bridge between the two is <code>ScenarioBattle</code>, the component in the kit’s sample scene. Give it a game set and a scenario, switch its GameObject on, and the battle plays.' },
        ],
      },
      {
        title: 'Make the scene',
        blocks: [
          { p: 'Start from the kit’s battle scene, because its fonts and styles are already set. Make a folder <code>Assets/MyGame</code> with an Assembly Definition called <b>MyGame</b> that references <b>RedMapleGS.TurnBased2DRPGKit</b>. Its <code>Editor</code> folder needs one as well: <b>MyGame.Editor</b>, for the Editor platform only, with references to both. This script then makes your scene from the kit’s, and you can run it again at any time:' },
          { code: codeSetup, lang: 'csharp', file: 'Assets/MyGame/Editor/MyGameSetup.cs' },
          { p: 'The battle starts switched off. The sorting order 10 puts your screens over the battle.' },
        ],
      },
      {
        title: 'List the chapters',
        blocks: [
          { p: 'A chapter is a name and a scenario ID. Add a line for each new battle:' },
          { code: codeChapter, lang: 'csharp', file: 'Assets/MyGame/Chapter.cs' },
        ],
      },
      {
        title: 'Start the battle and listen',
        blocks: [
          { p: 'This is the whole game loop: a menu, a battle, and back to the menu.' },
          { code: codeGame, lang: 'csharp', file: 'Assets/MyGame/MyGame.cs' },
          {
            list: [
              '<b>Happened</b> tells you what the player sees, at the moment they see it. A hit arrives on the hit frame you set in part 3, so the sound fits the swing.',
              '<b>Shown</b> is false when the player skipped the scene. Many events then come at once, so play no sound for them. You can still count them.',
              '<b>Finished</b> comes after Victory and its talk (true) or after Defeat (false).',
              'Listen in <code>Awake</code>, before the battle is switched on. Otherwise you miss <code>Started</code>.',
            ],
          },
        ],
      },
      {
        title: 'Run it',
        blocks: [
          { p: 'Run <b>My Game › Make scene</b>, open <code>Assets/MyGame/MyGame.unity</code>, drop four sounds on the My Game object and press Play. Pick The Border Bridge, win or lose, and you are back at the menu.' },
          { p: 'It looks plain, and that is fine. Ember Oath has the same two events under its title, its map and its music.' },
          { shot: 'shots/game-title.webp', caption: 'Where Ember Oath took it: the title screen', w: 1600, h: 875 },
        ],
      },
    ],
    end: 'You have a complete game. The last part makes the battle look like yours.',
  },
  {
    slug: 'make-it-yours',
    title: 'Give the battle your own look',
    edition: 'Lite Kit and Core Kit · C#',
    card: 'shots/compare-hit-game.webp',
    intro: 'Tiles are good for building and testing. For the player, lay a painted map under them and set the pace of the blows, without changing the kit or a single rule.',
    result: 'A painted battle map, your own timing and a build you can send to a friend.',
    steps: [
      {
        title: 'Compare the two',
        blocks: [
          { p: 'Drag the handle. This is the same turn of the same battle, first as the kit draws it and then as Ember Oath dresses it.' },
          { compare: { before: 'shots/compare-map-kit.webp', after: 'shots/compare-map-game.webp', labels: ['Kit', 'Ember Oath'], w: 1600, h: 880 }, caption: 'Bram’s move range on turn 1' },
          { p: 'To be sure it is only looks, we let the demo play chapter 1 by itself in both versions and compared the logs. Every hit, miss and crit was the same.' },
        ],
      },
      {
        title: 'Paint the map as one picture',
        blocks: [
          { p: 'Paint the scenario’s map as a single picture with some extra land around it, so wide screens have no empty border. Ember Oath uses 64 px a tile, 4 tiles more on the left and right and 3 more above and below: (16 + 8) × 64 by (9 + 6) × 64 = 1536 × 960 px. Keep every tree, hill and house on the tile that has its rules.' },
          { p: 'This component keeps the picture lined up with the tiles at every window size:' },
          { code: codeMapPicture, lang: 'csharp', file: 'Assets/MyGame/MapPicture.cs' },
          { p: 'This style sheet makes the tiles themselves clear, but keeps a thin grid. Moves, ranges and clicks still work, because the tiles are still there:' },
          { code: codeLook, lang: 'css', file: 'Assets/MyGame/look.uss' },
          { p: 'Add <b>Map Picture</b> to the My Game object and set Battle, Picture and Look.' },
          { tip: 'After each kit update', text: 'The names <code>playtest-map</code> and <code>ce-pt-tile</code> are the kit’s own and may change in a new version. If the picture is gone after an update, look there first. The battle itself keeps working.' },
        ],
      },
      {
        title: 'Set the pace',
        blocks: [
          { p: 'All times of the battle are in one asset, <code>Runtime/Battles/Resources/TurnBased2DRPGKit/BattleTimings.asset</code>. Change it in the Inspector, or from your own code before a battle, so that a kit update can’t undo it. These are some of Ember Oath’s:' },
          {
            code: `var t = BattleTimings.Load();
t.sceneRunUp = 0.45f;       // long enough for one full step of the Move animation
t.sceneKnockbackPx = 42f;   // the target really moves
t.shake = 0.32f;
t.popupScale = 1.5f;        // bigger numbers
t.defeated = 0.8f;          // time to see who fell`,
            lang: 'csharp',
            file: 'Before the battle is switched on',
          },
          { compare: { before: 'shots/compare-hit-kit.webp', after: 'shots/compare-hit-game.webp', labels: ['Kit', 'Ember Oath'], w: 1600, h: 760 }, caption: 'Bram strikes back, with a painted backdrop, shadows and a streak behind the lance' },
        ],
      },
      {
        title: 'Save the big moment for a critical',
        blocks: [
          { p: 'A <code>BattleEvent</code> says whether a hit is critical, how far it went and which class gear struck. Ember Oath uses that to give every weapon a finishing move with its own name. If you add only one effect, add it here: criticals are rare, so the effect stays special.' },
          { clip: 'charge', caption: 'Bram’s critical, Last Charge', w: 1280, h: 720 },
          { clip: 'arrow', caption: 'Wren’s critical, Starfall. The camera holds still, because an archer does too', w: 1280, h: 720 },
        ],
      },
      {
        title: 'Build it and share it',
        blocks: [
          { p: 'In <b>File › Build Profiles</b>, check that MyGame is the scene in the list, pick your platform and press <b>Build</b>. Unity copies StreamingAssets into the build, so the game set goes with it.' },
          {
            list: [
              'Play the build from the first screen to the last, once to win and once to lose.',
              'Try a small window and full screen: the map picture should stay on its tiles.',
              'Delete Sample Kingdom on the Game sets page if your game doesn’t use it. Otherwise it goes into the build too.',
            ],
          },
        ],
      },
    ],
    end: 'That is a whole chapter. For chapter 2, make a new scenario in the same game set and add one line to Chapter.cs.',
  },
];

export const partSearchText = (part: Part, step: number) =>
  part.steps[step].blocks
    .map((b) => ('p' in b ? b.p : 'list' in b ? b.list.join(' ') : 'tip' in b ? `${b.tip} ${b.text}` : 'table' in b ? b.table.rows.flat().join(' ') : 'caption' in b ? b.caption : ''))
    .join(' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
