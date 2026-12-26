// Interactive web demo of the Turn-Based RPG Kit Lite editor, with the Sample Kingdom data.
// Loaded by LiteDemo.astro on screens 1024 px and wider. Nothing is saved: a reload starts over.
import sample from '../../data/lite-sample.json';
import { attackGear, battleStats, gearOf, hit, hitsToDefeat, maxHp, type Data, type Stats, type UnitClass } from './rules';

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
  paint: ['Paint terrain', 'Paint forest, water and forts tile by tile. In Lite the map is open ground.'],
};
const RAIL = [
  ['sets', 'Game sets', 'game-sets'], ['home', 'Home', 'home'], ['classes', 'Classes', 'classes'], ['traits', 'Traits', 'traits'], ['gear', 'Class gear', 'trait-weapons'],
  ['equipment', 'Equipment', 'equipment'], ['consumables', 'Consumables', 'consumables'], ['terrain', 'Terrain', 'terrain'], ['portraits', 'Portraits', 'portraits'],
  ['scenarios', 'Scenarios', 'scenarios'], ['rules', 'Rules', 'rules'], ['settings', 'Settings', 'settings'],
];
const TIERS: [string, string][] = [['tier1', 'Tier 1'], ['tier2', 'Tier 2'], ['tier3', 'Tier 3'], ['boss', 'Boss']];
const CORE_STATS: (keyof Stats)[] = ['hp', 'str', 'mag', 'skl', 'def', 'mdf', 'mov'];
const esc = (s: unknown) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const pct = (n: number) => `× ${n.toFixed(2)}`;
const signed = (n: number) => (n > 0 ? '+' : '') + n;

