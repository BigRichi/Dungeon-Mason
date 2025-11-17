import { StyleId, StyleDefinition } from './StyleDefinition';

export interface GenerationParams {
  // Size constraints
  sizeTarget: 'small' | 'medium' | 'large';
  roomCountRange: [number, number];

  // Graph topology
  branchingFactor: number;
  loopFrequency: number;
  deadEndTrimming: number;

  // Special rooms
  bossRoom: boolean;
  bossRoomMinDepth: number;
  treasureRooms: number;
  secretRooms: number;
  restRooms: number;
  puzzleRooms: number;
  loreRooms: number;

  // Locks & keys
  lockedDoors: number;
  keyDistribution: 'linear' | 'clustered' | 'random';

  // Difficulty curve
  difficultyProgression: 'linear' | 'exponential' | 'plateau';
  encounterSpacing: number;
  hazardFrequency: number;

  // Style overrides
  styleOverrides?: Partial<StyleDefinition>;

  // Export options
  generateGrid: boolean;
  gridCellSize: number;
}

export interface GenerationProfile {
  id: string;
  name: string;
  version: string;
  versionLabel?: string;
  parentVersion?: string;

  styleId: StyleId;
  params: GenerationParams;

  createdAt: string;
  updatedAt: string;
}
