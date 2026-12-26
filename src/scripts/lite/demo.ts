// Interactive web demo of the Turn-Based RPG Kit Lite editor, with the Sample Kingdom data.
// Loaded by LiteDemo.astro on screens 1024 px and wider. Nothing is saved: a reload starts over.
import sample from '../../data/lite-sample.json';
import { KIT_DISCORD_URL, CORE_URL } from '../../data/kit';
import { attackGear, battleStats, gearOf, hit, hitsToDefeat, maxHp, type Data, type Gear, type Stats, type UnitClass } from './rules';

type Zone = { id: string; name: string; side: string; from: number[]; to: number[]; turn?: number };
type Unit = { id: string; name: string; classId: string; level: number; team: string; traits: string[] };
interface Doc extends Data {
  units: Unit[];
  pos: Record<string, [number, number]>;
}
const zones = sample.scenario.zones as Zone[];
const scnUnits = sample.scenario.units;
const COLS = 16, ROWS = 9;

const fresh = (): Doc => {
  const d = structuredClone({ classes: sample.classes, traits: sample.traits, gear: sample.gear, units: sample.units, minDamage: sample.minDamage }) as unknown as Doc;
  d.pos = {};
  const used = new Set<string>();
  for (const u of scnUnits) {
    const z = zones.find((x) => x.id === u.zone)!;
    outer: for (let x = z.from[0]; x <= z.to[0]; x++)
      for (let y = z.from[1]; y <= z.to[1]; y++)
        if (!used.has(`${x},${y}`)) {
          used.add(`${x},${y}`);
          d.pos[u.unitId] = [x, y];
          break outer;
        }
  }
  return d;
};

const CORE: Record<string, [string, string]> = {
  equipment: ['Equipment', 'Weapons, armor and accessories your units wear, with their own stats and traits.'],
  consumables: ['Consumables', 'Potions and other items that fire traits when used, with a carry limit per unit.'],
  terrain: ['Terrain', 'Forest, river, fort and your own tiles: move costs, who can enter and terrain traits.'],
  portraits: ['Portraits', 'Face images and talk sprites for the conversations around a battle.'],
  portrait: ['Portrait', 'Give this class a face and a talk sprite for conversations.'],
  animations: ['Animations', 'Import an Aseprite sheet: Idle, Move, Attack, Be attacked and Die, each with its own speed.'],
  price: ['Price', 'Set what one unit costs in gold, steel or your own currencies.'],
  resources: ['Resources', 'Gold and your own currencies, and what each item costs to buy and sell.'],
  conversations: ['Conversations', 'Talk scenes before, during and after the battle, with portraits.'],
  paint: ['Paint terrain', 'Paint forest, water and forts tile by tile. In Lite Kit the map is open ground.'],
};
const RAIL = [
  ['sets', 'Game sets', 'game-sets'], ['home', 'Home', 'home'], ['classes', 'Classes', 'classes'], ['traits', 'Traits', 'traits'], ['gear', 'Class gear', 'trait-weapons'],
  ['equipment', 'Equipment', 'equipment'], ['consumables', 'Consumables', 'consumables'], ['terrain', 'Terrain', 'terrain'], ['portraits', 'Portraits', 'portraits'],
  ['scenarios', 'Scenarios', 'scenarios'], ['rules', 'Rules', 'rules'], ['settings', 'Settings', 'settings'],
];
const TIERS: [string, string][] = [['tier1', 'Tier 1'], ['tier2', 'Tier 2'], ['tier3', 'Tier 3'], ['boss', 'Boss']];
const OFF = 'Not in the web version';
const COLOURS: Record<string, string> = { grey: '#9aa3b5', green: '#4fb878', blue: '#4f7fc4', purple: '#a673e0', orange: '#f2a64c', red: '#d9604e' };
// Rules lists, from the sample set's stats.json, combat.json and resources.json.
const STAT_ROWS = [
  ['st_hp', 'HP', 'HP', 'Hit points. At 0 the unit falls.'], ['st_str', 'Strength', 'STR', 'Physical power.'], ['st_mag', 'Magic', 'MAG', 'Magic power.'], ['st_skl', 'Skill', 'SKL', 'Accuracy and timing.'],
  ['st_def', 'Defense', 'DEF', 'Physical defense.'], ['st_mdf', 'Magic Defense', 'MDF', 'Magic defense, separate from Defense.'], ['st_mov', 'Move', 'MOV', 'Move points per turn: how far a unit can move.'],
];
const BATTLE_ROWS = [
  ['ATK', 'Attack', 'STR + gear and traits', 'Physical attacks'], ['MAT', 'Magic attack', 'MAG + gear and traits', 'Magic attacks and heals'], ['HIT', 'Hit', '70 + 2 × SKL + gear and traits', 'Hit chance'],
  ['AVO', 'Avoid', 'SKL + gear and traits', 'Taken off the attacker’s Hit'], ['CRT', 'Crit', '½ × SKL + gear and traits', 'Crit chance'], ['GRD', 'Guard', '½ × DEF + gear and traits', 'Taken off physical damage'], ['MGD', 'Magic Guard', '½ × MDF + gear and traits', 'Taken off magic damage'],
];
const KINDS: [string, string][] = [['all', 'All'], ['physical', 'Physical'], ['magic', 'Magic'], ['heal', 'Heal'], ['defense', 'Defense']];
const CORE_STATS: (keyof Stats)[] = ['hp', 'str', 'mag', 'skl', 'def', 'mdf', 'mov'];
const esc = (s: unknown) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const pct = (n: number) => `× ${n.toFixed(2)}`;
const signed = (n: number) => (n > 0 ? '+' : '') + n;

// Held here so the browser keeps them decoded.
let pictures: HTMLImageElement[] = [];

