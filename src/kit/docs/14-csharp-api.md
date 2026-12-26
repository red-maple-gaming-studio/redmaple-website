# C# API
<!-- chip: Draft -->

Load the kit’s data and use its rules for damage, stats, costs and goals from your own game code.

> **Draft**  
> The API is still being written, so the names below can change.

### Step 1: Add the namespaces

Runtime code is in RedMapleGS.Creation, RedMapleGS.Creation.Rules and RedMapleGS.Creation.Scenarios. Editor code stays out of your build.

```
using RedMapleGS.Creation;
using RedMapleGS.Creation.Rules;
```

### Step 2: Load the data

GameDatabase reads every data file of one game set and runs the same checks as the editor.

```
var db = GameDatabase.Load("gs_sample_kingdom");
ClassData rider = db.GetClass("class_rider");
```

### Step 3: Work out a hit

DamageRules uses the numbers from Rules › Battle and Rules › Damage and returns a breakdown you can show in your UI.

```
var hit = DamageRules.Explain(ctx, db.Combat); // ctx: AttackContext
Debug.Log(hit.Dealt);
```

### Step 4: Check the goal

Each turn, ask GoalRules whether the battle is won, lost or still going.

```
BattleOutcome result = GoalRules.Check(scenario, battleState);
```

### Step 5: Read the reference

Every public type has XML comments, so your code editor shows them as tooltips. An offline API reference ships with the package.

[SCREENSHOT w5-067-dark: Code editor tooltip on DamageRules.Damage]

<!-- On this page: Add the namespaces | Load the data | Work out a hit | Check the goal | Read the reference -->
