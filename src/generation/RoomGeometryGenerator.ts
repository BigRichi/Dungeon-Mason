import { Room, RoomShape, RoomType, RoomStyleData } from '../types/Room';
import { RoomGraph } from '../types/RoomGraph';
import { StyleDefinition } from '../types/StyleDefinition';
import { SeededRandom } from './SeededRandom';
import { Vector2, Bounds2D, Dimensions } from '../types/common';

export class RoomGeometryGenerator {
  generateRooms(
    graph: RoomGraph,
    style: StyleDefinition,
    rng: SeededRandom
  ): Room[] {
    const rooms: Room[] = [];
    const SCALE = 20; // Scale graph positions to world space

    for (const node of graph.nodes) {
      // Select shape based on style preferences and room type
      const shape = this.selectShape(node.type, style, rng);

      // Determine dimensions
      const dimensions = this.generateDimensions(shape, node.type, style, rng);

      // Calculate world position (scaled from graph)
      const position = {
        x: node.position.x * SCALE,
        y: node.position.y * SCALE
      };

      // Generate architectural details
      const styleData = this.generateStyleData(shape, dimensions, style, rng);

      const room: Room = {
        id: node.id,
        type: node.type,
        shape,
        position,
        bounds: this.calculateBounds(position, dimensions, shape),
        dimensions,
        rotation: 0,
        connectedRoomIds: graph.edges
          .filter(e => e.fromNodeId === node.id || e.toNodeId === node.id)
          .map(e => (e.fromNodeId === node.id ? e.toNodeId : e.fromNodeId)),
        doorIds: [],
        tags: [],
        pathDistanceFromStart: node.depth,
        onCriticalPath: node.onCriticalPath || false,
        styleData
      };

      rooms.push(room);
    }

    // Collision resolution (push overlapping rooms apart)
    this.resolveCollisions(rooms, rng);

    return rooms;
  }

  private selectShape(
    type: RoomType,
    style: StyleDefinition,
    rng: SeededRandom
  ): RoomShape {
    const preferred = style.geometricRules.preferredShapes;

    // Special room type overrides
    if (type === 'boss') {
      // Boss rooms prefer large, dramatic shapes
      const bossShapes: RoomShape[] = ['basilica_cross', 'cruciform', 'circular'];
      const candidates = bossShapes.filter(s => preferred.includes(s));
      return candidates.length > 0 ? rng.choice(candidates) : rng.choice(preferred);
    }

    if (type === 'secret') {
      // Secret rooms tend to be smaller, simpler
      return rng.choice(['rectangular', 'circular']);
    }

    // Default: pick from style preferences
    return rng.choice(preferred);
  }

  private generateDimensions(
    shape: RoomShape,
    type: RoomType,
    style: StyleDefinition,
    rng: SeededRandom
  ): Dimensions {
    // Base dimensions depend on room type
    let baseWidth: number, baseHeight: number;

    switch (type) {
      case 'start':
        baseWidth = rng.nextFloat(8, 12);
        baseHeight = rng.nextFloat(8, 12);
        break;
      case 'boss':
        baseWidth = rng.nextFloat(15, 25);
        baseHeight = rng.nextFloat(15, 25);
        break;
      case 'treasure':
        baseWidth = rng.nextFloat(6, 10);
        baseHeight = rng.nextFloat(6, 10);
        break;
      case 'secret':
        baseWidth = rng.nextFloat(4, 7);
        baseHeight = rng.nextFloat(4, 7);
        break;
      default:
        baseWidth = rng.nextFloat(6, 14);
        baseHeight = rng.nextFloat(6, 14);
    }

    // Adjust for shape
    if (shape === 'basilica_cross' || shape === 'cruciform') {
      // Elongate one dimension
      if (rng.chance(0.5)) {
        baseWidth *= 1.5;
      } else {
        baseHeight *= 1.5;
      }
    }

    // Apply style biases
    if (style.layoutBiases.symmetryPreference > 0.5) {
      // Symmetric rooms tend to be square-ish
      const avg = (baseWidth + baseHeight) / 2;
      baseWidth = avg;
      baseHeight = avg;
    }

    if (style.layoutBiases.modularGrid) {
      // Snap to grid (Sci-Fi)
      const GRID_SIZE = 4;
      baseWidth = Math.round(baseWidth / GRID_SIZE) * GRID_SIZE;
      baseHeight = Math.round(baseHeight / GRID_SIZE) * GRID_SIZE;
    }

    return { width: baseWidth, height: baseHeight };
  }

