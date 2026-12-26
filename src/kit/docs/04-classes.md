# Classes
<!-- chip: Draft -->

A class sets a unit’s look, stats, growth, traits and class gear. The sample game set has 12 classes.

<small>Saved to classes.json</small>

### Step 1: Open Classes

Click Classes in the side menu. Classes show as a tier tree, and you can filter by tier: All, 1, 2, 3 or Boss.

[SCREENSHOT w5-008-dark: Classes list shown as a tier tree]

### Step 2: Add a class

Click + New class or press Ctrl+N. Type a name and the ID fills in for you.

[SCREENSHOT w5-009-dark: A new, empty class editor]

### Step 3: Set sprite, size, tier and price

On the General tab at the top of the middle panel, pick a sprite and its size in tiles (1×1, 2×2 or 4×4), then the tier and the Move type (Land, Sea or Fly, from Rules › Move types). Units of the class follow its move type, and each terrain decides what that move type can do there. Tier 2, Tier 3 and Boss classes need at least one class in Promotes from; each one gets a row under Promotion requirements, and Edit on that row sets its min level and cost. Under Promotion bonus, use − and + (or type a signed number) on each stat to give extra stats once when a unit promotes into this class; values can be negative, 0 means no change, and a stat never drops below 0. Under Price · one unit, click + Add resource to set what one unit costs (Buy for); Sells for fills in from Sell % in Rules › Resources. In the left panel, the Sprite tab shows the sprite; on the Portrait tab, click Choose portrait… to give the class a portrait (1 static image and 2 speak sprite) from Portraits, or No portrait to leave it empty. Units of the class use that portrait unless they pick their own.

[SCREENSHOT w5-010-dark: Sprite, size, tier and Promotes from fields]

### Step 4: Set stats and growth

On the Combat tab, next to General, enter the level 1 stats (one row per Core stat from Rules › Core stats; sample HP, STR, MAG, SKL, DEF, MDF) and a min–max growth for each level: each level-up adds a random amount in that range. Odds (Low, Med, High) sets how rare the high amounts are, with a % table you can edit. The presets themselves are set on Rules › Battle. The At Lv 10 column shows the range a unit can reach. Below them, BATTLE STATS · AUTO shows Attack, Hit, Avoid, Crit, Guard and Magic Guard, worked out from the Core stats; nobody types them.

[SCREENSHOT w5-011-dark: Stats table with growth and At Lv 10]

### Step 5: Add traits and class gear

Add traits from the trait library, then add class gear. Mark one attack gear as ★ Default. A class can have any number of armor and shield gear.

[SCREENSHOT w5-012-dark: Traits and the class gear list with ★ Default]

### Step 6: Check the summary

The Summary under Class gear adds up the class’s traits and class gear, each with its +/−, plus a total. Open the Comparison tab for damage both ways.

[SCREENSHOT w5-013-dark: Comparison tab against another class]

### Step 7: Add animations

Click Animations · 6 and import an Aseprite PNG sheet and its JSON. Each tag fills the slot with its name: Idle (needed), Move, Attack, Be attacked, Die. Use for comes later.

[SCREENSHOT w5-014-dark: Animations tab with its preview]

### Step 8: Set the status

Pick a status, Draft or Tested. The class saves itself as you edit, the Saved mark in the header shows it, and a short toast says it was saved.

[SCREENSHOT w5-015-dark: Header with the Status dropdown and the Saved mark]

> **Row menu**  
> Right-click a class, or click the ⋮ button at the end of its row, for Duplicate (Ctrl+D), Rename (F2), Copy ID and Delete. The small copy button after an ID copies it too. The selected class shows in the panel on the right, with Edit class, Duplicate and Test class in one row at its top.

> **Units tab**  
> Units are named characters made from a class. Open the Units tab next to Classes to give one a name, class, level, portrait, equipment, consumables and extra traits (any trait whose Used on includes Class or Any). Each unit starts from its class and can change any value; pick its team (Allies or Enemies by default) and turn off a class trait it should not have. Its STATS table shows Class, Gear, Unit change and Total for each stat: use − and + in Unit change to make one unit tougher or weaker, and Reset all to class to undo every change. On the Units list, use the class chips and the Team filter next to them to show one class or one team; the Team column shows each unit’s team.

<!-- On this page: Open Classes | Add a class | Set sprite, size, tier and price | Set stats and growth | Add traits and class gear | Check the summary | Add animations | Set the status -->