export function mount(root: HTMLElement) {
  let doc = fresh();
  let undo: string[] = [], redo: string[] = [], edits: string[] = [];
  let lastKey = '';
  const ui = {
    tab: 'home', q: '', list: 'classes' as 'classes' | 'units', tier: 'all', rarity: 'all', open: new Set<string>(['class_rider']),
    cls: 'class_rider', trait: 'trait_charge', gear: 'cg_cavalry', edit: '' as '' | 'general' | 'combat' | 'portrait' | 'animations', price: false,
    scn: 'map', unit: '', msg: '', rule: 'damage', a: 'class_rider', b: 'class_bowman', round: 1, light: false, search: '', play: false, toast: '',
  };
  const find = <T extends { id: string }>(list: T[], id: string) => list.find((x) => x.id === id);
  const cls = () => find(doc.classes, ui.cls) ?? doc.classes[0];
  const trait = () => find(doc.traits, ui.trait) ?? doc.traits[0];
  const gear = () => find(doc.gear, ui.gear) ?? doc.gear[0];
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
  const spr = (kind: string, file: string, size: number, alt = '') => `<img class="px" src="/kit/sprites/${kind}/${file}" width="${size}" height="${size}" alt="${alt}">`;
  const ico = (name: string) => `<i class="ico" style="--i:url(/kit/sprites/ui/${name}.png)"></i>`;
  const btn = (act: string, label: string, o: { v?: string; c?: string; off?: boolean; on?: boolean; aria?: string } = {}) =>
    `<button type="button" class="${o.c ?? 'b'}${o.on ? ' on' : ''}" data-act="${act}" data-v="${esc(o.v ?? '')}" data-k="${esc(act + ':' + (o.v ?? ''))}"${o.off ? ' disabled' : ''}${o.on !== undefined ? ` aria-pressed="${o.on}"` : ''}${o.aria ? ` aria-label="${esc(o.aria)}"` : ''}>${label}</button>`;
  const coreBtn = (act: string, label: string, on: boolean, v = '') => btn(act, `${label}<em>Core</em>`, { c: 'lpill core', on, v });
  const coreMsg = (key: string) =>
    `<div class="coremsg" role="status">${ico(({ portrait: 'portraits', animations: 'classes', price: 'rules', resources: 'rules', conversations: 'portraits', paint: 'terrain' } as Record<string, string>)[key] ?? key)}
      <b class="ctag">Core</b><h3>Only in the Core version</h3><p><strong>${CORE[key][0]}.</strong> ${CORE[key][1]}</p>
      <a class="b gold" href="#" data-k="core">See Core</a></div>`;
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
    const core = '<span class="cc">Coming in Core</span>';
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
    return `<div class="page hm"><div class="bar"><span class="sp"></span>${btn('', 'Import JSON', { off: true })}</div>${panel('Workflow · what to make first',
      `<div class="flow"><div><small>Step 1</small>${w('resources', 'rules', 'Resources', '4 resources')}${w('traits', 'traits', 'Traits', `${doc.traits.length} traits`)}</div>
      <div><small>Step 2</small>${w('gear', 'trait-weapons', 'Class gear', `${doc.gear.length} class gear`)}${w('equipment', 'equipment', 'Equipment', '0 items')}${w('consumables', 'consumables', 'Consumables', '0 items')}</div>
      <div><small>Step 3</small>${w('classes', 'classes', 'Classes', `${doc.classes.length} classes`)}</div>
      <div><small>Step 4</small>${w('portraits', 'portraits', 'Portraits', '0 portraits')}${w('rules', 'rules', 'Formula', 'Damage')}${w('terrain', 'terrain', 'Terrain', '1 type')}</div>
      <div><small>Step 5</small>${w('scenarios', 'scenarios', 'Scenarios', '1 scenario')}</div></div>`, '<span class="hint">Click a step to open that editor</span>')}
      <div class="cols"><div class="stack">${panel('Sample Kingdom · sample game set · demo data', `<p class="note">Game set ID: gs_sample_kingdom · Data folder: GameSets/gs_sample_kingdom/</p><p class="bar"><span class="st tested">✓ All data files found</span><span class="st tested">No warnings</span></p>`)}
      ${panel('Editor tabs', `<div class="cards five">${cards
        .map(([t, n, s, d, f]) => btn('tab', `<b>${n}</b>${CORE[t] ? core : '<span class="st tested ok">OK</span>'}<strong>${s}</strong><span>${d}</span><u>${f}</u>`, { v: t, c: `card${CORE[t] ? ' dim' : ''}` }))
        .join('')}</div>`, '<span class="hint">Click a card to open that tab</span>')}
      ${panel('Quick actions', `<div class="bar">${quick.map(([a, l]) => btn(a, l, { v: 'q' + l, off: !a })).join('')}</div>`)}</div>
      <div class="stack">${panel('Recent edits', edits.length ? `<ul class="edits">${edits.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>` : '<p class="none"><b>No edits yet</b><br>What you add or change in this window shows here, newest first.</p>')}
      ${panel('Data files', `<ul class="files">${files.map((f) => `<li><u>${f}.json</u><span>✓ Loaded</span></li>`).join('')}</ul>`)}</div></div></div>`;
  };

  const classRow = (c: UnitClass, depth: number): string => {
    const kids = doc.classes.filter((k) => k.from_[0] === c.id);
    const isOpen = ui.open.has(c.id);
    const g = attackGear(doc, c);
    const row = `<div class="row cl${c.id === ui.cls ? ' on' : ''}">
      <span style="padding-left:${depth * 14}px">${kids.length ? btn('open', isOpen ? '−' : '+', { v: c.id, c: 'tw', aria: `${isOpen ? 'Hide' : 'Show'} promotions of ${c.name}` }) : '<i class="tw"></i>'}</span>
      ${btn('cls', `${spr('units', c.sprite, 28)}<b>${esc(c.name)}</b>`, { v: c.id, c: 'cell', aria: `Select ${c.name}` })}
      <span class="x">${esc(c.size)}</span><span class="x">${esc(c.from_.map((p) => find(doc.classes, p)?.name ?? p).join(', ') || '–')}</span><span>${tierName(c.tier).replace('Tier ', 'T')}</span><span>${c.stats.hp}</span><span>${c.stats.str}</span><span>${c.stats.mag}</span><span>${c.stats.skl}</span><span>${c.stats.def}</span>
      <span class="g">${g ? spr('gear', g.sprite, 18) + esc(g.name) : '–'}</span>${status(c.status)}</div>`;
    return row + (isOpen ? kids.map((k) => classRow(k, depth + 1)).join('') : '');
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
      ? doc.classes.filter((k) => (ui.tier === 'all' || k.tier === ui.tier) && (match(k.name) || gearOf(doc, k).some((g) => match(g.name)))).map((k) => classRow(k, 0)).join('')
      : doc.classes.filter((k) => !k.from_.length || !doc.classes.some((p) => p.id === k.from_[0])).map((k) => classRow(k, 0)).join('');
    const to = doc.classes.filter((k) => k.from_.includes(c.id));
    const bar = `<div class="bar">${btn('list', `Classes · ${doc.classes.length}`, { v: 'classes', c: 'lpill', on: ui.list === 'classes' })}${btn('list', `Units · ${doc.units.length}`, { v: 'units', c: 'lpill', on: ui.list === 'units' })}${search(ui.list === 'classes' ? 'Class name or class gear…' : 'Unit or class name…')}<span class="sp"></span>${undoBar()}${ui.list === 'classes' ? btn('newclass', '+ New class') : ''}${btn('', 'Import JSON', { off: true })}</div>`;
    if (ui.list === 'units')
      return `<div class="page">${bar}${panel(`Units · ${doc.units.length}`, `<div class="row head un"><span>Unit</span><span>Class</span><span>Level</span><span>Team</span></div>${doc.units
        .filter((u) => match(u.name) || match(find(doc.classes, u.classId)?.name ?? ''))
        .map((u) => {
          const k = find(doc.classes, u.classId);
          return `<div class="row un"><span class="cell">${spr('units', k?.sprite ?? 'fighter.png', 28)}<b>${esc(u.name)}</b></span><span>${esc(k?.name ?? 'Missing class')}</span><span>${stepper('lv:' + u.id, u.level, `${u.name} level`)}</span><span class="tm ${u.team === 'team_allies' ? 'ally' : 'foe'}">${u.team === 'team_allies' ? 'Allies' : 'Enemies'}</span></div>`;
        }).join('')}`, '<span class="hint">Named characters made from a class</span>', 'grow')}</div>`;
    return `<div class="page">${bar}<div class="cols">${panel(`Classes · ${doc.classes.length}`,
      `<div class="bar in"><span class="hint">Tier</span>${btn('tier', 'All', { v: 'all', c: 'lpill', on: ui.tier === 'all' })}${TIERS.map(([v, l]) => btn('tier', l, { v, c: 'lpill', on: ui.tier === v })).join('')}</div>
      <div class="row head cl"><span></span><span>Class</span><span class="x">Sprite size</span><span class="x">Promotes from</span><span>Tier</span><span>HP · Lv 1</span><span>STR</span><span>MAG</span><span>SKL</span><span>DEF</span><span>Class gear</span><span>Status</span></div>
      <div class="rows">${rows || '<p class="note">No class matches.</p>'}</div><p class="note">A unit is made from a class: see the Units tab. Promotions are listed under their parent class: + shows them, − hides them.</p>`, '<span class="hint">Click to select · + shows promotions</span>')}
      ${panel('Selected class', `<div class="bar in">${btn('edit', 'Edit class', { v: 'general', c: 'b gold' })}${btn('dup', 'Duplicate')}${btn('testclass', '▶ Test class')}${btn('delclass', 'Delete', { off: doc.classes.length < 2 })}</div>
      <div class="whois"><span class="frame">${spr('units', c.sprite, 72)}</span><div><h4>${esc(c.name)}</h4><code>${esc(c.id)}</code><small>${tierName(c.tier)} · ${esc(c.size)} tiles</small>${status(c.status)}</div></div>
      <p class="note">${esc(c.description)}</p>${to.length ? `<p class="kv"><small>Promotes to</small> ${to.map((k) => btn('cls', esc(k.name), { v: k.id, c: 'lnk' })).join(', ')}</p>` : ''}
      <h5>Battle stats · Lv 1</h5>${summary(c)}<h5>Class gear</h5><p>${gearOf(doc, c).map((g) => `<span class="chip">${spr('gear', g.sprite, 16)}${esc(g.name)}</span>`).join('')}</p>`, '', 'side')}</div></div>`;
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
      ${panel('Preview', `<div class="whois col"><span class="frame">${spr('units', c.sprite, 112)}</span><h4>${esc(c.name)}</h4><small>${tierName(c.tier)}</small></div>${summary(c)}${btn('testclass', 'Test in Damage', { c: 'b wide' })}`, '', 'side')}</div></div>`;
  };

  const traits = () => {
    const t = trait();
    const rar = sample.rarities.rarities;
    const list = doc.traits.filter((x) => (ui.rarity === 'all' || x.rarity === ui.rarity) && (match(x.name) || match(x.effectText)));
    const on = [...doc.classes.filter((c) => c.traits.includes(t.id)).map((c) => c.name), ...doc.gear.filter((g) => g.traits.includes(t.id)).map((g) => g.name)];
    const cond = t.condition ? Object.entries(t.condition).map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => ' ' + m.toLowerCase())}: ${find(doc.gear, String(v))?.name ?? v}`).join(', ') : 'None';
    const can = t.action === 'statMod' || t.action === 'damageMod' || t.action === 'heal' || t.action === 'damage';
    return `<div class="page"><div class="bar">${search('Trait name or effect…')}<span class="sp"></span>${undoBar()}</div><div class="cols">
      ${panel(`Traits · ${doc.traits.length}`, `<div class="bar in">${btn('rarity', 'All', { v: 'all', c: 'lpill', on: ui.rarity === 'all' })}${rar.map((r) => btn('rarity', r.name, { v: r.id, c: 'lpill', on: ui.rarity === r.id })).join('')}</div><div class="rows">${list
        .map((x) => `<div class="row tr${x.id === t.id ? ' on' : ''}">${btn('trait', `${spr('traits', x.icon, 22)}<b>${esc(x.name)}</b>`, { v: x.id, c: 'cell', aria: `Select ${x.name}` })}<span>${esc(x.effectText)}</span><span class="r ${x.rarity}">${x.rarity}</span></div>`).join('') || '<p class="note">No trait matches.</p>'}</div>`)}
      ${panel(esc(t.name), `<div class="whois"><span class="frame sm">${spr('traits', t.icon, 40)}</span><div><code>${t.id}</code><small class="r ${t.rarity}">${t.rarity}</small></div></div>
        <dl><dt>Trigger</dt><dd>${esc(t.trigger.replace(/[A-Z]/g, (m) => ' ' + m.toLowerCase()))}</dd><dt>Target</dt><dd>${esc(t.target)}</dd><dt>Condition</dt><dd>${esc(cond)}</dd><dt>Value</dt><dd>${can ? stepper('tv', t.value, 'Value') + (t.valueType === 'percent' ? '%' : '') : t.value}</dd><dt>Chance</dt><dd>${t.chance}%</dd></dl>
        <h5>Used by</h5><p class="note">${on.length ? on.map(esc).join(', ') : 'Nothing yet. Add it to a class or a class gear.'}</p><p class="note">Change the value, then see the hit move in Rules › Damage.</p>`, '', 'side')}</div></div>`;
  };
  const gears = () => {
    const g = gear();
    const nameOf = (id: string) => find(doc.gear, id)?.name ?? id;
    return `<div class="page"><div class="bar">${search('Class gear name…')}<span class="sp"></span>${undoBar()}</div><div class="cols">
      ${panel(`Class gear · ${doc.gear.length}`, `<div class="row head ge"><span>Name</span><span>Type</span><span>Damage</span><span>Range</span><span>Traits</span></div><div class="rows">${doc.gear.filter((x) => match(x.name))
        .map((x) => `<div class="row ge${x.id === g.id ? ' on' : ''}">${btn('gear', `${spr('gear', x.sprite, 22)}<b>${esc(x.name)}</b>`, { v: x.id, c: 'cell', aria: `Select ${x.name}` })}<span>${x.role ?? 'attack'}</span><span>${x.damageType ?? '–'}</span><span>${x.role ? '–' : x.mapRange}</span><span>${x.traits.length || '–'}</span></div>`).join('')}</div>`)}
      ${panel(esc(g.name), `<div class="whois"><span class="frame sm">${spr('gear', g.sprite, 40)}</span><div><code>${g.id}</code><small>${g.role ?? 'attack'}</small></div></div><p class="note">${esc(g.description ?? '')}</p>
        ${g.advantageVs?.length ? `<h5>Advantage vs</h5>${g.advantageVs.map((a, i) => `<p class="kv"><span>${esc(nameOf(a.targetId))}</span>${stepper('adv:' + i, a.bonusPercent, `Advantage vs ${nameOf(a.targetId)}`)}%</p>`).join('')}` : ''}
        ${g.damageTaken?.length ? `<h5>Damage taken</h5>${g.damageTaken.map((d) => `<p class="kv"><span>${d.kind}${d.when === 'any' ? '' : ' · ' + d.when}</span><b>${Math.round(d.taken * 100)}%</b></p>`).join('')}` : ''}
        <h5>Traits</h5><div class="bar in">${g.traits.map((t) => btn('gtrait', `${esc(find(doc.traits, t)?.name ?? t)} ×`, { v: t, c: 'lpill on', aria: `Remove ${find(doc.traits, t)?.name}` })).join('')}${select('addgtrait', '', [['', '+ Add trait'], ...doc.traits.filter((t) => !g.traits.includes(t.id) && t.usedOn.some((u) => u === 'any' || u === 'classGear')).map((t) => [t.id, t.name] as [string, string])], 'Add trait')}</div>`, '', 'side')}</div></div>`;
  };

  const scenarios = () => {
    const tab = (v: string, l: string) => btn('scn', l, { v, c: 'lpill', on: ui.scn === v });
    const bar = `<div class="bar"><b class="ttl">${sample.scenario.name}</b>${coreBtn('scn', 'Conversations', ui.scn === 'conversations', 'conversations')}${tab('map', 'Map')}${tab('goals', 'Goals')}${tab('summary', 'Summary')}<span class="sp"></span>${undoBar()}${btn('play', '▶ Play test', { c: 'b gold' })}</div>`;
    const su = scnUnits.map((s) => ({ ...s, u: find(doc.units, s.unitId)! }));
    let body = '';
    if (ui.play) body = panel('Play test', `<div class="coremsg">${ico('scenarios')}<h3>Play test runs inside Unity</h3><p>In Lite you play this battle right in the editor, with every attack in an animated battle scene. This web demo stops here.</p>${btn('play', 'Back to the scenario', { v: 'off' })}</div>`, '', 'grow');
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
          : `${su.map((s) => btn('unit', `${spr('units', find(doc.classes, s.u.classId)?.sprite ?? 'fighter.png', 26)}<b>${esc(s.u.name)}</b><span class="tm ${s.side === 'player' ? 'ally' : 'foe'}">Lv ${s.u.level}</span>`, { v: s.unitId, c: 'cell full' })).join('')}`, '', 'side narrow')}</div>`;
    }
    return `<div class="page">${bar}${body}</div>`;
  };

  const rules = () => {
    const items: [string, string][] = [['damage', 'Damage'], ['battle', 'Battle stats'], ['tiers', 'Tiers'], ['rarity', 'Rarity'], ['teams', 'Teams'], ['move', 'Move types'], ['resources', 'Resources']];
    const table = (head: string[], rows: string[][]) => `<table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    let body = '';
    if (ui.rule === 'resources') body = panel('Resources', coreMsg('resources'));
    else if (ui.rule === 'tiers') body = panel('Tiers', table(['Tier', 'Promotes from', 'Classes'], sample.tiers.map((t) => [t.name, t.parent ? tierName(t.parent) : '–', String(doc.classes.filter((c) => c.tier === t.id).length)])));
    else if (ui.rule === 'rarity') body = panel('Rarity', table(['Name', 'Colour', 'Traits'], sample.rarities.rarities.map((r) => [r.name, r.colour, String(doc.traits.filter((t) => t.rarity === r.id).length)])));
    else if (ui.rule === 'teams') body = panel('Teams', table(['Team', 'Colour', 'Control'], sample.teams.map((t) => [t.name, t.colour, t.control === 'ai' ? 'Computer' : 'Player'])));
    else if (ui.rule === 'move') body = panel('Move types', table(['Name', 'Colour'], sample.moveTypes.moveTypes.map((t) => [t.name, t.colour])));
    else if (ui.rule === 'battle') body = panel('Battle stats', table(['Stat', 'Worked out from'], [['Attack', 'STR + gear and traits'], ['Magic attack', 'MAG + gear and traits'], ['Hit', '70 + 2 × SKL + gear and traits'], ['Avoid', 'SKL + gear and traits'], ['Crit', '½ × SKL + gear and traits'], ['Guard', '½ × DEF + gear and traits'], ['Magic Guard', '½ × MDF + gear and traits']]));
    else {
      const a = find(doc.classes, ui.a) ?? doc.classes[0], b = find(doc.classes, ui.b) ?? doc.classes[0];
      const h = hit(doc, a, b, ui.round);
      const hp = maxHp(doc, b);
      const opts = doc.classes.map((c) => [c.id, c.name] as [string, string]);
      const n = hitsToDefeat(doc, a, b);
      const left = h && !h.heal ? Math.max(0, hp - h.damage) : hp;
      body = panel('Damage · live preview', `<div class="fight"><div><span class="frame">${spr('units', a.sprite, 88)}</span>${select('a', a.id, opts, 'Attacker')}</div>
        <div class="vs">${btn('swap', '⇄', { c: 'b sq', aria: 'Swap attacker and target' })}<strong>${h ? h.damage : '–'}</strong><small>${h?.heal ? 'HP healed' : 'damage'}</small></div>
        <div><span class="frame flip">${spr('units', b.sprite, 88)}</span>${select('b', b.id, opts, 'Target')}<div class="hp"><i style="width:${(left / hp) * 100}%"></i></div><small>${left} / ${hp} HP after this hit</small></div></div>
        <div class="bar in"><span class="hint">Round</span>${[1, 2].map((r) => btn('round', r === 1 ? '1' : '2 and later', { v: String(r), c: 'lpill', on: ui.round === r })).join('')}<span class="sp"></span>${h && !h.heal ? `<span class="hint">Hit ${h.hit}% · Crit ${h.crit}% · ${n} hit${n === 1 ? '' : 's'} to defeat</span>` : ''}</div>
        ${h && !h.heal ? `<p class="calc">${h.attack} <small>attack</small> ${pct(h.advantage)} <small>advantage</small> ${pct(h.attackerTraits)} <small>traits</small> ${pct(h.targetTraits)} <small>target traits</small> ${pct(h.armor)} <small>armor</small> − ${h.guard} <small>guard</small> = ${h.raw.toFixed(2)}</p><p class="note">Traits that fire: ${h.fired.length ? h.fired.map(esc).join(' · ') : 'none'}</p>` : '<p class="note">This class only heals.</p>'}`);
    }
    return `<div class="page"><div class="cols rl"><nav class="pn list" aria-label="Rules">${items.map(([v, l]) => btn('rule', v === 'resources' ? `${l}<em>Core</em>` : l, { v, c: `li${v === 'resources' ? ' core' : ''}`, on: ui.rule === v })).join('')}</nav>${body}</div></div>`;
  };
  const sets = () =>
    `<div class="page">${panel('Game sets · 1', `<div class="cards">${btn('tab', `<b>Sample Kingdom</b><span>${doc.classes.length} classes · ${doc.traits.length} traits · 1 scenario</span>`, { v: 'home', c: 'card' })}</div><p class="note">A game set holds all the data of one game. This demo has the sample set.</p>`, '', 'grow')}</div>`;
  const settings = () =>
    `<div class="page">${panel('Appearance', `<p class="kv"><span>Theme</span><span class="bar in">${btn('theme', 'Dark', { v: 'dark', c: 'lpill', on: !ui.light })}${btn('theme', 'White', { v: 'white', c: 'lpill', on: ui.light })}</span></p><p class="note">The real editor also comes in six languages.</p>`)}
    ${panel('Demo', `<p class="note">This is a web copy of the Lite editor for trying things out. Nothing you change here is saved.</p>${btn('reset', 'Reset the demo')}`)}</div>`;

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
    root.innerHTML = `<header class="top"><b class="name">Turn-Based RPG Kit Lite</b><span class="crumb">Sample Kingdom${ui.tab === 'home' || ui.tab === 'sets' ? '' : ` <i>›</i> <b>${crumb}</b>`}</span><div class="find">${ico('search')}<input type="search" data-in="search" data-k="in:search" value="${esc(ui.search)}" placeholder="Search classes, traits, gear…" aria-label="Search the game set">${results()}</div></header>
      <nav class="rail" aria-label="Editor">${RAIL.map(([v, l, i]) => btn('tab', `${ico(i)}<span>${l}</span>${CORE[v] ? '<i class="dot"></i>' : ''}`, { v, c: `rb${CORE[v] ? ' dim' : ''}${['home', 'classes', 'settings'].includes(v) ? ' sep' : ''}${v === 'rules' ? ' last' : ''}`, on: ui.tab === v, aria: CORE[v] ? `${l}, Core only` : l })).join('')}</nav>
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
    ui.price = ui.play = false;
    if (v === 'units') [ui.tab, ui.list] = ['classes', 'units'];
    else if (v === 'resources') [ui.tab, ui.rule] = ['rules', 'resources'];
    else {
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
    tier: (v) => (ui.tier = v),
    rarity: (v) => (ui.rarity = v),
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
    if (!el) return;
    lastKey = '';
    actions[el.dataset.act!]?.(el.dataset.v!);
    render();
  });
  root.addEventListener('dblclick', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-act="cls"]');
    if (el) {
      ui.edit = 'general';
      render();
    }
  });
  root.addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement;
    const k = el.dataset.in;
    if (!k) return;
    const v = el.value;
    if (k === 'q' || k === 'search') ui[k] = v;
    else if (k === 'a' || k === 'b') ui[k] = v;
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
    if (!(e.ctrlKey || e.metaKey) || (e.target as HTMLElement).tagName === 'INPUT') return;
    const k = e.key.toLowerCase();
    if (k !== 'z' && k !== 'y') return;
    e.preventDefault();
    k === 'y' || e.shiftKey ? step(redo, undo) : step(undo, redo);
    render();
  });
  render();
}
