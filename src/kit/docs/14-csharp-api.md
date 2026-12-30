# C# API

Use the kit’s data and rules from your own game code: load a game set, work out stats, hits and heals, run traits and promotions, and play a scenario.

## Before you start

### Namespaces

All runtime code is in the assembly RedMapleGS.TurnBased2DRPGKit. It has no editor references, so it is safe in builds. The Lite Kit and the Core Kit have the same API.

| Namespace | What is in it |
| --- | --- |
| RedMapleGS.TurnBased2DRPGKit | GameDatabase, CreationDatabase, the data classes (ClassData, TraitData, WeaponData, EquipmentData …), enums, ValidationIssue |
| …⁠TurnBased2DRPGKit.Rules | StatRules, DamageRules, HealRules, TraitRules, PromotionRules, PriceRules, TurnRules, AttackContext, DamageBreakdown |
| …⁠TurnBased2DRPGKit.Scenarios | ScenarioData, UnitSetup, ZoneData, GoalSet, MapData, ConversationSet |
| …⁠TurnBased2DRPGKit.Battles | ScenarioBattle, BattleEvent |
| …⁠TurnBased2DRPGKit.Json | DataWriter and the other file writers |

~~~
using RedMapleGS.TurnBased2DRPGKit;
using RedMapleGS.TurnBased2DRPGKit.Rules;
using RedMapleGS.TurnBased2DRPGKit.Scenarios;
~~~

### Where to read more

Every public type and member has XML comments, so your code editor shows them as tooltips. The package also has Documentation/RuntimeAPI.md, a longer reference, and Samples/Scripts/ConsoleFight.cs, a whole battle loop in one file.

[SCREENSHOT w5-067-dark: Code editor tooltip on DamageRules.Damage]

## Load the data

### GameDatabase

GameDatabase.Load reads one game set from StreamingAssets and hands you the database when it is ready. It works on every platform, WebGL and Android included. Make one database at start-up and keep it.

~~~
GameDatabase.Load("gs_sample_kingdom", db =>
{
    foreach (var issue in db.LoadIssues) Debug.LogWarning(issue);
    if (db.HasLoadErrors) return;   // a record with an error was skipped
    ClassData rider = db.GetClass("class_rider");
    WeaponData lance = db.GetTraitWeaponOf(rider.id);
});
~~~

| Call | What it does |
| --- | --- |
| GameDatabase.Load(gameSetId, onComplete) | Loads one game set. GameDatabase.SampleGameSetId is the sample, gs_sample_kingdom. |
| GameDatabase.ListGames() | Lists the game sets, sorted by name. On WebGL and Android use ListGamesAsync. |
| GameDatabase.LoadInfo(gameSetId, onComplete) | Reads one game set’s name, kind, icon and description. |
| CreationDatabase.LoadFromJson(json) | Builds the database from text you loaded yourself, for Addressables, mods or tests. |

### Lookups

The database has a list and lookups for every kind of record. Each Get call throws for an unknown ID; each TryGet call returns false instead.

| List | Lookups |
| --- | --- |
| Classes | GetClass, TryGetClass, GetParents, GetPromotions |
| Traits | GetTrait, TryGetTrait, GetTraitsUsableOn |
| TraitWeapons (class gear) | GetTraitWeapon, GetTraitWeaponOf, GetClassGear |
| Equipment | GetEquipment, GetGearFor |
| Units | TryGetUnit, GetUnitValues, GetUnitPortrait |
| Scenarios | GetScenario, TryGetScenario |
| Resources, Tiers, Terrain, Consumables | TryGetResource, TryGetTier, TryGetTerrain, TryGetConsumable |

GetUnitValues gives what a unit has in battle: its class gear, items, traits, stats, MOV and move type, with max HP traits such as Tough already counted. Combat holds the numbers from Rules › Battle and Rules › Damage.

### Checks and IDs

db.Validate() returns the same problems as the editor’s checks, each with its severity, file, record ID, field and message. IdPattern makes and checks IDs in the kit’s format.

~~~
foreach (ValidationIssue issue in db.Validate())
    if (issue.Severity == Severity.Error) Debug.LogError(issue);

string id = IdPattern.FromName(RecordKind.Trait, "Iron Skin");   // trait_iron_skin
~~~

### Pictures

SpriteLoader loads a game set’s pictures from the paths in the data, such as a class’s sprite or a trait’s icon. The async calls work on every platform.

~~~
var sprites = SpriteLoader.ForGameSet("gs_sample_kingdom");
sprites.LoadSpriteAsync(db.GetClass("class_rider").sprite, s => spriteRenderer.sprite = s, new Vector2(0.5f, 0f));
~~~

