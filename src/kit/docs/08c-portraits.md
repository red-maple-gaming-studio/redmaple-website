# Portraits
<!-- chip: Draft -->

Portraits are the faces in your conversations. Each portrait has two parts: 1 static image and 2 speak sprite. Scenario Builder messages pick from this list.

<small>Saved to portraits.json</small>

### Step 1: Open Portraits

Pick Portraits in the side menu, right after Terrain, just above Scenarios. A new game set starts with no portraits.

[SCREENSHOT w5-097-dark: Portraits list]

### Step 2: Add a portrait

Click + New portrait, or Import JSON for a portraits.json you already have. Name it; the ID comes from the name, like pt_aldric.

[SCREENSHOT w5-098-dark: A new, empty portrait editor]

### Step 3: Upload 1 · Static image

In the 1 · Static image slot, click Choose image… or Import PNG…. Default size 256 × 256 px. The static image shows next to each message.

[SCREENSHOT w5-099-dark: 1 · Static image slot]

### Step 4: Upload 2 · Speak sprite

In the 2 · Speak sprite slot, click Choose image… or Import PNG… and pick one PNG strip: 4 frames of 256 × 256 px side by side, 12 frames per second. The preview plays it.

[SCREENSHOT w5-100-dark: 2 · Speak sprite slot with frame preview]

### Step 5: Use it in a conversation

In Scenario Builder, open Conversations, add a message and click its portrait to pick one. + New portrait there opens this page.

[SCREENSHOT w5-101-dark: Portrait picker in a conversation]

### Step 6: Check Used in

Used in lists every message that shows this portrait. You can’t delete a portrait while a message uses it.

[SCREENSHOT w5-102-dark: Used in list on a portrait]

> **How the speak sprite plays**  
> While a message types out, the speak sprite plays its frames in order. When the words stop, the static image shows.

<!-- On this page: Open Portraits | Add a portrait | Upload 1 · Static image | Upload 2 · Speak sprite | Use it in a conversation | Check Used in -->
