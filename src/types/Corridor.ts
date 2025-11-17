import { Vector2 } from './common';

export interface Corridor {
  id: string;
  fromRoomId: string;
  toRoomId: string;

  // Geometry
  path: Vector2[];
  width: number;

  // Doors at endpoints
  doorIds: string[];

  // Metadata
  tags: string[];
  styleData: CorridorStyleData;
}

export interface CorridorStyleData {
  wallMaterial: string;
  floorMaterial: string;
  lighting: 'bright' | 'dim' | 'dark';
}
