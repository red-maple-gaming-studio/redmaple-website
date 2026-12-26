# Data files
<!-- chip: Draft -->

The editor reads and writes plain JSON files, one folder for each game set. Your game loads the same files at runtime.

<small>Folder: Assets/StreamingAssets/TurnBased2DRPGKit/GameSets/(game set ID)/</small>

### Step 1: Find the game set's folder

Each game set you make gets its own folder, Assets/StreamingAssets/TurnBased2DRPGKit/GameSets/(game set ID)/, made when you create the game set. Settings > Project and data files shows it. The folder also holds gameset.json, with the game set's name, kind (classic), icon, description and its own settings.

[SCREENSHOT w5-064-dark: Home with Open data folder]

| File | Holds |
| --- | --- |
| classes.json | Classes |
| resources.json | Resources |
| tiers.json · rarities.json | Tiers and rarities (in Rules) |
| traits.json | Traits |
| class_gear.json | Class gear |
| equipment.json | Equipment |
| consumables.json | Consumables |
| combat.json | Damage settings |
| scenarios/<id>.json | One file per scenario |
| terrain.json | Terrain types |
| portraits.json | Portraits |
| stats.json | Core stats and Battle stats (in Rules) |

### Step 2: Know the rules

Each file has a version number. IDs use lowercase with a prefix such as class_, trait_, cg_, eq_ or scn_, and files point to each other by ID.

[SCREENSHOT w5-065-dark: A data file open in a code editor]

```
{
  "version": 1,
  "classes": [
    { "id": "class_rider", "name": "Rider", "tier": 1,
      "classGear": ["cg_cavalry", "cg_plate_armor", "cg_shield"],
      "defaultClassGear": "cg_cavalry" }
  ]
}
```

### Step 3: Edit files by hand

You can edit the files in any text editor. Run the checks on Home afterwards to catch mistakes.

[SCREENSHOT w5-066-dark: Checks panel on Home]

<!-- On this page: Find the game set's folder | Know the rules | Edit files by hand -->
