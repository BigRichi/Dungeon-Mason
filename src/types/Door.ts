import { Vector2 } from './common';

export type DoorState = 'open' | 'locked' | 'secret';

export interface Door {
  id: string;
  position: Vector2;
  rotation: number;

  state: DoorState;
  keyId?: string;

  // Connected rooms/corridors
  connectsRooms: [string, string];

  // Metadata
  tags: string[];
}
