// Shared type for petal items in build slots and inventory
import type { Rarity } from './constants';

export interface SlotItem {
  name: string;       // petal name key  (e.g. "basic", "blood_stinger")
  file: string;       // SVG filename for icon display
  count?: number;     // one slot represents one type×rarity stack
  damage: number;
  heal: number;       // player HP healed per hit (0 for non-healing petals)
  health: number;     // petal durability (HP before it breaks)
  reload: number;     // retract/reload time in seconds
  radius: number;
  rarity: Rarity;
  rendererId?: number;                             // canvas renderer ID
  specialStats?: Record<string, number | string | boolean>;
}

export type DragSource = 'primary' | 'secondary' | 'inventory';

export interface DragInfo {
  source: DragSource;
  index: number;
  item: SlotItem;
}
