---
title: We started building the Turn-Based RPG Kit
tag: kit
date: 2026-11-28 # placeholder, the real date is to come
cover: /devlog/rpg-kit.webp
focus: 50% 50%
frame: { color: '#1d1a2e', strict: true }
summary: "What our kit for tactics RPGs is, what you can make with it, and what comes next."
minutes: 3
---

We are building the Turn-Based RPG Kit, a set of tools for making your own tactics RPG inside Unity. You design classes, traits, gear and battles in one editor window, then play test them without writing code.

## Why we are making it

We love games where a good plan wins. We want anyone to be able to make one, so we are turning our own tools into a kit. We are also using it ourselves, to make a tactics RPG of our own.

The kit makes the data for a tactics RPG: classes, units, traits, items and rules. Your game's menus, story and art stay yours. Everything is saved as plain JSON files in your project, and your game reads them with a small C# API.

## The class editor

Most things start with a class. A class sets how a unit looks, its stats, how it grows, its traits and the gear it fights with.

You pick a sprite and a tier, then type in the level 1 stats and how much each one can grow per level. The editor works out Attack, Hit, Avoid and the other battle stats for you. Classes can promote from tier 1 up to tier 3, and there is a Boss tier too.

Then you can turn a class into a unit: a named character who earns XP, levels up and promotes.

## Traits, gear and damage

- **Traits** are small rules, like Tough or Charge. Each one is built from the same 7 parts, and they all live in one shared library.
- **Class gear** is what a class fights with: attack, armor and shield.
- **Damage tuning** lets you change the numbers behind every hit, and see who hits whom for how much.

## Maps and battles

In the Scenario Builder you pick both teams, place them on a tile map and set the goal. In Core Kit you can also paint the ground, with forests, hills and water that change how units move, and write conversations for before and after the battle.

<figure>
  <img src="/kit/shots/w3-06-scenario-terrain-dark.webp" alt="The Scenario Builder's map, with terrain being painted tile by tile" loading="lazy" />
  <figcaption>Painting terrain on a scenario map, in Core Kit.</figcaption>
</figure>

## Testing a battle

When a scenario is ready, press Play test. You move your units, check the preview and attack, then the enemy takes its turn. Every attack plays in a battle scene, and a damage log shows the traits that fired. If a class feels too strong, change its numbers and play again.

<figure>
  <img src="/kit/shots/w5-058-dark.webp" alt="An attack playing in the battle scene during a play test" loading="lazy" />
  <figcaption>An attack during a play test.</figcaption>
</figure>

## Lite Kit and Core Kit

There are two versions:

- **Lite Kit (Free)** has classes, units, traits, class gear, the battle formulas, the Scenario Builder and the play test. Some pages, like equipment and terrain, are view only.
- **Core Kit** opens everything: equipment, consumables, terrain painting, portraits and conversations, resources and class animations.

Both come with the full C# source code and use the same data files, so a game set made in Lite Kit opens in Core Kit as it is. You can [compare them on the kit page](/kit/#compare).

## What comes next

The kit is still in development. It is made for Unity 6 LTS and is coming soon to the Unity Asset Store. Two things we plan to add to battles are more goal types, and placing your units by hand before a fight.

Until then, you can try a small web demo on [the kit page](/kit/), read [the docs](/kit/docs/) or follow [the tutorials](/kit/tutorials/). And in the next post, [meet the game we are making with it](/devlog/announcing-project-dragon/).
