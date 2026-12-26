# Settings
<!-- chip: Draft -->

Choose how the open game set checks and backs up its data, and how the editor looks for every game set.

<small>Kind, icon and data folder save in each gameset.json; all other settings save in ProjectSettings/TurnBased2DRPGKit/editor_settings.json</small>

### Step 1: Open Settings

Click Settings at the bottom of the side menu. The list on the left has two groups. THIS GAME SET (Project, data files and Unit rules) belongs to the open game set and saves in its gameset.json. Its Project and data files list ends with Sprites/: every sprite this game set uses sits in its own Sprites/ folder, so nothing is shared with other game sets. Unit rules sets how many consumables one unit can carry (default 5). EDITOR · ALL GAME SETS (Sprites, which only has the red placeholder switch, Checks, Autosave and backup, Appearance and language, Editor and shortcuts) applies to every game set. Settings changes have no undo: click a switch again to reverse it, or use Reset to defaults. Undo and Redo are greyed on Settings.

[SCREENSHOT w5-041-dark: Settings screen]

### Step 2: Check the game set's data files

See the open game set's kind (Classic, read only) and icon (Change icon… opens the same icon picker as New game set), its folder, GameSets/(game set ID)/, and the file used for each kind of data. The folder is made with the game set, so it can't be changed here. Export game set… saves the game set as one .zip file that Import game set… on the Game sets list reads back. XP rules are not in Settings: they are on Rules › Exp.

[SCREENSHOT w5-042-dark: Project and data files panel]

### Step 3: Set appearance and language

Pick Dark or White, a UI scale of 90, 100 or 125%, and a language. The editor opens in Dark the first time. The list shows only fully translated languages: English, Tiếng Việt, Simplified Chinese, Traditional Chinese, Japanese and Korean. Language changes the editor only, not your game text. These apply to every game set.

[SCREENSHOT w5-043-dark: Appearance and language panel]

### Step 4: Set autosave and backups

Editors save 0.5 s after each change, so there is no Save every choice. Turn Autosave off to save with Ctrl+S instead. The editor keeps 10 backups in the game set's own .backup folder (GameSets/<id>/.backup/).

[SCREENSHOT w5-044-dark: Autosave and backup panel]

### Step 5: Choose your checks

Check on save, block saving on errors, and warn about missing sprites and copied stats.

[SCREENSHOT w5-045-dark: Checks panel]

### Step 6: Settings save themselves

Settings save themselves as you change them. Kind, icon and data folder go in the game set's gameset.json (Rules › Exp saves there too). All other settings go in ProjectSettings, which never ships in your game; there you also pick whether the editor opens on the Game sets list or the last game set. Move folder… moves the game set's folder, only to a folder inside Assets/StreamingAssets, so your game still finds the data; Game sets folder sets where new game sets go.

[SCREENSHOT w5-046-dark: Saved mark in the Settings header]

<!-- On this page: Open Settings | Check the game set's data files | Set appearance and language | Set autosave and backups | Choose your checks | Settings save themselves -->