## Stats and growth

### StatRules

StatRules works out a unit’s stats from its class. A StatBlock holds the values by stat ID.

| Call | What it does |
| --- | --- |
| StatRules.AverageAtLevel(cls, level) | Expected stats at a level: base stats plus the average gain for each level. |
| StatRules.RangeAtLevel(cls, level) | The lowest and highest stats a unit can have at that level. |
| StatRules.RollLevelUp(cls, rng) | One level-up roll, weighted by the class’s growth odds. |
| StatRules.WithGear(stats, items) | Adds the stats of the items a unit wears. |

~~~
StatBlock stats = StatRules.AverageAtLevel(rider, 5);
StatBlock gain = StatRules.RollLevelUp(rider, new System.Random());
int str = stats["st_str"];
~~~

### Battle stats

Hit, Avoid, Crit and the other Battle stats come from the formulas in stats.json. StatRules.Battle gives one for a unit, with its gear.

~~~
double hit = StatRules.Battle(db.Stats, stats, "bs_hit");   // sample Rider Lv 1: 82
~~~

### GrowthOddsRules

GrowthOddsRules gives the percent of each growth value for the Low, Medium and High presets or a custom list, the average gain, and one weighted roll. If you changed the presets on Rules › Battle, pass db.Combat.growthOddsPresets as the last argument here and to StatRules.

## Attacks and healing

### AttackContext

An AttackContext describes one attack: both classes, both units’ stats, the attacker’s class gear and which exchange between the two units it is. Set database so the traits of classes, class gear and equipment are found.

~~~
var ctx = new AttackContext
{
    attacker = rider, defender = bowman,
    attackerStats = StatRules.AverageAtLevel(rider, 1),
    defenderStats = StatRules.AverageAtLevel(bowman, 1),
    traitWeapon = db.GetTraitWeaponOf(rider.id),
    round = 1,
    database = db
};
~~~

### DamageRules

Roll the hit, then the crit, then work out the damage. A miss deals nothing.

~~~
var rng = new System.Random();
if (DamageRules.RollHit(ctx, db.Combat, rng))
{
    ctx.critical = DamageRules.RollCrit(ctx, db.Combat, rng);
    int dmg = DamageRules.Damage(ctx, db.Combat);
}
~~~

| Call | What it does |
| --- | --- |
| DamageRules.HitChance, CritChance | The chances from 0 to 100, with gear and traits. Sample Rider against Bowman: 76% to hit, 3% to crit. |
| DamageRules.DoubleChance, RollDouble | The chance to attack a second time in the round, and one roll. |
| DamageRules.AdvantageMultiplier | The class gear’s advantage against the target. |
| DamageRules.ClassGearTaken | What the target’s armor and shield let through. |
| DamageRules.HitsToKill | How many hits a target with that HP takes. |

### DamageBreakdown

DamageRules.Explain gives the same damage with every step, for previews and battle logs: the attack stat, the trait factors, armor, the crit and the final damage. Fired lists each trait that fired.

~~~
DamageBreakdown hit = DamageRules.Explain(ctx, db.Combat);
target.Hp = Math.Max(0, target.Hp - hit.Dealt);   // target: your own unit
foreach (var f in hit.Fired) Debug.Log(f);
~~~

### HealRules

Class gear with a Heal kind heals with HealRules.Amount. A heal always lands and gets no counterattack. Cap it at the target’s max HP yourself.

~~~
if (classGear.Heals && target.Hp < target.MaxHp)
    target.Hp = Math.Min(target.MaxHp, target.Hp + HealRules.Amount(healerStats, classGear, db.Stats));
~~~

### Turn order

TurnRules.Order puts units fastest first, with ties in list order. RoundCounter counts the exchanges between two units in one battle, which is the round an AttackContext needs.

~~~
var exchanges = new RoundCounter();
foreach (var unit in TurnRules.Order(fighters, f => f.Stats[db.Combat.turnOrderStat]))
{
    ctx.round = exchanges.Begin(unit, target);
}
~~~

## Traits

### TraitRules

A unit’s traits come from the unit, its class, its class gear, its equipment and the terrain it stands on. DamageRules runs the traits that belong to a hit by itself. Use TraitRules for the rest.

