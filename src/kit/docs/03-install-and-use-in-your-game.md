# Install and use in your game
<!-- chip: Draft -->

Buy the kit, add it to your Unity project, make content in the editor and read it in your game. The editor writes data files into your project; nothing is exported out of Unity.

<small>Needs Unity 6 LTS (6000.0) or newer</small>

> **Before you start**  
> You need Unity 6 LTS (6000.0) or newer and a 2D project. The editor runs inside Unity and is never part of your game build.

### Step 1: Buy the kit

Buy Turn-Based RPG Kit on the Unity Asset Store. Each license is for one seat, so every person who uses the editor needs their own.

[SCREENSHOT PLACEHOLDER 720x405: the kit’s page on the Unity Asset Store with the Buy button]

### Step 2: Import it into your project

In Unity, open Window > Package Manager, choose My Assets, find Turn-Based RPG Kit, then click Download and Import. The kit adds its runtime code (Runtime/) and the editor (Editor/) to your project.

[SCREENSHOT w5-070-dark: Package Manager, My Assets, with the kit selected]

### Step 3: Open the editor

From the menu bar choose Window › Turn-Based RPG Kit › Editor (in Lite Kit: Editor Lite). The first time, follow Getting started to make a game set and load the sample data.

[SCREENSHOT w5-071-dark: Unity’s Window menu open on Turn-Based RPG Kit]

### Step 4: Make your content

Classes, traits, class gear, equipment, resources, tiers, rarities and scenarios are saved as JSON files inside your project, one folder per game set: Assets/StreamingAssets/TurnBased2DRPGKit/GameSets/(game set ID)/. Editor settings stay in ProjectSettings/TurnBased2DRPGKit/. Nothing is exported out of Unity.

[SCREENSHOT w5-072-dark: Project window showing the GameSets folder and its JSON files]

### Step 5: Read the data in your game

Your game loads a game set with the kit’s C# code, for example GameDatabase.Load("gs_sample_kingdom", db => { … }), then reads classes, gear, costs and rules from it. Change a number in the editor and the game uses it the next time it runs, with no code change. The C# API guide and reference list every call.

[SCREENSHOT w5-073-dark: a script that loads a game set, with the Console showing a unit’s stats]

### Step 6: Build your game

When you build, Unity copies StreamingAssets into the build, so your game sets go with it and there is no separate export step. How Android and WebGL builds read these files is still being checked.

[SCREENSHOT w5-074-dark: Build Profiles window, with the StreamingAssets folder in the Project window]

### Step 7: Share or back up a game set (optional)

Export game set… in the game set’s row menu or in Settings makes one file, (game set ID).gameset.zip. Import it in another project to copy the game set there. Your own build doesn’t need it.

[SCREENSHOT w5-075-dark: Export game set dialog]

> **What stays your own code**  
> The kit gives you data and rules. Your game’s screens, menus and battle flow are your own code. The demo scene shows one way to build them.

<!-- On this page: Buy the kit | Import it into your project | Open the editor | Make your content | Read the data in your game | Build your game | Share or back up a game set -->
