# Examples
<!-- chip: Draft -->

Ten short examples of what you make in the editor and the C# your game uses to read it. Each one shows the editor steps first, then the code.

<small>The C# names come from the draft API and may change before release</small>

> **Every example starts here**  
> Load one game set once when your game starts. The examples below use db from these lines.

```
using RedMapleGS.Creation;
using RedMapleGS.Creation.Rules;

var db = GameDatabase.Load("gs_sample_kingdom");   // once at start-up
```

### Step 1: Example 1 · Add a new class and put a unit on the map

Who and why: you want a Paladin in your game.

In the editor: Classes > + New class, name it Paladin (Generate ID gives class_paladin), pick a tier, set base stats and growth, add class gear (one Attack gear is required), then save.

[SCREENSHOT w5-076-dark: Classes, new class Paladin with stats and class gear filled in]

```
ClassData paladin = db.GetClass("class_paladin");
StatBlock stats = paladin.baseStats;   // Lv 1 stats
ClassGearData weapon = db.GetDefaultClassGear(paladin.id);   // ★ attack gear
Debug.Log($"{paladin.name}: HP {stats.hp}, STR {stats.str}");
```

The unit itself (position, current HP, owner) is your own code. The kit has no Unit type.

### Step 2: Example 2 · Level a unit up

Who and why: a unit earns XP in a fight and gains a level, and XP and growth should follow what you set.

In the editor: on Rules › Exp, set XP per level (100) and how units gain XP (deal damage 10, defeat an enemy 30, heal an ally 10, placeholders). On the class’s Combat tab, set each stat’s growth min–max and its odds (Low, Medium, High or Custom). The odds presets are tuned on Rules › Battle.

[SCREENSHOT w5-077-dark: Class editor Combat tab with growth min–max and odds]

```
XpSettings xpRules = db.GameSet.xp;
int earned = XpRules.XpFor(XpAction.Hit, level, enemyLevel, xpRules)
           + XpRules.XpFor(XpAction.Defeat, level, enemyLevel, xpRules);
// Lv 3 vs Lv 5: 12 + 36 = 48 XP
XpResult r = XpRules.AddXp(level, xp, earned, paladin, xpRules);
var rng = new System.Random();
for (int i = 0; i < r.levelUps; i++)
    stats = stats + StatRules.RollLevelUp(paladin, rng); // weighted roll
level = r.level; xp = r.xp;
// For a "Lv 5 preview" screen:
StatBlock expected = StatRules.AverageAtLevel(paladin, 5);
```

### Step 3: Example 3 · Promote a unit to the next tier

Who and why: a Lv 10 Rider can become a Cavalier, and you want a promotion menu.

In the editor: Classes > Cavalier, General tab: set Promotes from to Rider, then set the promotion requirements (minimum level and a resource cost, for example 2 Steel). Then set the Promotion bonus, for example HP +2, STR +1, MOV +1.