  private generateStyleData(
    _shape: RoomShape,
    dimensions: Dimensions,
    style: StyleDefinition,
    rng: SeededRandom
  ): RoomStyleData {
    const data: RoomStyleData = {
      wallMaterial: rng.choice(style.materialTags),
      floorMaterial: rng.choice(style.materialTags),
      ceilingHeight: rng.nextFloat(
        style.geometricRules.roomHeightRange[0],
        style.geometricRules.roomHeightRange[1]
      ),
      columns: [],
      arches: [],
      props: []
    };

    // Place columns (if style uses them)
    if (
      style.geometricRules.columnSpacing > 0 &&
      dimensions.width >= style.geometricRules.columnSpacing * 2
    ) {
      const colSpacing = style.geometricRules.columnSpacing;
      const colType =
        Object.keys(style.propCategories).find(k => k.startsWith('column_')) ||
        'column_generic';

      for (
        let x = -dimensions.width / 2 + colSpacing;
        x < dimensions.width / 2;
        x += colSpacing
      ) {
        for (
          let y = -dimensions.height / 2 + colSpacing;
          y < dimensions.height / 2;
          y += colSpacing
        ) {
          // Don't place columns too close to center (leave room for player)
          if (Math.abs(x) < 2 && Math.abs(y) < 2) continue;

          data.columns!.push({
            position: { x, y },
            type: colType
          });
        }
      }
    }

    // Place props based on propCategories frequencies
    for (const [propType, frequency] of Object.entries(style.propCategories)) {
      if (propType.startsWith('column_')) continue; // Already handled

      if (rng.chance(frequency)) {
        // Place prop at random position in room (avoiding center)
        const angle = rng.nextFloat(0, Math.PI * 2);
        const radius = rng.nextFloat(dimensions.width * 0.3, dimensions.width * 0.45);

        data.props!.push({
          position: {
            x: Math.cos(angle) * radius,
            y: Math.sin(angle) * radius
          },
          propType,
          rotation: rng.nextFloat(0, 360),
          scale: rng.nextFloat(0.8, 1.2)
        });
      }
    }

    return data;
  }

  private calculateBounds(
    position: Vector2,
    dimensions: Dimensions,
    _shape: RoomShape
  ): Bounds2D {
    // Simplified: use bounding box (ignore complex shapes for now)
    return {
      min: {
        x: position.x - dimensions.width / 2,
        y: position.y - dimensions.height / 2
      },
      max: {
        x: position.x + dimensions.width / 2,
        y: position.y + dimensions.height / 2
      }
    };
  }

  private resolveCollisions(rooms: Room[], _rng: SeededRandom): void {
    const MAX_ITERATIONS = 20;
    const PUSH_FORCE = 1.5;

    for (let iter = 0; iter < MAX_ITERATIONS; iter++) {
      let collisionFound = false;

      for (let i = 0; i < rooms.length; i++) {
        for (let j = i + 1; j < rooms.length; j++) {
          const r1 = rooms[i],
            r2 = rooms[j];

          // Check AABB overlap
          if (this.boundsOverlap(r1.bounds, r2.bounds)) {
            collisionFound = true;

            // Push apart along vector between centers
            const dx = r2.position.x - r1.position.x;
            const dy = r2.position.y - r1.position.y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 0.1;

            const pushX = (dx / dist) * PUSH_FORCE;
            const pushY = (dy / dist) * PUSH_FORCE;

            r1.position.x -= pushX;
            r1.position.y -= pushY;
            r2.position.x += pushX;
            r2.position.y += pushY;

            // Update bounds
            r1.bounds = this.calculateBounds(r1.position, r1.dimensions, r1.shape);
            r2.bounds = this.calculateBounds(r2.position, r2.dimensions, r2.shape);
          }
        }
      }

      if (!collisionFound) break;
    }
  }

  private boundsOverlap(b1: Bounds2D, b2: Bounds2D): boolean {
    return !(
      b1.max.x < b2.min.x ||
      b1.min.x > b2.max.x ||
      b1.max.y < b2.min.y ||
      b1.min.y > b2.max.y
    );
  }
}
