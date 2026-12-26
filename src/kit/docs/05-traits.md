# Traits
<!-- chip: Draft -->

Traits are small rules, like Tough or Charge, that you attach to classes, class gear and equipment.

<small>Saved to traits.json</small>

### Step 1: Open Traits

The sample has 20 traits in Attack, Defense and Growth and XP (Flaws has none). Filter by group, by what a trait can be used on, or by rarity.

[SCREENSHOT w5-016-dark: Traits list with the group, Used on and Rarity filters]

### Step 2: Create a trait

Click + New trait. Set its icon, name and group, and tick where it can be used: Any, Class, Class gear or Equipment.

[SCREENSHOT w5-017-dark: Top of the trait editor]

### Step 3: Build the rule in 7 parts

Fill in Trigger, Chance, Condition, Target, Action, Value with Duration, and Limits (one Max count field: how many times it can take effect in a battle; empty = no limit). To give the trait a second effect, click “+ Add effect” under Action and Value; the new row has its own Action, Stat and Value and a × to remove it, and shares everything else.

[SCREENSHOT w5-018-dark: The 7 parts filled in for Tough]

### Step 4: Read it back

The editor writes your rule as one sentence, for example: Always: raise own HP by 10% of max HP.

[SCREENSHOT w5-019-dark: The read-back sentence under the 7 parts]

### Step 5: Add the tooltip and rarity

Write the text players see, pick a rarity from the Rules › Rarity list (Common to Legendary by default), and check the preview on a sample unit.

[SCREENSHOT w5-020-dark: Tooltip, rarity and the preview on a sample unit]

### Step 6: Set the status

Pick a status. The trait saves itself as you edit, the Saved mark in the header shows it, and a short toast says it was saved.

[SCREENSHOT w5-021-dark: Save bar with the Status dropdown]

> **How traits add up**  
> Traits that change the same thing add up before they multiply: +10% and +25% make +35%. Charge (+25% damage in round 1) is a trait. Studious (+20% XP gained) multiplies every XP award.

## Sample traits: what to pick

How each of the 20 sample traits is built, sorted by rarity: 3 per rarity (Common has 6, 2 of them for consumables; Uncommon has 5, 2 of them for the Short Bow: Steady Aim +8 Hit and Keen Eye +7 Crit) from Common (simplest) to Legendary (most complex). Each shows its description, its tooltip, and the value to pick in every trait editor field. * marks a placeholder or an option the dropdowns don’t have yet; — means leave the field empty. All numbers are placeholders.

#### COMMON

#### Tough

#### Lucky

Always active (100% chance), no condition. This unit’s max HP is raised by 10% for the whole battle. No limit per battle. Used on any class, class gear or equipment.

Always active (100% chance), no condition. This unit’s Crit goes up by 5 points (3% becomes 8%) for the whole battle; a crit deals 200% damage. No limit per battle. Used on anything.

Tooltip: More HP · Group: Defense · Used on: Any · 1 Trigger: Always · 2 Chance %: 100 · 3 Condition: — · 4 Target: Self · 5 Action: Change a stat → HP · 6 Value: +10 · % of Max HP · Duration: Always on · 7 Limits: — · Rarity: Common · Can't pair with: —

Tooltip: +5% Crit · Group: Attack · Used on: Any · 1 Trigger: Always · 2 Chance %: 100 · 3 Condition: — · 4 Target: Self · 5 Action: Change a stat → Crit · 6 Value: +5 · Flat · Duration: Always on · 7 Limits: — · Rarity: Common · Can't pair with: —

#### Swift

#### Studious

Always active (100% chance), no condition. This unit gets SKL +3 for the whole battle, counted for turn order only (needs a Turn order stat, open). No limit per battle. Used on class gear or equipment.

Always active (100% chance), no condition. Every time this unit earns XP (hit, defeat, heal, miss, win, survive) it gets 20% more, rounded down. Copies add up. No limit per battle. Used on equipment.

Tooltip: Acts sooner · Group: Attack · Used on: Class gear, Equipment · 1 Trigger: Always · 2 Chance %: 100 · 3 Condition: — · 4 Target: Self · 5 Action: Change a stat → SKL · 6 Value: +3 · Flat · turn order only * · Duration: Always on · 7 Limits: — · Rarity: Common · Can't pair with: —

