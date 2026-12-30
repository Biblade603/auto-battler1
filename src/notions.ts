/** Core game notions for auto‑battler characters. */
export interface Armor {
  /** Percentage reduction of physical damage (0‑100). */
  reduction: number;
}

export interface MagicResist {
  /** Percentage reduction of magic damage (0‑100). */
  reduction: number;
}

export interface AttackDamage {
  /** Base physical damage dealt per hit. */
  base: number;
}

export interface Health {
  /** Starting health points. */
  base: number;
}

/**
 * Reduce incoming physical damage by the target's armor.
 * Formula: damage * 100 / (100 + armor.reduction)
 */
export function physicalDamageReduction(
  damage: number,
  armor: Armor
): number {
  return Math.max(0, damage * 100) / (100 + armor.reduction);
}

/**
 * Reduce incoming magic damage by the target's magic resist.
 * Formula: damage * 100 / (100 + magicResist.reduction)
 */
export function magicDamageReduction(
  damage: number,
  magicResist: MagicResist
): number {
  return Math.max(0, damage * 100) / (100 + magicResist.reduction);
}
