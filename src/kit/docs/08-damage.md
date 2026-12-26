# Formula
<!-- chip: Draft -->

Battle rules, the numbers behind every hit and how units earn XP, on three tabs. The formula itself stays in code.

<small>Saved to combat.json</small>

```
Damage = for each damage kind:
  share × (STR or MAG + gear)
  × damage taken × advantage × traits
  − target Guard × Physical share − target Magic Guard × Magic share, never below 1
Heal = (MAG + gear MAG) × Heal %, at least 1, never above max HP
```

### Step 1: Open Rules › Battle

Click Rules in the side menu. The FORMULA group of its left list has three entries: Battle, Damage and Exp. The STATS group holds Core stats (typed on each class, grow on level-up) and Battle stats (formulas such as Hit = 70 + SKL × 2 + gear). Battle holds rounds, turn order, hit and crit chance, terrain, counterattack only in range (never from Heal-only class gear), doubling by Skill and the growth odds presets. On Damage the formula line sits at the top, with rounding, minimum damage, read-only armor rows (Guard cuts physical damage, Magic Guard cuts magic damage), crit damage the damage taken rows and the read-only HEAL group (heal formula, always lands, no counter, Medic heals 8) under it. On Exp each way a unit gains XP has a row: Enabled (off gives no XP), its XP, and Scale by level (on: Lv 3 hitting Lv 5 gets 10 × 1.2 = 12 XP, Lv 5 hitting Lv 3 gets 8; Heal an ally uses the healed ally’s level). Then set the LEVEL GAP rows (Per level of difference, Lowest, Highest), XP per level, On promotion, Level gap uses and Levels per tier. In the XP playground, pick a unit with its level, XP and gear, add actions, and see the XP each one gives and the level after it.

[SCREENSHOT w5-035-dark: Rules › Battle at rest]

### Step 2: Read a setting

Hover the i icon next to a setting to see what it does, its default and an example.

[SCREENSHOT w5-036-dark: Info tip open on Rounds per battle]

### Step 3: Set battle rules and damage numbers

On Battle, a battle has 2 rounds and each unit attacks once a round. Extra attacks from traits comes later (after 1.0). Turn order is a list of rules checked top to bottom, by default Highest Skill first (any Core stat can be picked), then Attacker first; a later rule only decides a tie. Use + Add rule to add Random, which always goes last. Hit chance, Crit chance and Terrain effects each have an on/off switch: a hit lands at the attacker’s Hit minus the target’s Avoid, a landed hit is a crit at the attacker’s Crit, and Terrain effects turns on the traits each terrain gets on the Terrain page (when off, Move cost and Can enter still apply). A defender hits back only when the attacker is within its hit range. Doubling: a unit with higher SKL than its target can attack twice in a round; set when it starts, the chance per SKL point above and the highest chance (numbers are placeholders). Growth odds presets sets how rare high growth amounts are for every class: drag Low, Medium or High, or type the % yourself. On Damage, a hit does at least 1 and a crit deals 200%. XP is set on Rules › Exp; level-ups use the presets. Below Growth odds presets, Level up preview shows a sample unit (Rider Lv 1): click Level up to roll one level-up with the presets and see each stat’s gain, and Reset to Lv 1 to start over. Nothing is saved.

[SCREENSHOT w5-037-dark: Rules › Damage with minimum damage]

### Step 4: Check armor and shield

Damage taken rows come from Armor and Shield class gear and are read only here. Each row has a kind, a % and When: Any, Melee or Ranged. The sample numbers are only sample data. Change them in Class gear.

[SCREENSHOT w5-038-dark: Armor and shield, read from class gear]

### Step 5: Preview a hit

Pick attacker and defender: class, level and gear. You see damage per hit, hit and crit chance, the traits that fire and hits to defeat. Swap flips the two.

[SCREENSHOT w5-039-dark: Damage preview with traits that fire]

### Step 6: Reset if needed

Changes save themselves (the Saved mark and a short toast show it). Reset to defaults asks first, Ctrl+Z brings it back, and it resets only the entry you are on (Battle or Damage); Exp has its own Reset XP to defaults link. Export JSON writes the file.

[SCREENSHOT w5-040-dark: Top bar with Export JSON, Undo, Redo, Reset to defaults and the Saved mark]

<!-- On this page: Open Rules › Battle | Read a setting | Battle and damage rules | Check armor and shield | Preview a hit | Reset if needed -->