Tooltip: +20% XP · Group: Growth and XP * · Used on: Equipment · 1 Trigger: Always · 2 Chance %: 100 · 3 Condition: — · 4 Target: Self · 5 Action: Change XP gained * · 6 Value: +20 · % of XP earned · Duration: Always on · 7 Limits: — · Rarity: Common · Can't pair with: —

#### Minor Heal

#### Study

Fires when the item is used (On use, 100% chance), no condition. The unit the item is used on gets 10 HP back right away, up to its max HP. Used on consumables only (Healing Potion).

Fires when the item is used (On use, 100% chance), no condition. The unit the item is used on gains 30 XP right away; a level-up follows the usual XP rules. Used on consumables only (Field Manual).

Tooltip: Restores 10 HP · Group: Defense · Used on: Consumables * · 1 Trigger: On use * · 2 Chance %: 100 · 3 Condition: — · 4 Target: Target · 5 Action: Heal · 6 Value: +10 · Flat · Duration: This moment only · 7 Limits: — · Rarity: Common · Can't pair with: —

Tooltip: +30 XP · Group: Growth and XP * · Used on: Consumables * · 1 Trigger: On use * · 2 Chance %: 100 · 3 Condition: — · 4 Target: Target · 5 Action: Gain XP * · 6 Value: +30 · Flat · Duration: This moment only · 7 Limits: — · Rarity: Common · Can't pair with: —

#### UNCOMMON

#### Charge

#### Sharpshooter

Always active (100% chance). In round 1 only, this unit deals +25% damage with every hit. No limit per battle. Used on a class or class gear.

Always active (100% chance). When this unit makes a ranged attack, it deals +15% damage on that hit. Melee attacks are not changed. No limit per battle. Used on any class, class gear or equipment.

Tooltip: +25% damage in round 1 · Group: Attack · Used on: Class, Class gear · 1 Trigger: Always · 2 Chance %: 100 · 3 Condition: Round 1 only · 4 Target: Self · 5 Action: Change damage · 6 Value: +25 · % of Damage dealt · Duration: Always on · 7 Limits: — · Rarity: Uncommon · Can't pair with: —

Tooltip: +15% ranged damage · Group: Attack · Used on: Any · 1 Trigger: Always · 2 Chance %: 100 · 3 Condition: Ranged only · 4 Target: Self · 5 Action: Change damage · 6 Value: +15 · % of Damage dealt · Duration: Always on · 7 Limits: — · Rarity: Uncommon · Can't pair with: —

#### Pikeman’s Nerve

Always active (100% chance). When this unit attacks a unit whose class gear is Cavalry, it deals +20% damage on that hit. No limit per battle. Used on a class or class gear.

Tooltip: +20% damage vs Cavalry · Group: Attack · Used on: Class, Class gear · 1 Trigger: Always · 2 Chance %: 100 · 3 Condition: Vs class gear… Cavalry · 4 Target: Self · 5 Action: Change damage · 6 Value: +20 · % of Damage dealt · Duration: Always on · 7 Limits: — · Rarity: Uncommon · Can't pair with: —

#### RARE

#### Arrow Ward

#### Iron Skin

When hit by a ranged attack (100% chance), this unit takes 20% less damage from that hit. Melee hits are not reduced. No limit per battle. Used on class gear or equipment.

When hit by Physical damage (100% chance), this unit takes 10% less of it from that hit; Magic damage is not reduced. No limit per battle. Used on any class, class gear or equipment.

Tooltip: −20% damage from ranged hits · Group: Defense · Used on: Class gear, Equipment · 1 Trigger: When hit · 2 Chance %: 100 · 3 Condition: Ranged only · 4 Target: Self · 5 Action: Change damage · 6 Value: −20 · % of Damage taken · Duration: This moment only · 7 Limits: — · Rarity: Rare · Can't pair with: —

Tooltip: −10% Physical damage taken · Group: Defense · Used on: Any · 1 Trigger: When hit · 2 Chance %: 100 · 3 Condition: Physical only * (new condition) · 4 Target: Self · 5 Action: Change damage · 6 Value: −10 · % of Damage taken · Duration: This moment only · 7 Limits: — · Rarity: Rare · Can't pair with: —

#### Rider’s Pride

