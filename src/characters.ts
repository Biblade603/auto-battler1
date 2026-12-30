import { Armor, MagicResist, AttackDamage, Health, physicalDamageReduction, magicDamageReduction } from './notions';

/**
 * Mage: high magic damage, low physical armor.
 */
export const mage = {
  name: 'Mage',
  health: { base: 80 },
  armor: { reduction: 5 },           // low physical damage reduction
  magicResist: { reduction: 15 },   // a bit tougher vs magic
  attack: { base: 25 },              // physical attack value (used as generic)
};

/**
 * Fighter: high physical durability, higher armor.
 */
export const fighter = {
  name: 'Fighter',
  health: { base: 120 },
  armor: { reduction: 20 },          // better at reducing physical damage
  magicResist: { reduction: 10 },   // modest magic resistance
  attack: { base: 30 },              // stronger physical hit
};

/**
 * Helper to compute damage after reductions.
 */
export function computeDamageAfterReductions(
  damage: number,
  defender: typeof mage | typeof fighter
): { afterArmor: number; afterMagic: number } {
  const afterArmor = physicalDamageReduction(damage, defender.armor);
  const afterMagic = magicDamageReduction(damage, defender.magicResist);
  return { afterArmor, afterMagic };
}
