import { Vector2 } from './common';

export type MarkerType =
  | 'enemy_spawn'
  | 'loot_chest'
  | 'environmental_hazard'
  | 'npc_spawn'
  | 'trigger_zone'
  | 'lore_item'
  | 'checkpoint';

export interface Marker {
  id: string;
  type: MarkerType;
  position: Vector2;

  // Optional data payload
  data?: Record<string, any>;

  // Associated room or corridor
  parentRoomId?: string;
  parentCorridorId?: string;

  tags: string[];
}
