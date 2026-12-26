# Terrain
<!-- chip: Draft -->

Terrain types are the tiles of a battle map. Each one sets how units move onto it, and its abilities come from the traits you attach.

<small>Saved to terrain.json</small>

### Step 1: Open Terrain

Pick Terrain in the side menu, right after Consumables, just above Portraits. A new game set starts with Plains only. Plains is the default tile and can’t be deleted.

[SCREENSHOT w5-091-dark: Terrain list]

### Step 2: Add a terrain type

Click + New terrain, or Import JSON to bring in a terrain.json you already have. Give it a name and a 32 × 32 tile sprite. The ID is made from the name, like tn_forest.

[SCREENSHOT w5-092-dark: A new, empty terrain editor]

### Step 3: Set how units move

Set Move cost: how many MOV points a step onto this tile takes (default 1). In BY MOVE TYPE, each move type (Land, Sea, Fly) gets its own row: Move cost + / − and Hit range + / − change the base for that move type, and Enter is Can stop here, Pass over only or Blocked. For example, Water is Blocked for Land and Can stop here for Sea and Fly. A cost never goes below 1.

[SCREENSHOT w5-093-dark: Move cost, BY MOVE TYPE and Map color]

### Step 4: Attach traits

Open Traits and pick any number of traits whose Used on includes Terrain or Any. A terrain’s abilities come from its traits: Forest cover gives +2 DEF to the unit standing on Forest.

[SCREENSHOT w5-094-dark: Traits list open on Forest]

### Step 5: Paint it on a map

In Scenario Builder, open a scenario’s Map tab and switch to Terrain. Pick a terrain type, then Paint, Fill or Erase with a 1 × 1 or 3 × 3 brush. Tiles you don’t paint are Plains.

[SCREENSHOT w5-095-dark: Map tab, Terrain mode with the brush]

### Step 6: Check the tile info

In battle, hovering a tile shows its name, Move cost and traits. The terrain saves itself as you edit, like every editor.

[SCREENSHOT w5-096-dark: Tile info box (tooltip on a Forest tile) in Play test]

> **Plains is the default**  
> Every map tile you don’t paint is Plains. Plains has no traits, so it changes nothing in battle unless you add one.

<!-- On this page: Open Terrain | Add a terrain type | Set how units move | Attach traits | Paint it on a map | Check the tile info -->