export function mount(root: HTMLElement) {
  let doc = fresh();
  let undo: string[] = [], redo: string[] = [], edits: string[] = [];
  let lastKey = '';
  const ui = {
    tab: 'home', q: '', list: 'classes' as 'classes' | 'units', tier: 'all', rarity: 'all', open: new Set<string>(['class_rider']),
    cls: 'class_rider', unitSel: 'un_captain_aldo', kind: 'all', menu: false, sel: {} as Record<string, string>, trait: 'trait_charge', gear: 'cg_cavalry', edit: '' as '' | 'general' | 'combat' | 'portrait' | 'animations', price: false,
    scn: 'map', unit: '', msg: '', rule: 'damage', a: 'class_rider', b: 'class_bowman', round: 1, light: false, search: '', play: false, toast: '',
  };
  const find = <T extends { id: string }>(list: T[], id: string) => list.find((x) => x.id === id);
  const cls = () => find(doc.classes, ui.cls) ?? doc.classes[0];
  const trait = () => find(doc.traits, ui.trait) ?? doc.traits[0];
  const gear = () => find(doc.gear, ui.gear) ?? doc.gear[0];
  const unitOf = () => find(doc.units, ui.unitSel) ?? doc.units[0];
  const tierName = (t: string) => TIERS.find((x) => x[0] === t)?.[1] ?? t;

  /** One undoable change. The same key twice in a row (typing in one field) is one step. */
  const change = (label: string, fn: () => void, key = '') => {
    if (!key || key !== lastKey) undo.push(JSON.stringify(doc));
    if (undo.length > 100) undo.shift();
    lastKey = key;
    redo = [];
    fn();
    if (edits[0] !== label) edits = [label, ...edits].slice(0, 5);
  };
  const step = (from: string[], to: string[]) => {
    const s = from.pop();
    if (!s) return;
    to.push(JSON.stringify(doc));
    doc = JSON.parse(s);
    lastKey = '';
  };

  // ---------- Small parts ----------
  const spr = (kind: string, file: string, size: number, alt = '') => `<img class="px" src="/kit/sprites/${kind}/${file}" width="${size}" height="${size}" alt="${alt}" decoding="sync">`;
  const ico = (name: string) => `<i class="ico" style="--i:url(/kit/sprites/ui/${name}.png)"></i>`;
  const btn = (act: string, label: string, o: { v?: string; c?: string; off?: boolean; on?: boolean; aria?: string; tip?: string } = {}) =>
    `<button type="button" class="${o.c ?? 'b'}${o.on ? ' on' : ''}" data-act="${act}" data-v="${esc(o.v ?? '')}" data-k="${esc(act + ':' + (o.v ?? ''))}"${o.off ? ' disabled' : ''}${o.tip ? ` title="${esc(o.tip)}"` : ''}${o.on !== undefined ? ` aria-pressed="${o.on}"` : ''}${o.aria ? ` aria-label="${esc(o.aria)}"` : ''}>${label}</button>`;
  /** A control the real editor has and this page does not run. */
  const off = (label: string, c = 'b') => btn('', label, { off: true, tip: OFF, v: label, c });
  const importBtn = () => off('Import JSON');
  const tip = (text: string) => `<button type="button" class="tip" data-tip="${esc(text)}" aria-label="${esc(text)}">i</button>`;
  const dot = (colour: string) => `<i class="sw" style="background:${COLOURS[colour] ?? colour}"></i>`;
  const coreBtn = (act: string, label: string, on: boolean, v = '') => btn(act, `${label}<em>Core Kit</em>`, { c: 'lpill core', on, v });
  const coreMsg = (key: string) =>
    `<div class="coremsg" role="status">${ico(({ portrait: 'portraits', animations: 'classes', price: 'rules', resources: 'rules', conversations: 'portraits', paint: 'terrain' } as Record<string, string>)[key] ?? key)}
      <b class="ctag">Core Kit</b><h3>Only in the Core Kit</h3><p><strong>${CORE[key][0]}.</strong> ${CORE[key][1]}</p>
      <a class="b gold" href="${CORE_URL}" data-k="core">See Core Kit</a></div>`;
  const panel = (title: string, body: string, extra = '', c = '') => `<section class="pn ${c}"><header><h3>${title}</h3>${extra}</header>${body}</section>`;
  const status = (s: string) => `<span class="st ${s}">${s === 'tested' ? 'Tested' : 'Draft'}</span>`;
  const undoBar = () =>
    `${btn('undo', '↶', { c: 'b sq', off: !undo.length, aria: 'Undo' })}${btn('redo', '↷', { c: 'b sq', off: !redo.length, aria: 'Redo' })}`;
  const select = (k: string, v: string, opts: [string, string][], label: string) =>
    `<select data-in="${k}" data-k="in:${k}" aria-label="${esc(label)}">${opts.map(([a, b]) => `<option value="${esc(a)}"${a === v ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>`;
  const search = (ph: string) => `<input type="search" data-in="q" data-k="in:q" value="${esc(ui.q)}" placeholder="${ph}" aria-label="${ph}">`;
  const match = (s: string) => s.toLowerCase().includes(ui.q.trim().toLowerCase());
  const stepper = (k: string, n: number, label: string) =>
    `<span class="stepper">${btn('dec', '−', { v: k, c: 'b sq', aria: `${label} down` })}<output>${n}</output>${btn('inc', '+', { v: k, c: 'b sq', aria: `${label} up` })}</span>`;

  // ---------- Pages ----------
  const home = () => {
    const w = (tab: string, icon: string, name: string, n: string) => btn('tab', `${ico(icon)}<b>${name}</b><span>${n}</span>`, { v: tab, c: `wf${CORE[tab] || tab === 'resources' ? ' dim' : ''}` });
    const core = '<span class="cc">Coming in Core Kit</span>';
    const cards: [string, string, string, string, string][] = [
      ['classes', 'Classes', `${doc.classes.length} classes`, 'Tier 1 to 3 and Boss classes, with stats, growth, class gear and traits.', 'classes.json'],
      ['traits', 'Traits', `${doc.traits.length} traits`, 'Used on classes, class gear, equipment, units and terrain.', 'traits.json'],
      ['gear', 'Class gear', `${doc.gear.length} class gear`, 'A class can have several, with traits such as Charge and Swift.', 'class_gear.json'],
      ['equipment', 'Equipment', '0 items', 'No items yet.', 'equipment.json'],
      ['consumables', 'Consumables', '0 consumables', 'No consumables yet.', 'consumables.json'],
      ['terrain', 'Terrain', '1 terrain type', "Plains. A tile's abilities come from its traits.", 'terrain.json'],
      ['portraits', 'Portraits', '0 portraits', 'No portraits yet.', 'portraits.json'],
      ['units', 'Units', `${doc.units.length} units · in Classes`, 'Named characters made from a class, each with a level and traits.', 'units.json'],
      ['rules', 'Rules', 'Lists and formulas', 'Resources, teams, move types, tiers, rarity and the damage preview.', '6 data files'],
    ];
    const files = ['classes', 'traits', 'class_gear', 'combat', 'terrain', 'units', 'resources', 'teams', 'move_types'];
    const quick: [string, string][] = [['newclass', '+ New class'], ['', '+ New trait'], ['', '+ New class gear'], ['', '+ New equipment'], ['', '+ New consumable'], ['', '+ New terrain'], ['', '+ New portrait'], ['', 'Import JSON']];
    return `<div class="page hm"><div class="bar"><span class="sp"></span>${importBtn()}</div>${panel('Workflow · what to make first',
      `<div class="flow"><div><small>Step 1</small>${w('resources', 'rules', 'Resources', '4 resources')}${w('traits', 'traits', 'Traits', `${doc.traits.length} traits`)}</div>
      <div><small>Step 2</small>${w('gear', 'trait-weapons', 'Class gear', `${doc.gear.length} class gear`)}${w('equipment', 'equipment', 'Equipment', '0 items')}${w('consumables', 'consumables', 'Consumables', '0 items')}</div>
      <div><small>Step 3</small>${w('classes', 'classes', 'Classes', `${doc.classes.length} classes`)}</div>
      <div><small>Step 4</small>${w('portraits', 'portraits', 'Portraits', '0 portraits')}${w('rules', 'rules', 'Formula', 'Damage')}${w('terrain', 'terrain', 'Terrain', '1 type')}</div>
      <div><small>Step 5</small>${w('scenarios', 'scenarios', 'Scenarios', '1 scenario')}</div></div>`, '<span class="hint">Click a step to open that editor</span>')}
      <div class="cols"><div class="stack">${panel('Sample Kingdom · sample game set · demo data', `<p class="note">Game set ID: gs_sample_kingdom · Data folder: GameSets/gs_sample_kingdom/</p><p class="bar"><span class="st tested">✓ All data files found</span><span class="st tested">No warnings</span></p>`)}
      ${panel('Editor tabs', `<div class="cards five">${cards
        .map(([t, n, s, d, f]) => btn('tab', `<b>${n}</b>${CORE[t] ? core : '<span class="st tested ok">OK</span>'}<strong>${s}</strong><span>${d}</span><u>${f}</u>`, { v: t, c: `card${CORE[t] ? ' dim' : ''}` }))
        .join('')}</div>`, '<span class="hint">Click a card to open that tab</span>')}
      ${panel('Quick actions', `<div class="bar">${quick.map(([a, l]) => (a ? btn(a, l, { v: 'q' + l }) : off(l))).join('')}</div>`)}</div>
      <div class="stack">${panel('Recent edits', edits.length ? `<ul class="edits">${edits.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>` : '<p class="none"><b>No edits yet</b><br>What you add or change in this window shows here, newest first.</p>')}
      ${panel('Data files', `<ul class="files">${files.map((f) => `<li><u>${f}.json</u><span>✓ Loaded</span></li>`).join('')}</ul>`)}</div></div></div>`;
  };

  /** Promoted classes sit under their parent, 24 px further in, joined to its toggle by a line. `more` says, per level, whether that branch goes on below. */
  const classRow = (c: UnitClass, more: boolean[] = [], parent = '', flat = false): string => {
    const kids = flat ? [] : doc.classes.filter((k) => k.from_[0] === c.id);
    const isOpen = ui.open.has(c.id);
    const g = attackGear(doc, c);
    const deep = more.length;
    const from = flat ? find(doc.classes, c.from_[0])?.name : parent;
    const lines = more.map((m, i) => (i === deep - 1 ? `<i class="ln${m ? ' on' : ''}" style="left:${i * 24 + 9}px"></i><i class="ln h" style="left:${i * 24 + 9}px"></i>` : m ? `<i class="ln on" style="left:${i * 24 + 9}px"></i>` : '')).join('');
    const row = `<div class="row rsel cl${c.id === ui.cls ? ' on' : ''}" data-act="cls" data-v="${esc(c.id)}">
      <span class="tree" style="padding-left:${deep * 24}px">${lines}${kids.length && isOpen ? `<i class="ln stem" style="left:${deep * 24 + 9}px"></i>` : ''}${kids.length ? btn('open', isOpen ? '−' : '+', { v: c.id, c: 'tw', aria: `${isOpen ? 'Hide' : 'Show'} promotions of ${c.name}` }) : '<i class="tw"></i>'}
      ${btn('cls', `${spr('units', c.sprite, 28)}<b>${esc(c.name)}</b>`, { v: c.id, c: 'cell', aria: `Select ${c.name}` })}${from ? `<span class="from">from ${esc(from)}</span>` : ''}</span>
      <span class="x">${esc(c.size)}</span><span>${tierName(c.tier).replace('Tier ', 'T')}</span><span>${c.stats.hp}</span><span>${c.stats.str}</span><span>${c.stats.mag}</span><span>${c.stats.skl}</span><span>${c.stats.def}</span>
      <span class="g">${g ? `${spr('gear', g.sprite, 18)}<span>${esc(g.name)}</span>` : '–'}</span>${status(c.status)}</div>`;
    return row + (isOpen ? kids.map((k, i) => classRow(k, [...more, i < kids.length - 1], c.name)).join('') : '');
  };
  const classList = () => doc.classes.filter((k) => (ui.tier === 'all' || k.tier === ui.tier) && (match(k.name) || gearOf(doc, k).some((g) => match(g.name))));
  const unitList = () => doc.units.filter((u) => match(u.name) || match(find(doc.classes, u.classId)?.name ?? ''));
  const traitList = () => doc.traits.filter((x) => (ui.rarity === 'all' || x.rarity === ui.rarity) && (match(x.name) || match(x.effectText)));
  const gearList = () => doc.gear.filter((x) => (ui.kind === 'all' || (x.role ? 'defense' : x.damageType) === ui.kind) && match(x.name));
  /** With a filter on, the panel on the right follows the list: `first` jumps to its first row, else only when the selection is filtered out. */
  const follow = (first = false) => {
    const pick = (list: { id: string }[], cur: string) => (list.length && (first || !list.some((x) => x.id === cur)) ? list[0].id : cur);
    if (ui.tab === 'classes' && ui.list === 'units') ui.unitSel = pick(unitList(), ui.unitSel);
    else if (ui.tab === 'classes') ui.cls = pick(classList(), ui.cls);
    else if (ui.tab === 'traits') ui.trait = pick(traitList(), ui.trait);
    else if (ui.tab === 'gear') ui.gear = pick(gearList(), ui.gear);
  };
  const summary = (c: UnitClass) => {
    const b = battleStats(doc, c);
    return `<div class="stats">${Object.entries({ HP: maxHp(doc, c), ATK: b.ATK, MAT: b.MAT, HIT: b.HIT + '%', AVO: b.AVO + '%', CRT: b.CRT + '%', GRD: b.GRD, MGD: b.MGD })
      .map(([k, v]) => `<span><small>${k}</small><b>${v}</b></span>`).join('')}</div>`;
  };
  const classes = () => {
    if (ui.edit) return classEditor();
    const c = cls();
    const filtered = ui.q.trim() || ui.tier !== 'all';
    const rows = filtered
      ? classList().map((k) => classRow(k, [], '', true)).join('')
      : doc.classes.filter((k) => !k.from_.length || !doc.classes.some((p) => p.id === k.from_[0])).map((k) => classRow(k)).join('');
    const to = doc.classes.filter((k) => k.from_.includes(c.id));
    const bar = `<div class="bar">${btn('list', `Classes · ${doc.classes.length}`, { v: 'classes', c: 'lpill', on: ui.list === 'classes' })}${btn('list', `Units · ${doc.units.length}`, { v: 'units', c: 'lpill', on: ui.list === 'units' })}${search(ui.list === 'classes' ? 'Class name or class gear…' : 'Unit or class name…')}<span class="sp"></span>${undoBar()}${ui.list === 'classes' ? btn('newclass', '+ New class') : off('+ New unit')}${importBtn()}</div>`;
    if (ui.list === 'units') {
      const u = unitOf();
      const uc = find(doc.classes, u.classId);
      const team = (x: Unit) => (x.team === 'team_allies' ? '<span class="tm ally">Allies</span>' : '<span class="tm foe">Enemies</span>');
      return `<div class="page">${bar}<div class="cols">${panel(`Units · ${doc.units.length}`, `<div class="row head un"><span>Unit</span><span>Class</span><span>Level</span><span>Team</span></div><div class="rows">${unitList()
        .map((x) => {
          const k = find(doc.classes, x.classId);
          return `<div class="row rsel un${x.id === u.id ? ' on' : ''}" data-act="usel" data-v="${x.id}">${btn('usel', `${spr('units', k?.sprite ?? 'fighter.png', 28)}<b>${esc(x.name)}</b>`, { v: x.id, c: 'cell', aria: `Select ${x.name}` })}<span>${esc(k?.name ?? 'Missing class')}</span><span>${stepper('lv:' + x.id, x.level, `${x.name} level`)}</span>${team(x)}</div>`;
        }).join('') || '<p class="note">No unit matches.</p>'}</div>`, '<span class="hint">Named characters made from a class</span>')}
        ${panel('Selected unit', `<div class="bar in">${off('Edit unit', 'b gold')}${off('Duplicate')}${off('Delete')}</div>
        <div class="whois"><span class="frame">${spr('units', uc?.sprite ?? 'fighter.png', 72)}</span><div><h4>${esc(u.name)}</h4><code>${esc(u.id)}</code></div></div>
        <dl><dt>Class</dt><dd>${uc ? btn('go', esc(uc.name), { v: 'classes:' + uc.id, c: 'lnk' }) : 'Missing class'}</dd><dt>Level</dt><dd>${u.level}</dd><dt>Team</dt><dd>${team(u)}</dd><dt>Own traits</dt><dd>${u.traits.map((t) => esc(find(doc.traits, t)?.name ?? t)).join(', ') || 'None'}</dd><dt>Used in</dt><dd>${scnUnits.some((x) => x.unitId === u.id) ? sample.scenario.name : 'No scenario'}</dd></dl>${uc ? `<h5>Class battle stats · Lv 1</h5>${summary(uc)}` : ''}`, '', 'pside')}</div></div>`;
    }
    return `<div class="page">${bar}<div class="cols">${panel(`Classes · ${doc.classes.length}`,
      `<div class="bar in"><span class="hint">Tier</span>${btn('tier', 'All', { v: 'all', c: 'lpill', on: ui.tier === 'all' })}${TIERS.map(([v, l]) => btn('tier', l, { v, c: 'lpill', on: ui.tier === v })).join('')}</div>
      <div class="row head cl"><span class="tree h">Class</span><span class="x">Size</span><span>Tier</span><span>HP<i class="x"> · Lv 1</i></span><span>STR</span><span>MAG</span><span>SKL</span><span>DEF</span><span>Class gear</span><span>Status</span></div>
      <div class="rows">${rows || '<p class="note">No class matches.</p>'}</div><p class="note">A unit is made from a class: see the Units tab. Promotions are listed under their parent class: + shows them, − hides them.</p>`, '<span class="hint">Click to select · + shows promotions</span>')}
      ${panel('Selected class', `<div class="bar in">${btn('edit', 'Edit class', { v: 'general', c: 'b gold' })}${btn('dup', 'Duplicate')}${btn('testclass', '▶ Test class')}${btn('delclass', 'Delete', { off: doc.classes.length < 2 })}</div>
      <div class="whois"><span class="frame">${spr('units', c.sprite, 72)}</span><div><h4>${esc(c.name)}</h4><code>${esc(c.id)}</code><small>${tierName(c.tier)} · ${esc(c.size)} tiles</small>${status(c.status)}</div></div>
      <p class="note">${esc(c.description)}</p>${to.length ? `<p class="kv"><small>Promotes to</small> ${to.map((k) => btn('cls', esc(k.name), { v: k.id, c: 'lnk' })).join(', ')}</p>` : ''}
      ${c.from_.length ? `<p class="kv"><small>Promotes from</small> ${c.from_.map((id) => btn('cls', esc(find(doc.classes, id)?.name ?? id), { v: id, c: 'lnk' })).join(', ')}</p>` : ''}
      <h5>Battle stats · Lv 1</h5>${summary(c)}<h5>Class gear</h5><p>${gearOf(doc, c).map((g) => `<span class="chip">${spr('gear', g.sprite, 16)}${esc(g.name)}</span>`).join('')}</p>`, '', 'pside')}</div></div>`;
  };
  const classEditor = () => {
    const c = cls();
    const tabs = `${btn('edit', 'General', { v: 'general', c: 'lpill', on: ui.edit === 'general' })}${btn('edit', 'Combat', { v: 'combat', c: 'lpill', on: ui.edit === 'combat' })}${coreBtn('edit', 'Portrait', ui.edit === 'portrait', 'portrait')}${coreBtn('edit', 'Animations', ui.edit === 'animations', 'animations')}`;
    let main = '';
    if (ui.edit === 'portrait' || ui.edit === 'animations') main = panel(CORE[ui.edit][0], coreMsg(ui.edit));
    else if (ui.edit === 'general')
      main = panel('Class details', `<div class="form"><label>Class name<input data-in="name" data-k="in:name" maxlength="24" value="${esc(c.name)}"></label><label>ID<input value="${esc(c.id)}" readonly></label>
        <label>Tier${select('tier', c.tier, TIERS, 'Tier')}</label><label>Status${select('status', c.status, [['draft', 'Draft'], ['tested', 'Tested']], 'Status')}</label></div>
        <h5>Sprite</h5><div class="picks">${doc.classes.map((k) => k.sprite).filter((s, i, a) => a.indexOf(s) === i).map((s) => btn('sprite', spr('units', s, 40), { v: s, c: 'pick', on: s === c.sprite, aria: s.replace('.png', '') })).join('')}</div>
        <h5>Price · one unit</h5>${ui.price ? coreMsg('price') : coreBtn('price', '+ Add resource', false)}`);
    else {
      const b = battleStats(doc, c);
      const armor = doc.gear.filter((g) => g.role);
      const w = attackGear(doc, c);
      main = panel('Core stats', `<div class="two"><div><div class="row head cs"><span>Stat</span><span>Base · Lv 1</span><span>Growth</span></div>${CORE_STATS.map((k) => `<div class="row cs"><b>${k.toUpperCase()}</b>${stepper('st:' + k, c.stats[k], k.toUpperCase())}<span>${(c.growth[k] ?? [0, 0]).join(' – ')}</span></div>`).join('')}</div>
        <div><h5>Battle stats · auto</h5><div class="stats">${Object.entries({ ATK: b.ATK, MAT: b.MAT, HIT: b.HIT + '%', AVO: b.AVO + '%', CRT: b.CRT + '%', GRD: b.GRD, MGD: b.MGD, 'Max HP': maxHp(doc, c) }).map(([k, v]) => `<span><small>${k}</small><b>${v}</b></span>`).join('')}</div>
        <h5>Attack gear</h5>${select('weapon', w?.id ?? '', doc.gear.filter((g) => !g.role).map((g) => [g.id, g.name]), 'Attack gear')}
        <h5>Armor and shield</h5><div class="bar in">${armor.map((g) => btn('armor', esc(g.name), { v: g.id, c: 'lpill', on: c.gear.includes(g.id) })).join('')}</div>
        <h5>Traits</h5><div class="bar in">${c.traits.map((t) => btn('untrait', `${esc(find(doc.traits, t)?.name ?? t)} ×`, { v: t, c: 'lpill on', aria: `Remove ${find(doc.traits, t)?.name}` })).join('')}${select('addtrait', '', [['', '+ Add trait'], ...doc.traits.filter((t) => !c.traits.includes(t.id) && t.usedOn.some((u) => u === 'any' || u === 'class')).map((t) => [t.id, t.name] as [string, string])], 'Add trait')}</div></div></div>`);
    }
    return `<div class="page"><div class="bar">${btn('edit', '← Classes', { v: '' })}${tabs}<span class="sp"></span>${undoBar()}</div><div class="cols">${main}
      ${panel('Preview', `<div class="whois col"><span class="frame">${spr('units', c.sprite, 112)}</span><h4>${esc(c.name)}</h4><small>${tierName(c.tier)}</small></div>${summary(c)}${btn('testclass', 'Test in Damage', { c: 'b wide' })}`, '', 'pside')}</div></div>`;
  };

  const traits = () => {
    const t = trait();
    const rar = sample.rarities.rarities;
    const list = traitList();
    const on = [...doc.classes.filter((c) => c.traits.includes(t.id)).map((c) => c.name), ...doc.gear.filter((g) => g.traits.includes(t.id)).map((g) => g.name)];
    const cond = t.condition ? Object.entries(t.condition).map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => ' ' + m.toLowerCase())}: ${find(doc.gear, String(v))?.name ?? v}`).join(', ') : 'None';
    const can = t.action === 'statMod' || t.action === 'damageMod' || t.action === 'heal' || t.action === 'damage';
    return `<div class="page"><div class="bar">${search('Trait name or effect…')}<span class="sp"></span>${undoBar()}${off('+ New trait')}${importBtn()}</div><div class="cols">
      ${panel(`Traits · ${doc.traits.length}`, `<div class="bar in"><span class="hint">Rarity</span>${btn('rarity', 'All', { v: 'all', c: 'lpill', on: ui.rarity === 'all' })}${rar.map((r) => btn('rarity', r.name, { v: r.id, c: 'lpill', on: ui.rarity === r.id })).join('')}</div><div class="row head tr"><span>Name</span><span>Group</span><span>Effect</span><span>Rarity</span></div><div class="rows">${list
        .map((x) => `<div class="row rsel tr${x.id === t.id ? ' on' : ''}" data-act="trait" data-v="${x.id}">${btn('trait', `${spr('traits', x.icon, 22)}<b>${esc(x.name)}</b>`, { v: x.id, c: 'cell', aria: `Select ${x.name}` })}<span class="cap">${x.group}</span><span>${esc(x.effectText)}</span><span class="r ${x.rarity}">${x.rarity}</span></div>`).join('') || '<p class="note">No trait matches.</p>'}</div>`)}
      ${panel('Selected trait', `<div class="bar in">${off('Edit trait', 'b gold')}${off('Duplicate')}${off('Delete')}</div><div class="whois"><span class="frame sm">${spr('traits', t.icon, 40)}</span><div><h4>${esc(t.name)}</h4><code>${t.id}</code><small class="r ${t.rarity}">${t.rarity}</small></div></div>
        <dl><dt>Trigger</dt><dd>${esc(t.trigger.replace(/[A-Z]/g, (m) => ' ' + m.toLowerCase()))}</dd><dt>Target</dt><dd>${esc(t.target)}</dd><dt>Condition</dt><dd>${esc(cond)}</dd><dt>Value</dt><dd>${can ? stepper('tv', t.value, 'Value') + (t.valueType === 'percent' ? '%' : '') : t.value}</dd><dt>Chance</dt><dd>${t.chance}%</dd></dl>
        <h5>Used by</h5><p class="note">${on.length ? on.map(esc).join(', ') : 'Nothing yet. Add it to a class or a class gear.'}</p><p class="note">Change the value, then see the hit move in Rules › Damage.</p>`, '', 'pside')}</div></div>`;
  };
  const gears = () => {
    const g = gear();
    const nameOf = (id: string) => find(doc.gear, id)?.name ?? id;
    const users = (x: Gear) => doc.classes.filter((c) => c.gear.includes(x.id));
    const by = (x: Gear) => { const u = users(x); return u.length ? esc(u[0].name) + (u.length > 1 ? ` +${u.length - 1}` : '') : 'No class'; };
    const dmg = (x: Gear) => (x.role ? 'Defense' : (x.damageType ?? '–'));
    const reach = (x: Gear) => (x.role ? '–' : `${x.mapRange} / ${x.moveRange ?? 0}`);
    // Class gear has no status of its own: like the editor, it shows its class's.
    const st = (x: Gear) => status(users(x)[0]?.status ?? 'draft');
    return `<div class="page"><div class="bar">${search('Class gear name…')}<span class="sp"></span>${undoBar()}${off('+ New class gear')}${importBtn()}</div><div class="cols">
      ${panel(`Class gear · ${doc.gear.length}`, `<div class="bar in"><span class="hint">Damage</span>${KINDS.map(([v, l]) => btn('kind', l, { v, c: 'lpill', on: ui.kind === v })).join('')}</div><div class="row head ge"><span>Name</span><span>Used by</span><span>Damage</span><span>Hit / Move</span><span>Type</span><span>Status</span></div><div class="rows">${gearList()
        .map((x) => `<div class="row rsel ge${x.id === g.id ? ' on' : ''}" data-act="gear" data-v="${x.id}">${btn('gear', `${spr('gear', x.sprite, 22)}<b>${esc(x.name)}</b>`, { v: x.id, c: 'cell', aria: `Select ${x.name}` })}<span>${by(x)}</span><span class="cap">${dmg(x)}</span><span>${reach(x)}</span><span class="cap">${x.role ?? x.weaponType ?? '–'}</span>${st(x)}</div>`).join('') || '<p class="note">No class gear matches.</p>'}</div>`)}
      ${panel('Selected class gear', `<div class="bar in">${off('Edit class gear', 'b gold')}${off('Duplicate')}${off('Delete')}</div><div class="whois"><span class="frame sm">${spr('gear', g.sprite, 40)}</span><div><h4>${esc(g.name)}</h4><code>${g.id}</code>${st(g)}</div></div><p class="note">${esc(g.description ?? '')}</p>
        <dl><dt>Used by</dt><dd>${users(g).map((c) => btn('go', esc(c.name), { v: 'classes:' + c.id, c: 'lnk' })).join(', ') || 'No class'}</dd><dt>Damage</dt><dd class="cap">${dmg(g)}</dd><dt>Hit / Move</dt><dd>${g.role ? '–' : `${reach(g)} <small>tiles</small>`}</dd><dt>Type</dt><dd class="cap">${g.role ?? g.weaponType ?? '–'}</dd></dl>
        ${g.advantageVs?.length ? `<h5>Advantage vs</h5>${g.advantageVs.map((a, i) => `<p class="kv"><span>${esc(nameOf(a.targetId))}</span>${stepper('adv:' + i, a.bonusPercent, `Advantage vs ${nameOf(a.targetId)}`)}%</p>`).join('')}` : ''}
        ${g.damageTaken?.length ? `<h5>Damage taken</h5>${g.damageTaken.map((d) => `<p class="kv"><span>${d.kind}${d.when === 'any' ? '' : ' · ' + d.when}</span><b>${Math.round(d.taken * 100)}%</b></p>`).join('')}` : ''}
        <h5>Traits</h5><div class="bar in">${g.traits.map((t) => btn('gtrait', `${esc(find(doc.traits, t)?.name ?? t)} ×`, { v: t, c: 'lpill on', aria: `Remove ${find(doc.traits, t)?.name}` })).join('')}${select('addgtrait', '', [['', '+ Add trait'], ...doc.traits.filter((t) => !g.traits.includes(t.id) && t.usedOn.some((u) => u === 'any' || u === 'classGear')).map((t) => [t.id, t.name] as [string, string])], 'Add trait')}</div>`, '', 'pside')}</div></div>`;
  };

  const scenarios = () => {
    const tab = (v: string, l: string) => btn('scn', l, { v, c: 'lpill', on: ui.scn === v });
    const bar = `<div class="bar"><b class="ttl">${sample.scenario.name}</b>${coreBtn('scn', 'Conversations', ui.scn === 'conversations', 'conversations')}${tab('map', 'Map')}${tab('goals', 'Goals')}${tab('summary', 'Summary')}<span class="sp"></span>${undoBar()}${off('+ New scenario')}${importBtn()}${btn('play', '▶ Play test', { c: 'b gold' })}</div>`;
    const su = scnUnits.map((s) => ({ ...s, u: find(doc.units, s.unitId)! }));
    let body = '';
    if (ui.play) body = panel('Play test', `<div class="coremsg">${ico('scenarios')}<h3>Play test runs inside Unity</h3><p>In Lite Kit you play this battle right in the editor, with every attack in an animated battle scene. This web demo stops here.</p>${btn('play', 'Back to the scenario', { v: 'off' })}</div>`, '', 'grow');
    else if (ui.scn === 'conversations') body = panel('Conversations', coreMsg('conversations'), '', 'grow');
    else if (ui.scn === 'goals') body = panel('Goals', `<div class="two"><div><h5>Victory</h5><p class="kv"><b>Defeat all</b></p><p class="note">You win when every enemy falls.</p></div><div><h5>Defeat</h5><p class="kv"><b>All allies lost</b></p><p class="note">The battle ends when no ally is left.</p></div></div>`, '', 'grow');
    else if (ui.scn === 'summary') {
      const checks: [boolean, string][] = [
        [su.every((s) => find(doc.classes, s.u.classId)), 'Every unit has a class'],
        [su.every((s) => find(doc.classes, s.u.classId) && attackGear(doc, find(doc.classes, s.u.classId)!)), 'Every class has attack gear'],
        [su.every((s) => doc.pos[s.unitId]), 'Every unit stands in its zone'],
        [true, 'Victory and defeat goals are set'],
      ];
      body = panel('Ready to play?', `<ul class="chk">${checks.map(([ok, l]) => `<li class="${ok ? 'ok' : 'bad'}">${ok ? '✓' : '!'} ${l}</li>`).join('')}</ul><p class="note">${esc(sample.scenario.description)}</p>`, '', 'grow');
    } else {
      const at = new Map(su.map((s) => [doc.pos[s.unitId].join(), s]));
      let tiles = '';
      for (let y = 0; y < ROWS; y++)
        for (let x = 0; x < COLS; x++) {
          const z = zones.find((q) => x >= q.from[0] && x <= q.to[0] && y >= q.from[1] && y <= q.to[1]);
          const s = at.get(`${x},${y}`);
          const k = s && find(doc.classes, s.u.classId);
          const label = s ? `${s.u.name}, column ${x + 1}, row ${y + 1}` : `Column ${x + 1}, row ${y + 1}`;
          tiles += `<button type="button" class="tile ${z ? z.side : ''}${s && s.unitId === ui.unit ? ' sel' : ''}" data-act="tile" data-v="${x},${y}" data-k="t:${x},${y}" aria-label="${esc(label)}"${!s && !ui.unit ? ' tabindex="-1"' : ''}>${k ? spr('units', k.sprite, 44) : ''}</button>`;
        }
      const u = su.find((s) => s.unitId === ui.unit);
      body = `<div class="cols">${panel('Map · 16 × 9', ui.scn === 'paint' ? coreMsg('paint') : `<div class="map">${tiles}</div><p class="note" role="status">${esc(ui.msg || 'Click a unit, then a tile in its own zone to move it there.')}</p>`,
        `<span class="bar in">${btn('scn', 'Select', { v: 'map', c: 'lpill', on: ui.scn !== 'paint' })}${coreBtn('scn', 'Paint terrain', ui.scn === 'paint', 'paint')}</span>`)}
        ${panel(u ? esc(u.u.name) : 'Units', u ? `<div class="whois col"><span class="frame">${spr('units', find(doc.classes, u.u.classId)?.sprite ?? 'fighter.png', 88)}</span><small>${esc(find(doc.classes, u.u.classId)?.name ?? '')} · Lv ${u.u.level}</small><span class="tm ${u.side === 'player' ? 'ally' : 'foe'}">${u.side === 'player' ? 'Allies' : 'Enemies'}</span></div>`
          : `${su.map((s) => btn('unit', `${spr('units', find(doc.classes, s.u.classId)?.sprite ?? 'fighter.png', 26)}<b>${esc(s.u.name)}</b><span class="tm ${s.side === 'player' ? 'ally' : 'foe'}">Lv ${s.u.level}</span>`, { v: s.unitId, c: 'cell full' })).join('')}`, '', 'pside narrow')}</div>`;
    }
    return `<div class="page">${bar}${body}</div>`;
  };

  const RULES: [string, [string, string][]][] = [
    ['Formula', [['damage', 'Damage'], ['battle', 'Battle']]], ['Stats', [['core', 'Core stats'], ['bstats', 'Battle stats']]],
    ['Grades', [['tiers', 'Tiers'], ['rarity', 'Rarity']]], ['Lists', [['teams', 'Teams'], ['move', 'Move types'], ['resources', 'Resources']]],
  ];
  const swatches = (cur: string) => `<span class="sws">${Object.keys(COLOURS).map((c) => `<button type="button" class="swb${c === cur ? ' on' : ''}" disabled title="${OFF}" aria-label="${c}">${dot(c)}</button>`).join('')}</span>`;
  const ro = (v: string) => `<input value="${esc(v)}" disabled title="${OFF}">`;
  const field = (l: string, body: string) => `<div class="fld"><span>${l}</span><div>${body}</div></div>`;
  const toggle = (on: boolean, l: string) => `<button type="button" class="tog${on ? ' on' : ''}" role="switch" aria-checked="${on}" disabled title="${OFF}"><i></i>${l}</button>`;
  /** One Rules list: rows on the left, the picked row's fields on the right. */
  const ruleList = (key: string, title: string, thing: string, head: string[], cols: string, rows: { id: string; name: string; cells: string[]; more: string }[]) => {
    const cur = rows.find((x) => x.id === ui.sel[key]) ?? rows[0];
    const grid = `style="grid-template-columns:${cols}"`;
    return `<div class="cols">${panel(`${title} · ${rows.length}`, `<div class="row head" ${grid}>${head.map((h) => `<span>${h}</span>`).join('')}</div>${rows.map((x) => `<div class="row rsel${x === cur ? ' on' : ''}" ${grid} data-act="rsel" data-v="${key}:${x.id}">${btn('rsel', x.name, { v: `${key}:${x.id}`, c: 'cell' })}${x.cells.map((c) => `<span>${c}</span>`).join('')}</div>`).join('')}<p class="note">Set once, then mostly left at their defaults. Every game set has its own copy.</p>`)}
      ${panel(`Selected ${thing}`, `<div class="bar in">${off(`Edit ${thing}`, 'b gold')}${off('Duplicate')}${off('Delete')}</div>${cur.more}`, '', 'pside narrow')}</div>`;
  };

  const rules = () => {
    const names = (list: { name: string }[]) => esc(list.map((x) => x.name).join(', ')) || 'None yet';
    const NEW: Record<string, string> = { core: 'stat', bstats: 'battle stat', tiers: 'tier', rarity: 'rarity', teams: 'team', move: 'move type' };
    let body = '';
    if (ui.rule === 'resources') body = panel('Resources', coreMsg('resources'));
    else if (ui.rule === 'core')
      body = ruleList('core', 'Core stats', 'stat', ['Name', 'Short', 'What it does'], '1.1fr 60px 2fr', STAT_ROWS.map(([id, name, short, text]) => ({
        id, name: `<b>${name}</b>`, cells: [short, text], more: field('Name', ro(name)) + field('Short', ro(short)) + field('ID', `<code>${id}</code>`) + field('Lowest value', ro('0')) + `<p class="note">${text}${id === 'st_hp' || id === 'st_mov' ? ' Always in the set: it cannot be deleted.' : ''}</p>`,
      })));
    else if (ui.rule === 'bstats')
      body = ruleList('bstats', 'Battle stats', 'battle stat', ['Name', 'Short', 'Worked out from'], '1fr 60px 1.8fr', BATTLE_ROWS.map(([short, name, from, used]) => ({
        id: short, name: `<b>${name}</b>`, cells: [short, from], more: field('Name', ro(name)) + field('Short', ro(short)) + field(`Formula ${tip('Battle stats are worked out from Core stats, then class gear and traits are added.')}`, ro(from)) + field('Used for', used),
      })));
    else if (ui.rule === 'tiers')
      body = ruleList('tiers', 'Tiers', 'tier', ['Name', 'Promotes from', 'Classes'], '1.2fr 1.2fr 70px', sample.tiers.map((t) => {
        const child = sample.tiers.find((x) => x.parent === t.id);
        const used = doc.classes.filter((c) => c.tier === t.id);
        return { id: t.id, name: `<b>${t.parent ? '<span class="arr">↳</span> ' : ''}${t.name}</b>`, cells: [t.parent ? tierName(t.parent) : '–', String(used.length)], more: field('Name', ro(t.name)) + field('ID', `<code>${t.id}</code>`) + field('Parent tier', ro(t.parent ? tierName(t.parent) : 'None')) + field('Child tier', ro(child?.name ?? 'None')) + field('Used by', names(used)) };
      }));
    else if (ui.rule === 'rarity')
      body = ruleList('rarity', 'Rarity', 'rarity', ['Name', 'Colour', 'Used by'], '1.3fr 1fr 90px', sample.rarities.rarities.map((x) => {
        const used = doc.traits.filter((t) => t.rarity === x.id);
        return { id: x.id, name: `${dot(x.colour)}<b>${x.name}</b>`, cells: [`<span class="cap">${x.colour}</span>`, `${used.length} trait${used.length === 1 ? '' : 's'}`], more: field('Name', ro(x.name)) + field('ID', `<code>${x.id}</code>`) + field('Colour', swatches(x.colour)) + field('Used by', names(used)) };
      }));
    else if (ui.rule === 'teams')
      body = ruleList('teams', 'Teams', 'team', ['Name', 'Controlled by', 'Units'], '1.3fr 1fr 70px', sample.teams.map((t) => {
        const used = doc.units.filter((u) => u.team === t.id);
        const by = `<span class="bar">${['Player', 'AI'].map((l) => `<button type="button" class="lpill${(t.control === 'ai') === (l === 'AI') ? ' on' : ''}" disabled title="${OFF}">${l}</button>`).join('')}</span>`;
        return { id: t.id, name: `${dot(t.colour)}<b>${t.name}</b>`, cells: [t.control === 'ai' ? 'AI' : 'Player', String(used.length)], more: field('Name', ro(t.name)) + field('ID', `<code>${t.id}</code>`) + field('Controlled by', by) + field('Colour', swatches(t.colour)) + field('Units on team', names(used)) };
      }));
    else if (ui.rule === 'move')
      body = ruleList('move', 'Move types', 'move type', ['Name', 'Colour'], '1.3fr 1fr', sample.moveTypes.moveTypes.map((t) => ({
        id: t.id, name: `${dot(t.colour)}<b>${t.name}</b>`, cells: [`<span class="cap">${t.colour}</span>`], more: field('Name', ro(t.name)) + field('ID', `<code>${t.id}</code>`) + field('Colour', swatches(t.colour)),
      })));
    else if (ui.rule === 'battle')
      body = panel('Battle', `<div class="two"><div>${field(`Rounds per battle ${tip('Each unit attacks once a round.')}`, ro('2'))}${field(`Turn order ${tip('Rules are checked top to bottom. The first one that gives an answer decides.')}`, '<ol class="ord"><li>Highest SKL first</li><li>Attacker first</li></ol>')}${field('Terrain effects', toggle(true, 'On'))}</div>
        <div>${field('Hit chance', toggle(true, 'On'))}${field('Crit chance', toggle(true, 'On'))}${field(`Doubling ${tip('A unit with more Skill than its target can attack a second time.')}`, toggle(true, 'On'))}${field('Starts at SKL higher by', ro('1'))}${field('Chance per point', ro('10%'))}${field('Highest chance', ro('100%'))}</div></div><p class="note">These are the sample set’s rules. You can change them all in the editor.</p>`);
    else {
      const a = find(doc.classes, ui.a) ?? doc.classes[0], b = find(doc.classes, ui.b) ?? doc.classes[0];
      const h = hit(doc, a, b, ui.round);
      const term = (n: string, l: string, t: string) => `<span class="term"><b>${n}</b><small>${l} ${tip(t)}</small></span>`;
      const hp = maxHp(doc, b);
      const opts = doc.classes.map((c) => [c.id, c.name] as [string, string]);
      const n = hitsToDefeat(doc, a, b);
      const left = h && !h.heal ? Math.max(0, hp - h.damage) : hp;
      body = panel('Damage settings', `<div class="set">${field(`Minimum damage ${tip('A hit that lands always does at least this much.')}`, stepper('min', doc.minDamage, 'Minimum damage'))}${field(`Rounding ${tip('Damage is rounded once, at the very end.')}`, ro('Round down'))}${field(`Crit damage ${tip('What a crit does, as a share of the normal damage.')}`, ro('200%'))}${field(`Armor ${tip('Guard is half of DEF, Magic Guard half of MDF. It is taken off after everything else.')}`, ro('Subtract Guard'))}</div>`) + panel('Damage preview', `<div class="fight"><div><span class="frame">${spr('units', a.sprite, 88)}</span>${select('a', a.id, opts, 'Attacker')}</div>
        <div class="vs">${btn('swap', '⇄', { c: 'b sq', aria: 'Swap attacker and target' })}<strong>${h ? h.damage : '–'}</strong><small>${h?.heal ? 'HP healed' : 'damage'}</small></div>
        <div><span class="frame flip">${spr('units', b.sprite, 88)}</span>${select('b', b.id, opts, 'Target')}<div class="hp"><i style="width:${(left / hp) * 100}%"></i></div><small>${left} / ${hp} HP after this hit</small></div></div>
        <div class="bar in"><span class="hint">Round</span>${[1, 2].map((r) => btn('round', r === 1 ? '1' : '2 and later', { v: String(r), c: 'lpill', on: ui.round === r })).join('')}<span class="sp"></span>${h && !h.heal ? `<span class="hint">Hit ${h.hit}% · Crit ${h.crit}% · ${n} hit${n === 1 ? '' : 's'} to defeat</span>` : ''}</div>
        ${h && !h.heal ? `<div class="calc">${term(String(h.attack), 'attack', 'Attack for physical hits, Magic attack for magic hits.')}${term(pct(h.advantage), 'advantage', 'Class gear bonus against the target’s armor or class gear.')}${term(pct(h.attackerTraits), 'traits', 'The attacker’s traits that raise damage, such as Charge in round 1.')}${term(pct(h.targetTraits), 'target traits', 'The target’s traits that change the damage it takes.')}${term(pct(h.armor), 'armor', 'What the target’s armor and shield let through.')}${term('− ' + h.guard, 'guard', 'Guard for physical hits, Magic Guard for magic hits.')}${term('= ' + h.raw.toFixed(2), 'result', 'Rounded down, and never under Minimum damage.')}</div><p class="note">Traits that fire: ${h.fired.length ? h.fired.map(esc).join(' · ') : 'none'}</p>` : '<p class="note">This class only heals.</p>'}`);
    }
    return `<div class="page"><div class="bar"><span class="sp"></span>${undoBar()}${btn('resetrules', 'Reset to defaults', { off: doc.minDamage === sample.minDamage })}${NEW[ui.rule] ? off(`+ New ${NEW[ui.rule]}`) : ''}${importBtn()}</div><div class="cols rl"><nav class="pn list" aria-label="Rules">${RULES.map(([g, items]) => `<h5>${g}</h5>${items.map(([v, l]) => btn('rule', v === 'resources' ? `${l}<em>Core Kit</em>` : l, { v, c: `li${v === 'resources' ? ' core' : ''}`, on: ui.rule === v })).join('')}`).join('')}</nav><div class="stack">${body}</div></div></div>`;
  };
  const sets = () =>
    `<div class="page"><div class="bar"><span class="sp"></span>${off('+ New game set')}${importBtn()}</div>${panel('Game sets · 1', `<div class="cards">${btn('tab', `<b>Sample Kingdom</b><span>${doc.classes.length} classes · ${doc.traits.length} traits · 1 scenario</span>`, { v: 'home', c: 'card' })}</div><p class="note">A game set holds all the data of one game. This demo has the sample set.</p>`, '', 'grow')}</div>`;
  const settings = () =>
    `<div class="page">${panel('Appearance', `<p class="kv"><span>Theme</span><span class="bar in">${btn('theme', 'Dark', { v: 'dark', c: 'lpill', on: !ui.light })}${btn('theme', 'White', { v: 'white', c: 'lpill', on: ui.light })}</span></p><p class="note">The real editor also comes in six languages.</p>`)}
    ${panel('Demo', `<p class="note">This is a mini web version of the Lite Kit editor, for trying things out. Nothing you change here is saved.</p>${btn('reset', 'Reset the demo')}`)}</div>`;

  const results = () => {
    const q = ui.search.trim().toLowerCase();
    if (!q) return '';
    const hits = [
      ...doc.classes.map((x) => ['classes', x.id, x.name, 'Class']), ...doc.traits.map((x) => ['traits', x.id, x.name, 'Trait']),
      ...doc.gear.map((x) => ['gear', x.id, x.name, 'Class gear']), ['scenarios', '', sample.scenario.name, 'Scenario'],
    ].filter((x) => x[2].toLowerCase().includes(q)).slice(0, 7);
    return `<div class="results">${hits.map((x) => btn('go', `<b>${esc(x[2])}</b><span>${x[3]}</span>`, { v: `${x[0]}:${x[1]}`, c: 'res' })).join('') || '<p class="note">Nothing found.</p>'}</div>`;
  };

  const render = () => {
    const act = document.activeElement as HTMLInputElement | null;
    const key = act && root.contains(act) ? act.dataset.k : undefined;
    const caret = act && act.tagName === 'INPUT' ? act.selectionStart : null;
    const scroll = root.querySelector('.rows')?.scrollTop ?? 0;
    const page = CORE[ui.tab] && RAIL.some((r) => r[0] === ui.tab)
      ? `<div class="page">${panel(CORE[ui.tab][0], coreMsg(ui.tab), '', 'grow')}</div>`
      : ({ sets, home, classes, traits, gear: gears, scenarios, rules, settings } as Record<string, () => string>)[ui.tab]();
    const crumb = RAIL.find((r) => r[0] === ui.tab)![1];
    root.classList.toggle('light', ui.light);
    const place = ui.tab === 'home' || ui.tab === 'sets' ? '' : ` <i>›</i> <b>${crumb}</b>`;
    root.innerHTML = `<header class="top"><img class="emb" src="/logo/red-maple-mark-${ui.light ? 'on-light' : 'on-dark'}.svg" width="40" height="40" alt=""><b class="name">Turn-Based RPG Kit Lite</b>
      <div class="crumb"><button type="button" class="gs" data-act="menu" data-v="" data-k="menu:" aria-expanded="${ui.menu}">Sample Kingdom <span aria-hidden="true">▾</span></button>${place}${ui.menu ? `<div class="results gsm">${btn('tab', '<b>Sample Kingdom</b><span>✓</span>', { v: 'home', c: 'res' })}${btn('tab', 'All game sets', { v: 'sets', c: 'res' })}${off('+ New game set', 'res')}</div>` : ''}</div>
      <div class="find">${ico('search')}<input type="search" data-in="search" data-k="in:search" value="${esc(ui.search)}" placeholder="Search classes, traits, gear…" aria-label="Search the game set"><kbd>Ctrl+F</kbd>${results()}</div>
      <a class="disc" href="${KIT_DISCORD_URL}" target="_blank" rel="noopener" data-k="disc" aria-label="Discord"><i class="ico" style="--i:url(/kit/sprites/ui/discord.svg)"></i></a><span class="keys">F1 = Home · Esc = back</span></header>
      <nav class="rail" aria-label="Editor">${RAIL.map(([v, l, i]) => btn('tab', `${ico(i)}<span>${l}</span>${CORE[v] ? '<i class="dot"></i>' : ''}`, { v, c: `rb${CORE[v] ? ' dim' : ''}${['home', 'classes', 'settings'].includes(v) ? ' sep' : ''}${v === 'rules' ? ' last' : ''}`, on: ui.tab === v, aria: CORE[v] ? `${l}, Core Kit only` : l })).join('')}</nav>
      <div class="body">${page}</div>`;
    const rows = root.querySelector('.rows');
    if (rows) rows.scrollTop = scroll;
    if (key) {
      const el = [...root.querySelectorAll<HTMLInputElement>('[data-k]')].find((e) => e.dataset.k === key);
      el?.focus({ preventScroll: true });
      if (el && caret !== null && el.tagName === 'INPUT') el.setSelectionRange?.(caret, caret);
    }
  };

  // ---------- Input ----------
  const nudge = (k: string, by: number) => {
    const [kind, id] = k.split(':');
    const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
    if (kind === 'st') change(`${cls().name}: ${id.toUpperCase()} changed`, () => (cls().stats[id as keyof Stats] = clamp(cls().stats[id as keyof Stats] + by, id === 'hp' ? 1 : 0, 999)));
    if (kind === 'lv') {
      const u = find(doc.units, id)!;
      change(`${u.name}: level changed`, () => (u.level = clamp(u.level + by, 1, 20)));
    }
    if (kind === 'min') change('Damage: minimum changed', () => (doc.minDamage = clamp(doc.minDamage + by, 0, 99)));
    if (kind === 'tv') change(`${trait().name}: value changed`, () => (trait().value = clamp(trait().value + by, -100, 200)));
    if (kind === 'adv') change(`${gear().name}: advantage changed`, () => (gear().advantageVs![+id].bonusPercent = clamp(gear().advantageVs![+id].bonusPercent + by * 5, 0, 200)));
  };
  const freshId = (base: string) => {
    let n = 2, id = base;
    while (find(doc.classes, id)) id = `${base}_${n++}`;
    return id;
  };
  const openTab = (v: string) => {
    ui.q = ui.search = ui.msg = '';
    ui.edit = '';
    ui.price = ui.play = ui.menu = false;
    ui.tier = ui.rarity = ui.kind = 'all';
    if (v === 'units') [ui.tab, ui.list] = ['classes', 'units'];
    else if (v === 'resources') [ui.tab, ui.rule] = ['rules', 'resources'];
    else {
      if (v === 'rules') ui.rule = 'damage';
      if (v === 'classes') ui.list = 'classes';
      ui.tab = v;
    }
  };
  const actions: Record<string, (v: string) => void> = {
    tab: openTab,
    go: (v) => {
      const [t, id] = v.split(':');
      openTab(t);
      if (t === 'classes') ui.cls = id;
      if (t === 'traits') ui.trait = id;
      if (t === 'gear') ui.gear = id;
      let p = find(doc.classes, id)?.from_[0];
      while (p) {
        ui.open.add(p);
        p = find(doc.classes, p)?.from_[0];
      }
    },
    undo: () => step(undo, redo),
    redo: () => step(redo, undo),
    inc: (v) => nudge(v, 1),
    dec: (v) => nudge(v, -1),
    list: (v) => ((ui.list = v as 'classes' | 'units'), (ui.q = '')),
    tier: (v) => ((ui.tier = v), follow(v !== 'all')),
    rarity: (v) => ((ui.rarity = v), follow(v !== 'all')),
    kind: (v) => ((ui.kind = v), follow(v !== 'all')),
    menu: () => (ui.menu = !ui.menu),
    usel: (v) => (ui.unitSel = v),
    rsel: (v) => (ui.sel[v.split(':')[0]] = v.split(':')[1]),
    resetrules: () => change('Damage: back to defaults', () => (doc.minDamage = sample.minDamage)),
    open: (v) => (ui.open.has(v) ? ui.open.delete(v) : ui.open.add(v)),
    cls: (v) => (ui.cls = v),
    trait: (v) => (ui.trait = v),
    gear: (v) => (ui.gear = v),
    edit: (v) => ((ui.edit = v as typeof ui.edit), (ui.price = false)),
    price: () => (ui.price = true),
    newclass: () => {
      ui.tab = 'classes';
      ui.list = 'classes';
      const id = freshId('class_new');
      change('New class added', () =>
        doc.classes.push({ id, name: 'New class', sprite: 'fighter.png', size: '1x1', tier: 'tier1', from_: [], stats: { hp: 24, str: 7, mag: 1, skl: 5, def: 4, mdf: 2, mov: 5 }, growth: {}, gear: ['cg_fighters_sword'], traits: [], status: 'draft', description: '' }),
      );
      Object.assign(ui, { cls: id, edit: 'general', tier: 'all', q: '' });
    },
    dup: () => {
      const id = freshId(cls().id + '_copy');
      const c = { ...structuredClone(cls()), id, name: cls().name + ' copy', status: 'draft' };
      change(`${cls().name} duplicated`, () => doc.classes.splice(doc.classes.indexOf(cls()) + 1, 0, c));
      ui.cls = id;
    },
    delclass: () => {
      const c = cls();
      change(`${c.name} deleted`, () => {
        doc.classes = doc.classes.filter((k) => k !== c);
        doc.classes.forEach((k) => (k.from_ = k.from_.filter((p) => p !== c.id)));
      });
      ui.cls = doc.classes[0].id;
    },
    sprite: (v) => change(`${cls().name}: sprite changed`, () => (cls().sprite = v)),
    armor: (v) => change(`${cls().name}: armor changed`, () => (cls().gear = cls().gear.includes(v) ? cls().gear.filter((g) => g !== v) : [...cls().gear, v])),
    untrait: (v) => change(`${cls().name}: trait removed`, () => (cls().traits = cls().traits.filter((t) => t !== v))),
    gtrait: (v) => change(`${gear().name}: trait removed`, () => (gear().traits = gear().traits.filter((t) => t !== v))),
    testclass: () => {
      const id = cls().id;
      openTab('rules');
      Object.assign(ui, { rule: 'damage', a: id });
    },
    scn: (v) => Object.assign(ui, { scn: v, play: false, unit: '', msg: '' }),
    play: (v) => (ui.play = v !== 'off'),
    unit: (v) => ((ui.unit = v), (ui.msg = 'Now click a tile in its zone.')),
    tile: (v) => {
      const [x, y] = v.split(',').map(Number);
      const here = scnUnits.find((s) => doc.pos[s.unitId].join() === v);
      if (!ui.unit) {
        if (here) actions.unit(here.unitId);
        return;
      }
      if (here) {
        ui.unit = here.unitId === ui.unit ? '' : here.unitId;
        ui.msg = '';
        return;
      }
      const s = scnUnits.find((q) => q.unitId === ui.unit)!;
      const z = zones.find((q) => q.id === s.zone)!;
      const name = find(doc.units, s.unitId)!.name;
      if (x < z.from[0] || x > z.to[0] || y < z.from[1] || y > z.to[1]) ui.msg = `${name} starts in ${z.name}. Pick a tile there.`;
      else {
        change(`${name} moved on the map`, () => (doc.pos[s.unitId] = [x, y]));
        ui.msg = `${name} moved.`;
        ui.unit = '';
      }
    },
    rule: (v) => (ui.rule = v),
    round: (v) => (ui.round = +v),
    swap: () => ([ui.a, ui.b] = [ui.b, ui.a]),
    theme: (v) => (ui.light = v === 'white'),
    reset: () => {
      doc = fresh();
      undo = [];
      redo = [];
      edits = [];
      openTab('home');
    },
  };
  root.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
    if (!el) {
      if (ui.menu) {
        ui.menu = false;
        render();
      }
      return;
    }
    if (el.dataset.act !== 'menu') ui.menu = false;
    lastKey = '';
    actions[el.dataset.act!]?.(el.dataset.v!);
    render();
  });
  root.addEventListener('dblclick', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
    if (el?.dataset.act === 'cls') {
      ui.edit = 'general';
      render();
    }
  });
  root.addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement;
    const k = el.dataset.in;
    if (!k) return;
    const v = el.value;
    if (k === 'q' || k === 'search') {
      ui[k] = v;
      if (k === 'q' && v.trim()) follow();
    } else if (k === 'a' || k === 'b') ui[k] = v;
    else if (k === 'name') change(`${cls().name} renamed`, () => (cls().name = v), 'name:' + cls().id);
    else if (k === 'tier') change(`${cls().name}: tier changed`, () => (cls().tier = v));
    else if (k === 'status') change(`${cls().name}: status changed`, () => (cls().status = v));
    else if (k === 'weapon') change(`${cls().name}: attack gear changed`, () => (cls().gear = [v, ...cls().gear.filter((g) => find(doc.gear, g)?.role)]));
    else if (k === 'addtrait' && v) change(`${cls().name}: trait added`, () => cls().traits.push(v));
    else if (k === 'addgtrait' && v) change(`${gear().name}: trait added`, () => gear().traits.push(v));
    if (!(e as InputEvent).isComposing) render();
  });
  root.addEventListener('compositionend', () => render());
  root.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    // The editor's own keys, only while the demo has the focus.
    if (k === 'f1' || k === 'escape') {
      if (k === 'f1') openTab('home');
      else if (ui.menu) ui.menu = false;
      else if (ui.search) ui.search = '';
      else if (ui.edit) ui.edit = '';
      else if (ui.play) ui.play = false;
      else return;
      e.preventDefault();
      return render();
    }
    if (!(e.ctrlKey || e.metaKey)) return;
    if (k === 'f') {
      e.preventDefault();
      return root.querySelector<HTMLInputElement>('[data-in=search]')?.focus();
    }
    if ((e.target as HTMLElement).tagName === 'INPUT') return;
    if (k !== 'z' && k !== 'y') return;
    e.preventDefault();
    k === 'y' || e.shiftKey ? step(redo, undo) : step(undo, redo);
    render();
  });
  // Every picture is fetched once up front, so a click never waits for one.
  const files = [
    ...sample.classes.map((c) => `units/${c.sprite}`), ...sample.gear.map((g) => `gear/${g.sprite}`), ...sample.traits.map((t) => `traits/${t.icon}`),
    ...RAIL.map((x) => `ui/${x[2]}.png`), 'ui/search.png', 'ui/tn_plains.png', 'ui/discord.svg',
  ];
  pictures = [...new Set(files)].map((f) => Object.assign(new Image(), { src: `/kit/sprites/${f}` }));
  root.tabIndex = -1; // a click on a row keeps the keys working
  render();
}
