// Common types used across the application

export interface Vector2 {
  x: number;
  y: number;
}

export interface Bounds2D {
  min: Vector2;
  max: Vector2;
}

export interface Dimensions {
  width: number;
  height: number;
  depth?: number; // For 3D layouts (Phase 2)
}