Always active (100% chance). In round 1 only, while this unit’s own class gear is Cavalry, it deals +10% damage with every hit. No limit per battle. Used on a class.

Tooltip: +10% damage in round 1 with Cavalry · Group: Attack · Used on: Class · 1 Trigger: Always · 2 Chance %: 100 · 3 Condition: Round 1 only + Own class gear Cavalry * (new condition) · 4 Target: Self · 5 Action: Change damage · 6 Value: +10 · % of Damage dealt · Duration: Always on · 7 Limits: — · Rarity: Rare · Can't pair with: —

#### EPIC

#### Lifesteal

#### Thorns

On every hit (100% chance), this unit heals itself right away for 20% of the damage that hit dealt. No limit per battle. Used on class gear or equipment.

When hit by a melee attack (100% chance), this unit right away sends 10% of the damage it took back to the attacker as damage. Ranged hits are not sent back. No limit per battle. Used on class gear or equipment.

Tooltip: Heals 20% of the damage dealt · Group: Attack · Used on: Class gear, Equipment · 1 Trigger: On hit · 2 Chance %: 100 · 3 Condition: — · 4 Target: Self · 5 Action: Heal · 6 Value: +20 · % of Damage dealt · Duration: This moment only · 7 Limits: — · Rarity: Epic · Can't pair with: —

Tooltip: Returns 10% of melee damage · Group: Defense · Used on: Class gear, Equipment · 1 Trigger: When hit · 2 Chance %: 100 · 3 Condition: Melee only · 4 Target: Attacker · 5 Action: Damage · 6 Value: +10 · % of Damage taken · Duration: This moment only · 7 Limits: — · Rarity: Epic · Can't pair with: —

#### Evasive

When hit by a ranged attack, this unit has a 10% chance to dodge it and take no damage from that hit. Melee hits are never dodged. No limit per battle. Used on equipment.

Tooltip: 10% chance to dodge ranged hits · Group: Defense · Used on: Equipment · 1 Trigger: When hit · 2 Chance %: 10 · 3 Condition: Ranged only · 4 Target: Self · 5 Action: Change damage · 6 Value: −100 · % of Damage taken · Duration: This moment only · 7 Limits: — · Rarity: Epic · Can't pair with: —

#### LEGENDARY

#### Last Stand

#### Cornered

Before death (100% chance): the first time a hit would kill this unit, it stays alive with 1 HP instead. Works once per battle (Max count 1). Used on class gear or equipment.

When a hit leaves this unit below 30% of its max HP (100% chance), it gets +30% STR and +15 Crit (3% becomes 18%) for the rest of the battle, even if healed later. Works once per battle (Max count 1). Used on any class, class gear or equipment.

Tooltip: Survives one killing blow · Group: Defense · Used on: Class gear, Equipment · 1 Trigger: Before death · 2 Chance %: 100 · 3 Condition: — · 4 Target: Self · 5 Action: Prevent death · 6 Value: +1 · Flat (left at 1 HP) · Duration: This moment only · 7 Limits: Max count 1 · Rarity: Legendary · Can't pair with: —

Tooltip: Stronger below 30% HP · Group: Attack · Used on: Any · 1 Trigger: When hit · 2 Chance %: 100 · 3 Condition: HP below 30 % · 4 Target: Self · 5 Action: Change a stat → STR, + Add effect * → Change a stat → Crit · 6 Value: +30 · % (of own STR) *, then + 15 · Flat · Duration: Whole battle · 7 Limits: Max count 1 · Rarity: Legendary · Can't pair with: —

#### Armor Break

On hit with Physical damage (100% chance): the first time this unit hits a target in a battle, that target loses 3 DEF for the rest of the battle. Magic hits do nothing. Works once per battle (Max count 1). Used on class gear or equipment.

Tooltip: Target loses 3 DEF · Group: Attack · Used on: Class gear, Equipment · 1 Trigger: On hit · 2 Chance %: 100 · 3 Condition: Physical only * · 4 Target: Target · 5 Action: Change a stat → DEF · 6 Value: −3 · Flat · Duration: Whole battle · 7 Limits: Max count 1 · Rarity: Legendary · Can't pair with: —

<!-- On this page: Open Traits | Create a trait | Build the rule in 7 parts | Read it back | Add the tooltip and rarity | Set the status -->
