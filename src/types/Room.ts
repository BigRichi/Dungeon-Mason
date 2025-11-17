import { Vector2, Bounds2D, Dimensions } from './common';

export type RoomType =
  | 'start'
  | 'boss'
  | 'treasure'
  | 'connector'
  | 'ambush'
  | 'rest'
  | 'puzzle'
  | 'secret'
  | 'lore';

export type RoomShape =
  | 'rectangular'
  | 'circular'
  | 'cross'
  | 'basilica_cross'
  | 'cruciform'
  | 'apse'
  | 'hexagonal'
  | 'l_shaped';

export interface Room {
  id: string;
  type: RoomType;
  shape: RoomShape;

  // Spatial data
  position: Vector2;
  bounds: Bounds2D;
  dimensions: Dimensions;
  rotation: number;

  // Connectivity
  connectedRoomIds: string[];
  doorIds: string[];

  // Metadata
  tags: string[];
  pathDistanceFromStart: number;
  onCriticalPath: boolean;

  // Style-specific data
  styleData: RoomStyleData;
}

export interface RoomStyleData {
  wallMaterial: string;
  floorMaterial: string;
  ceilingHeight: number;

  columns?: ColumnPlacement[];
  arches?: ArchPlacement[];
  props?: PropPlacement[];
}

export interface ColumnPlacement {
  position: Vector2;
  type: string;
}

export interface ArchPlacement {
  startPos: Vector2;
  endPos: Vector2;
  archType: string;
}

export interface PropPlacement {
  position: Vector2;
  propType: string;
  rotation: number;
  scale?: number;
}
