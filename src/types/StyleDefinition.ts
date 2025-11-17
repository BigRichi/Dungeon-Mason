import { RoomShape } from './Room';

export type StyleId = string;

export interface StyleDefinition {
  id: StyleId;
  name: string;
  description?: string;

  geometricRules: GeometricRules;
  materialTags: string[];
  propCategories: Record<string, number>;
  layoutBiases: LayoutBiases;
}

export interface GeometricRules {
  roomHeightRange: [number, number];
  columnSpacing: number;
  archType: 'rounded' | 'pointed' | 'angular' | 'none';
  wallThickness: number;
  preferredShapes: RoomShape[];
}

export interface LayoutBiases {
  corridorWidthMultiplier: number;
  symmetryPreference: number;
  openCourtyardChance?: number;
  verticalEmphasis?: boolean;
  modularGrid?: boolean;
  airlock_frequency?: number;
}
