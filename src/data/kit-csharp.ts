// "Use it from C#" on the Editors pages: what the editor writes, the types that read it and the Guide page to open.
export interface UseIt { text: string; types: string[]; guide: 1 | 2 | 3 | 4 }
export const USE_IT: Record<string, UseIt> = {
  classes: { text: 'This editor writes classes.json. In your game, ClassData holds each class, StatRules works out its stats at any level and PromotionRules checks its promotions.', types: ['ClassData', 'StatRules', 'GrowthOddsRules', 'PromotionRules'], guide: 2 },
  traits: { text: 'This editor writes traits.json. In your game, DamageRules runs the traits that belong to a hit, and TraitRules runs the rest. A custom action runs your own code.', types: ['TraitData', 'TraitRules', 'ICustomTraitAction'], guide: 3 },
  'class-gear': { text: 'This editor writes class_gear.json. In your game, WeaponData holds each class gear, and HealRules works out what a healing one restores.', types: ['WeaponData', 'ClassGearRole', 'HealRules'], guide: 2 },
  equipment: { text: 'This editor writes equipment.json. In your game, EquipmentData holds each item, and PriceRules works out what selling it gives back.', types: ['EquipmentData', 'PriceRules', 'EquipmentWriter'], guide: 3 },
  consumables: { text: 'This editor writes consumables.json. In your game, ConsumableData holds each item, with its uses, range and traits.', types: ['ConsumableData', 'ConsumableWriter'], guide: 3 },
  damage: { text: 'This editor writes combat.json. In your game, DamageRules reads the same numbers, so a hit works out the same as in this preview.', types: ['DamageRules', 'AttackContext', 'DamageBreakdown', 'CombatRules', 'OptionalRules'], guide: 2 },
  terrain: { text: 'This editor writes terrain.json. In your game, MapData gives the terrain of each tile, and TerrainData its move cost and whether a unit can enter.', types: ['TerrainData', 'MapData', 'TerrainWriter'], guide: 4 },
  portraits: { text: 'This editor writes portraits.json. In your game, PortraitData holds each portrait, and SpriteLoader loads its pictures.', types: ['PortraitData', 'SpriteLoader', 'PortraitWriter'], guide: 1 },
  settings: { text: 'The game set part of Settings is saved in gameset.json. In your game, GameDatabase loads a game set by its ID, and DataPaths holds the names of its data files.', types: ['GameDatabase', 'DataPaths', 'GameSetIndex'], guide: 1 },
};
/** The Editors pages of a type, for "Made in the editor". */
export const editorsOf = (type: string) => Object.keys(USE_IT).filter((k) => USE_IT[k].types.includes(type));
