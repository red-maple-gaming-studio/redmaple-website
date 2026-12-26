# Getting started
<!-- chip: Draft -->

Import the kit, open the editor, make your first game set and copy the sample data into it. It takes about five minutes.

<small>Needs Unity 6 LTS (6000.0) or newer</small>

> **Before you start**  
> You need Unity 6 LTS (6000.0) or newer and a 2D project. The editor runs inside Unity and is never part of your game build.

### Step 1: Import the package

In Unity, open Window > Package Manager, choose My Assets, find Turn-Based RPG Kit, then click Download and Import.

[SCREENSHOT w5-001-dark: Package Manager with the kit selected and the Import button]

### Step 2: Open the editor

From the menu bar choose Window › Turn-Based RPG Kit › Editor (in Lite Kit: Editor Lite). The window opens on the Game sets list, where each game set you make has its own card: its icon, name and kind (Classic), and how many resources, traits, class gear, equipment, classes and scenarios it holds.

[SCREENSHOT w5-002-dark: Unity menu bar open at Window › Turn-Based RPG Kit, with AI Connection and Editor]

### Step 3: Make a game set

Click + New game set (Ctrl+N). Give the game set a name and check its ID. Under Kind, Classic (one unit per tile) is picked; Team fight (3×3 squads) is coming later. Pick one of the 8 sample icons, or click Upload sprite… to use your own square PNG, and add a short description if you like. Under Start from, choose Empty, Sample data, or Copy of one of my game sets; the dialog shows how much each choice copies. Sample data gives exactly the same content as the starting Sample Kingdom. A copy belongs to the new game set alone: later changes to either game set never reach the other. Click Create game set. The editor makes the game set its own folder inside the Game sets folder (Assets/StreamingAssets/TurnBased2DRPGKit/GameSets/ by default), named after the game set ID, so you never pick a data folder. You can move it later with Move folder… in Settings, but only to a folder inside Assets/StreamingAssets.

[SCREENSHOT w5-003-dark: Game sets list with the New game set dialog open]

### Step 4: Set up the game set

Set up the game set lists one file for each kind of data in the new game set's folder: resources, classes, traits, class gear, equipment, consumables, damage, terrain, move types, portraits and scenarios. A file the folder doesn't have yet says Will be created, and clicking Start creates it. Nothing is written before you click Start.

[SCREENSHOT w5-004-dark: Set up the game set, with the list of data files]

### Step 5: Load the sample data

Choose Sample data to start with the same content as the starting Sample Kingdom: 12 classes, 8 units, 20 traits, 12 class gear, 13 equipment items, 2 consumables, 5 terrain types, 2 portraits and the Bridge ambush scenario. The copy is yours to change or delete. The editor opens with Sample Kingdom the first time, so you can look around before you make your own.

[SCREENSHOT w5-005-dark: The game set's Home with the sample data copied in]

### Step 6: Find your way around

The rail on the left opens each editor inside the open game set: Game sets at the top goes back to the Game sets list, then Home, then Classes, Traits, Class gear, Equipment, Consumables, Terrain, Portraits and Scenarios. At the bottom, after a line, sits Rules, one page for everything you set once and mostly leave at defaults: Resources, Teams, Move types, Tiers, Rarity, Battle, Damage and Exp, picked from a list on its left. Settings comes last. If the window is too short for every item, Game sets and Home stay at the top, Rules and Settings stay at the bottom, and the editors between them scroll with the mouse wheel; a small arrow strip shows when more items are above or below. On very short windows the rail shows icons only, and hovering an icon shows its name. The top bar shows the path, which starts with the game set's name (click it to switch game sets), and holds search (Ctrl+F), which looks only inside the open game set. Home starts with a Workflow panel that shows what to make first: Resources and Traits, then Class gear, Equipment and Consumables, then Classes, then Formula, Terrain and Portraits, then Scenarios. Click a step to open that editor. Below it, Editor tabs shows one card per editor in rail order, five to a row (two rows), each with its count and data file; Rules has one card for all eight of its lists.

[SCREENSHOT w5-006-dark: Home with the Workflow panel, the side menu and the top bar]

> **Changes save themselves**  
> Edits save themselves and show a toast; Ctrl+Z undoes and Ctrl+Y (or Ctrl+Shift+Z) redoes, up to 100 steps; the Undo and Redo buttons sit at the top right of each editor page, in one shared set: the page’s own tools, Undo, Redo, Reset to defaults, Status (where the item has one) and the Saved mark. List pages have Undo and Redo too, left of + New, so a Delete, Rename or Duplicate on a list can be undone.

<!-- On this page: Import the package | Open the editor | Make a game set | Set up the game set | Load the sample data | Find your way around -->
