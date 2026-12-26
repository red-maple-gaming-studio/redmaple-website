// The kit's battle rules for the web demo, same order as DamageRules.cs:
// attack × advantage × attacker's traits × target's traits × armor, minus guard, rounded down once.
export type Stats = Record<'hp' | 'str' | 'mag' | 'skl' | 'def' | 'mdf' | 'mov', number>;
export interface UnitClass {
  id: string; name: string; sprite: string; size: string; tier: string; from_: string[];
  stats: Stats; growth: Record<string, number[]>; gear: string[]; traits: string[]; status: string; description: string;
}
export interface Trait {
  id: string; name: string; icon: string; group: string; rarity: string; usedOn: string[]; trigger: string; chance: number;
  condition?: { round?: number; attack?: string; damageType?: string; vsClassGear?: string; usingClassGear?: string; hpBelowPercent?: number };
  target: string; action: string; stat?: string; value: number; valueType: string; of?: string; effectText: string;
}
export interface Gear {
  id: string; name: string; role?: string; sprite: string; traits: string[]; damageType?: string; mapRange?: number; moveRange?: number; weaponType?: string; description?: string;
  advantageVs?: { targetKind: string; targetId: string; bonusPercent: number }[];
  damageTaken?: { kind: string; taken: number; when: string }[];
}
export interface Data {
  classes: UnitClass[]; traits: Trait[]; gear: Gear[]; minDamage: number;
}

const EPS = 1e-4;
const byId = <T extends { id: string }>(list: T[], id: string) => list.find((x) => x.id === id);
export const gearOf = (d: Data, c: UnitClass) => c.gear.map((g) => byId(d.gear, g)).filter((g): g is Gear => !!g);
export const attackGear = (d: Data, c: UnitClass) => gearOf(d, c).find((g) => !g.role);
export const traitsOf = (d: Data, c: UnitClass) =>
  [...c.traits, ...gearOf(d, c).flatMap((g) => g.traits)].map((t) => byId(d.traits, t)).filter((t): t is Trait => !!t);

/** Battle stats at level 1: Core stats plus every trait that always changes them. */
export function battleStats(d: Data, c: UnitClass) {
  const s = c.stats;
  const add = (id: string) =>
    traitsOf(d, c)
      .filter((t) => t.action === 'statMod' && t.trigger === 'always' && t.stat === id && !t.condition)
      .reduce((n, t) => n + t.value, 0);
  const pct = (n: number) => Math.max(0, Math.min(100, Math.floor(n + EPS)));
  return {
    ATK: s.str + add('bs_atk'),
    MAT: s.mag + add('bs_mat'),
    HIT: pct(70 + s.skl * 2 + add('bs_hit')),
    AVO: pct(s.skl + add('bs_avo')),
    CRT: pct(s.skl * 0.5 + add('bs_crt')),
    GRD: s.def * 0.5 + add('bs_grd'),
    MGD: s.mdf * 0.5 + add('bs_mgd'),
  };
}
export function maxHp(d: Data, c: UnitClass) {
  const p = traitsOf(d, c).filter((t) => t.stat === 'st_hp' && t.trigger === 'always').reduce((n, t) => n + t.value, 0);
  return Math.floor(c.stats.hp * (1 + p / 100) + EPS);
}

export interface Hit {
  heal: boolean; damage: number; attack: number; advantage: number; attackerTraits: number; targetTraits: number; armor: number; guard: number; raw: number; hit: number; crit: number; fired: string[];
}
export function hit(d: Data, a: UnitClass, b: UnitClass, round: number): Hit | null {
  const w = attackGear(d, a);
  if (!w) return null;
  const A = battleStats(d, a), B = battleStats(d, b);
  const base = { hit: Math.max(0, A.HIT - B.AVO), crit: A.CRT };
  if (w.damageType === 'heal')
    return { heal: true, damage: Math.floor(A.MAT), attack: A.MAT, advantage: 1, attackerTraits: 1, targetTraits: 1, armor: 1, guard: 0, raw: A.MAT, ...base, fired: [] };
  const magic = w.damageType === 'magic';
  const kind = magic ? 'magic' : 'physical';
  const ranged = (w.mapRange ?? 1) > 1;
  const theirs = attackGear(d, b);
  const ok = (t: Trait, own?: Gear, other?: Gear) => {
    const c = t.condition ?? {};
    return (
      (c.round === undefined || c.round === round) &&
      (c.attack === undefined || c.attack === (ranged ? 'ranged' : 'melee')) &&
      (c.damageType === undefined || c.damageType === kind) &&
      (c.vsClassGear === undefined || c.vsClassGear === other?.id) &&
      (c.usingClassGear === undefined || c.usingClassGear === own?.id) &&
      c.hpBelowPercent === undefined
    );
  };
  const mine = traitsOf(d, a).filter((t) => t.action === 'damageMod' && t.of === 'damageDealt' && ok(t, w, theirs));
  const their = traitsOf(d, b).filter((t) => t.action === 'damageMod' && t.of === 'damageTaken' && ok(t, theirs, w));
  const attackerTraits = Math.max(0, 1 + mine.reduce((n, t) => n + t.value, 0) / 100);
  const targetTraits = their.reduce((n, t) => n * Math.max(0, 1 + t.value / 100), 1);
  const advantage = Math.max(
    0,
    1 + (w.advantageVs ?? []).filter((v) => (v.targetKind === 'armor' ? b.gear.includes(v.targetId) : v.targetId === theirs?.id)).reduce((n, v) => n + v.bonusPercent, 0) / 100,
  );
  const armor = gearOf(d, b)
    .flatMap((g) => g.damageTaken ?? [])
    .filter((t) => t.kind === kind && (t.when === 'any' || t.when === (ranged ? 'ranged' : 'melee')))
    .reduce((n, t) => n * t.taken, 1);
  const attack = magic ? A.MAT : A.ATK;
  const guard = magic ? B.MGD : B.GRD;
  const raw = attack * advantage * attackerTraits * targetTraits * armor - guard;
  return {
    heal: false, damage: Math.max(d.minDamage, Math.floor(raw + EPS)), attack, advantage, attackerTraits, targetTraits, armor, guard, raw, ...base,
    fired: [...mine.map((t) => `${t.name} ${t.value > 0 ? '+' : ''}${t.value}%`), ...their.map((t) => `${b.name}: ${t.name} ${t.value}%`)],
  };
}
/** Hits needed to defeat b, one hit per round, every hit landing with no crit. */
export function hitsToDefeat(d: Data, a: UnitClass, b: UnitClass) {
  let hp = maxHp(d, b), n = 0;
  while (hp > 0 && n < 99) {
    const h = hit(d, a, b, ++n);
    if (!h || h.heal) return 0;
    hp -= h.damage;
  }
  return n;
}
