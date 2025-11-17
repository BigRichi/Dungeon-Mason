import { Vector2 } from './common';
import { RoomType } from './Room';

export interface RoomGraph {
  nodes: RoomNode[];
  edges: RoomEdge[];

  startNodeId: string;
  bossNodeId?: string;
  treasureNodeIds: string[];
  secretNodeIds: string[];
}

export interface RoomNode {
  id: string;
  type: RoomType;
  position: Vector2;

  // Graph properties
  degree: number;
  depth: number;
  onCriticalPath?: boolean;
}

export interface RoomEdge {
  id: string;
  fromNodeId: string;
  toNodeId: string;

  // Edge properties
  isMainPath: boolean;
  isLoop: boolean;

  difficulty?: number;
}
