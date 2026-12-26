# Consumables
<!-- chip: Draft -->

Consumables are items a unit uses up, like potions and manuals. They have no slot and no worn stats. The sample has 2 items, Healing Potion and Field Manual (placeholders).

<small>Saved to consumables.json</small>

### Step 1: Open Consumables

Pick Consumables in the side menu, right after Equipment. The list shows rarity, target, uses, traits and price.

[SCREENSHOT w5-086-dark: Consumables list]

### Step 2: Add an item

Click + New consumable, or Import JSON to bring in a list of items.

[SCREENSHOT w5-087-dark: A new, empty consumable editor]

### Step 3: Fill in the General tab

Set rarity, Used by (Any, or classes picked from this game set) and Level required, then add resources to Buy for. They work like Equipment.

[SCREENSHOT w5-088-dark: General tab with Rarity, Used by, Level required and Buy for]

### Step 4: Set how it is used

Open Use. Pick Use in (battle, camp or both), Target and Range, then Uses and Stack. Using a consumable in battle always ends the unit’s turn.

[SCREENSHOT w5-089-dark: Use tab with Use in, Target, Range, Uses and Stack]

### Step 5: Add traits

Open Traits and add one or more traits whose Used on includes Consumables. Each fires once when the item is used, top row first. Healing Potion has Minor Heal (Restores 10 HP) and Field Manual has Study (Gain 30 XP).

[SCREENSHOT w5-090-dark: Traits field and the traits list]

### Step 6: Set the status

The item saves itself as you edit, the Saved mark in the header shows it, and a short toast says it was saved.

[SCREENSHOT w5-034-dark: Header with the Saved mark]

> **No slot**  
> A consumable is never worn, so it has no slot and no stats. What it does comes from its traits. Gear stays in Equipment.

<!-- On this page: Open Consumables | Add an item | Fill in the General tab | Set how it is used | Add traits | Set the status -->
