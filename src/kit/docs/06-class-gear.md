# Class gear
<!-- chip: Draft -->

Class gear is what a class always fights with: its attack, its armor and its shield.

<small>Saved to class_gear.json</small>

### Step 1: Open Class gear

The list shows each gear item with its type and its hit and move range.

[SCREENSHOT w5-022-dark: Class gear list]

### Step 2: Pick a type

Click + New class gear and choose Attack, Armor or Shield. Type only sorts the gear. Armor and Shield get Damage taken rows you fill in (kind, %, When), with no built-in effect. Then give it a sprite (Choose sprite… or Import PNG…): its own 16 × 16 PNG, shown next to its name in every list, chip and picker.

[SCREENSHOT w5-023-dark: The Type choice with its three icons]

### Step 3: Load defaults

Load default from… fills damage kinds, hit range and move range from Sword, Pike, Bow, Staff or Lance. You can change every field after.

[SCREENSHOT w5-024-dark: Load default from list open]

### Step 4: Set damage kinds

Tick Physical, Magic and Heal in any mix. Physical uses STR and Magic uses MAG, and their shares add up to 100%. Heal uses MAG and has its own % (1 to 200, default 100), outside that total. An enemy takes the damage; an ally or the unit itself gets the heal.

[SCREENSHOT w5-025-dark: Damage kinds as chips with shares]

### Step 5: Set hit and move range

Set the number of tiles with − and +, or type it (it can go below 0). Hit range sets how far the unit can attack or heal; move range sets how far it moves.

[SCREENSHOT w5-026-dark: Hit range and move range fields]

### Step 6: Add Advantage vs

Pick armor kinds or other class gear and type a bonus % for each. Bonuses that match the same target add up.

[SCREENSHOT w5-027-dark: Advantage vs list with the TOTAL row]

### Step 7: Pick classes and traits

Used by classes: pick Any, or add classes from this game set; picked classes get this gear. Then add traits and a short description.

[SCREENSHOT w5-028-dark: Used by chips and How it combines]

### Step 8: Set the status

Pick a status. The gear saves itself as you edit, the Saved mark in the header shows it, and a short toast says it was saved.

[SCREENSHOT w5-015-dark: Header with the Status dropdown and the Saved mark]

| Armor and shield | Damage taken |
| --- | --- |
| Light armor | Physical 100%, Magic 100% |
| Plate armor | Physical 90%, Magic 110% |
| Heavy armor | Physical 80%, Magic 120% |
| Shield | Physical from 2+ tiles 80% |

<!-- On this page: Open Class gear | Pick a type | Load defaults | Set damage kinds | Set hit and move range | Add Advantage vs | Pick classes and traits | Set the status -->