| Call | What it does |
| --- | --- |
| TraitRules.Gather(db, unitTraits, cls, classGear, equipment) | A unit’s traits, with where each comes from, in firing order. |
| TraitRules.CanFire(trait, moment, state, battle, random) | Whether a trait fires at a moment such as battleStart or levelUp. |
| TraitRules.ApplyStatMods(value, traits, stat, state) | A stat with the always-on stat traits. |
| TraitRules.MaxHp(hp, traits) | Max HP with the HP traits. With Tough, 31 becomes 34. |

### Custom actions

A trait with the action custom runs code you register under its customId. Inside a hit, DamagePercent adds to that side’s damage. Register at start-up, on the main thread; Register replaces an action with the same ID.

~~~
public sealed class GiantSlayer : ICustomTraitAction
{
    public string Id => "custom_giant_slayer";   // customId in traits.json
    public float DamagePercent(in CustomTraitContext c) =>
        c.OnAttacker && c.Attack.defender.tier == TierData.BossId ? c.Trait.value : 0f;
}

[RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)]
static void Register() => CustomTraitActions.Default.Register(new GiantSlayer());
~~~

## Promotions and prices

### PromotionRules

PromotionRules reads the promotion tree and what each promotion costs. The player’s resources are a dictionary of amounts by resource ID.

| Call | What it does |
| --- | --- |
| PromotionRules.IsReady(cls, level), Options(cls, db) | Whether a unit can promote now, and the classes it can become. |
| PromotionRules.MinLevel, Cost, Missing | The level and resources a promotion needs, and what the player still lacks. |
| PromotionRules.CanPromote(from, to, level, inventory) | Every check at once. |
| PromotionRules.Spend(from, to, inventory) | Takes the cost, or throws and takes nothing. |
| PromotionRules.ApplyBonus(stats, to) | The stats after the new class’s promotion bonus. |

~~~
foreach (ClassData next in PromotionRules.Options(rider, db))
    if (PromotionRules.CanPromote(rider, next, level, inventory))
        ShowPromotionButton(next);   // your own UI
~~~

### PriceRules

PriceRules works out what selling gives back: each resource of the price times its Sell %, rounded down.

~~~
ResourceAmount[] back = PriceRules.SellsFor(db, rider.unitBuyFor);   // sample Rider: 300 Gold + 2 Horse sells for 150 Gold + 1 Horse
~~~

## Scenarios and battles

### ScenarioData

A scenario has its units, zones, goals, talk and its own map. UnitsOf, ZoneOf and UnitsAppearingOn help you set it up and bring in reinforcements.

~~~
ScenarioData scenario = db.GetScenario("scn_bridge_ambush");
var players = scenario.UnitsOf(Side.Player);
var arrivals = scenario.UnitsAppearingOn(2);   // enemies that join on turn 2
~~~

### Maps and terrain

A scenario’s map gives the terrain of each tile, its move cost for a move type, and whether a unit can enter it. The kit has no line of sight rule, so a ranged attack over a wall or water is an ordinary hit.

~~~
TerrainData tile = scenario.map.TerrainAt(x, y);
string moveType = db.GetMoveTypeId(unitClass);
if (tile.For(moveType).enter != TerrainEnter.Blocked) movePoints -= tile.CostFor(moveType);
~~~

### ScenarioBattle

The ScenarioBattle component plays a whole scenario on screen, the same battle as Playtest. Set its gameSetId and scenarioId. Happened tells you what the player sees, so you can play sounds or count kills; Finished tells you when the player leaves the end screen.

~~~
battle.Happened += e =>
{
    if (!e.Shown) return;   // skipped by the player, or Speed is Instant
    if (e.Kind == BattleEventKind.Hit) audioSource.PlayOneShot(e.Critical ? critSound : hitSound);
};
battle.Finished += won => SceneManager.LoadScene(won ? "NextChapter" : "Title");
~~~

Listen in Awake, before the battle loads, or you miss the Started event. The other events are PlayerPhase, EnemyPhase, Reinforcements, Hit, Miss, Heal, Defeated, Victory and Defeat. The goals are checked inside ScenarioBattle; there is no goal check to call from your own code yet.

### Your own battle loop

Samples/Scripts/ConsoleFight.cs fights a scenario in the Console, with no map and no UI. Copy it as the start of your own loop. Counterattacks and second attacks are up to your loop.

## Write data

### DataWriter

DataWriter writes the data files in the kit’s layout and keeps keys it doesn’t know. The editor uses it; a game rarely needs it. EquipmentWriter, ConsumableWriter, TerrainWriter, PortraitWriter and ResourceWriter write the other files.

~~~
string json = DataWriter.WriteClasses(db.Classes, db.GetUnknownFields(db.Paths.classes));
~~~