[SCREENSHOT w5-078-dark: Cavalier's General tab with Promotes from and promotion requirements]

```
ClassData rider = db.GetClass("class_rider");
if (PromotionRules.IsReady(rider, level))
    foreach (ClassData next in PromotionRules.Options(rider, db))
        ShowPromotionButton(next);   // your own UI
```

PromotionRules doesn’t check the resource cost, so pay it with CostRules.TryPay first (example 7). Then call XpRules.Promote(rider, next, stats, ref level, ref xp, db.GameSet.xp); it sets level and xp by the game set's On promotion setting (default back to Lv 1 keeping stats) and adds the new class's Promotion bonus once (no stat below 0).

### Step 4: Example 4 · Equip gear and show the unit’s totals

Who and why: a shop or camp screen where the player puts a sword and armor on a unit and sees the totals.

In the editor: Equipment > add items with a slot, stats (for example STR +3, HIT +5, CRT +3), traits and Used by (the classes that can wear them).

[SCREENSHOT w5-079-dark: Equipment editor Combat tab with stats, traits and Summary]

```
// Only items whose Used by allows the class:
var swords = db.GetGearFor("class_paladin", EquipSlot.Weapon);
var worn = new List<EquipmentData> { swords[0] };
// Gear adds to Core and Battle stats by stat ID:
StatBlock withGear = StatRules.WithGear(stats, worn);
// Same rows as the editor’s Summary:
var summary = db.GetClassSummary("class_paladin");
```

### Step 5: Example 5 · Make a trait work in battle (Charge in round 1)

Who and why: cavalry should hit harder in the first round.

In the editor: Traits > Charge fires when attacking, with the condition Round 1 only and +25% damage. Add it to the Rider class or to the Cavalry class gear.

[SCREENSHOT w5-080-dark: Traits, Charge with its round 1 condition and +25% effect]

```
var ctx = new AttackContext {
    attacker = rider, defender = db.GetClass("class_bowman"),
    attackerStats = riderStats, defenderStats = bowmanStats,
    classGear = db.GetDefaultClassGear("class_rider"),
    defenderArmor = db.GetClassGear("cg_light_armor"),
    round = 1, distance = 1,
    attackerTraits = new[] { db.GetTrait("trait_charge") }
};
// Charge shows up in the trait factor:
DamageBreakdown b = DamageRules.Explain(ctx, db.Combat);
```

Use TraitRules.IsActive when your own code needs to check a trait’s conditions, for example to light up an icon.

### Step 6: Example 6 · One attack: hit, crit and damage

Who and why: the core of every fight.

In the editor: on Damage, set minimum damage and crit damage (200%); Guard and Magic Guard come from Rules › Battle stats. Each class’s Hit and Crit are worked out from its Skill, and class gear has damage kinds and advantage.

[SCREENSHOT w5-081-dark: Rules › Damage with ARM weight, minimum damage and crit damage]

```
int dmg = 0;
if (DamageRules.RollHit(ctx, db.Combat, rng)) {
    dmg = DamageRules.Damage(ctx, db.Combat);
    if (DamageRules.RollCrit(ctx, db.Combat, rng))
        dmg = (int)(dmg * db.Combat.optional.crit.damage);   // 2.0 = 200%
}
// For an "x hits to kill" preview:
int hits = DamageRules.HitsToKill(ctx, defenderHp, db.Combat);
```

Turn order: TurnRules.Order(units, rules) walks the turn order rules top to bottom (default Highest SKL first, then Attacker first). Counter and doubling: BattleRules.CanCounter(distance, hitRange) is true only within the defender’s hit range, and BattleRules.RollDouble(attackerSkl, targetSkl, doubling, rng) rolls the SKL doubling chance.

### Step 7: Example 7 · Buy and sell a unit or an item with resources

Who and why: a recruit or shop screen that costs Gold, Horse, Steel or Crystal.

In the editor: Resources > add a resource with a sprite and name, and set Sell % in the list. On a class’s General tab, set Buy for (one unit), for example 300 Gold + 2 Horse. Equipment has Buy for too.

[SCREENSHOT w5-082-dark: Rider's General tab with Buy for 300 Gold + 2 Horse and Sells for]

```
IReadOnlyList<ResourceCost> price = rider.buyFor;   // 300 Gold, 2 Horse
if (CostRules.TryPay(wallet, price))
    AddToArmy(Unit.Create(rider, level: 1));   // your own code
else
    ShowMissing(CostRules.Missing(wallet, price));   // "needs 50 more Gold"

var refund = CostRules.SellFor(price, db);   // 150 Gold, 1 Horse at Sell % 50
CostRules.Give(wallet, refund, db);
```

The wallet (how much the player has) lives in your own save data and is passed in as an IWallet, since resources have no starting amount. Unit.Create, AddToArmy and ShowMissing stand for your own code.

### Step 8: Example 8 · Load a scenario and start the battle

Who and why: you built “Bridge ambush” in Scenario Builder and want the same setup in your game.

In the editor: Scenarios > + New: place ally and enemy zones, add units (class, gear, level), set enemy appear turns, add conversations and keep the goal Defeat all.

[SCREENSHOT w5-083-dark: Scenario Builder map with zones and units for Bridge ambush]

```
ScenarioData s = db.GetScenario("scn_bridge_ambush");
foreach (UnitSetup u in s.UnitsOf(Side.Player))
    SpawnUnit(db.GetClass(u.classId), u.level, s.ZoneOf(u));   // your own spawn
foreach (UnitSetup u in s.UnitsAppearingOn(turn))
    SpawnUnit(db.GetClass(u.classId), u.level, s.ZoneOf(u));
BattleOutcome result = GoalRules.Check(s, battleState);   // win, lose or going
```

ConversationRules.For gives the conversation to play at a trigger.

### Step 9: Example 9 · Switch between game sets

Who and why: one project with two modes, for example a story campaign and an arena, each with its own classes and numbers.

In the editor: Game sets > + New game set (Classic), or duplicate one. Each game set keeps its own copies of everything.

[SCREENSHOT w5-084-dark: Game sets page with a campaign and an arena game set]

```
foreach (var gs in GameDatabase.ListGames())
    AddModeButton(gs);   // ids and names it finds
var arena = GameDatabase.Load("gs_arena");
```

IDs only need to be unique inside one game set, so class_rider can exist in both with different numbers.

### Step 10: Example 10 · Check the data and ship the build

Who and why: before a release, make sure nothing is broken, then build for PC, mobile or web.

In the editor: fix anything the Home checks list shows.

[SCREENSHOT w5-085-dark: Home checks list with nothing left to fix]

```
foreach (ValidationIssue issue in db.Validate())
    if (issue.Severity == Severity.Error)
        Debug.LogError(issue);   // same checks as the editor
```

Then build from File > Build. Unity copies Assets/StreamingAssets/ into the build, so the data files ship as they are. On Android and WebGL, StreamingAssets can’t be read with plain file reads, so the loader needs another way there (still to check).

> **Where the names come from**  
> The C# names come from the C# API reference (draft) and may change before release. SpawnUnit, AddToArmy, ShowMissing, ShowPromotionButton and AddModeButton stand for your own game code.

<!-- On this page: New class | Level up | Promote | Equip gear | Trait in battle | One attack | Buy and sell | Scenario to battle | Switch game sets | Check and ship -->
