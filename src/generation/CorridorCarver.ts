import { Corridor } from '../types/Corridor';
import { Room } from '../types/Room';
import { RoomGraph, RoomEdge } from '../types/RoomGraph';
import { StyleDefinition } from '../types/StyleDefinition';
import { SeededRandom } from './SeededRandom';
import { Vector2 } from '../types/common';

export class CorridorCarver {
  carveCorridors(
    graph: RoomGraph,
    rooms: Room[],
    style: StyleDefinition,
    rng: SeededRandom
  ): Corridor[] {
    const corridors: Corridor[] = [];

    for (const edge of graph.edges) {
      const fromRoom = rooms.find(r => r.id === edge.fromNodeId)!;
      const toRoom = rooms.find(r => r.id === edge.toNodeId)!;

      // Determine corridor path
      const path = this.calculateCorridorPath(fromRoom, toRoom, rooms, rng);

      // Width based on style
      const baseWidth = 2.5;
      const width = baseWidth * style.layoutBiases.corridorWidthMultiplier;

      const corridor: Corridor = {
        id: `corridor_${fromRoom.id}_${toRoom.id}`,
        fromRoomId: fromRoom.id,
        toRoomId: toRoom.id,
        path,
        width,
        doorIds: [],
        tags: [],
        styleData: {
          wallMaterial: rng.choice(style.materialTags),
          floorMaterial: rng.choice(style.materialTags),
          lighting: this.selectLighting(edge, rng)
        }
      };

      corridors.push(corridor);
    }

    return corridors;
  }

  private calculateCorridorPath(
    from: Room,
    to: Room,
    _allRooms: Room[],
    rng: SeededRandom
  ): Vector2[] {
    // Simple case: direct L-shaped path
    const start = this.findRoomEdgePoint(from, to.position);
    const end = this.findRoomEdgePoint(to, from.position);

    // Build L-shaped path
    return this.buildLShapedPath(start, end, rng);
  }

  private buildLShapedPath(
    start: Vector2,
    end: Vector2,
    rng: SeededRandom
  ): Vector2[] {
    // L-shape: either go horizontal-first or vertical-first (random choice)
    const horizontalFirst = rng.chance(0.5);

    if (horizontalFirst) {
      return [start, { x: end.x, y: start.y }, end];
    } else {
      return [start, { x: start.x, y: end.y }, end];
    }
  }

  private findRoomEdgePoint(room: Room, targetPos: Vector2): Vector2 {
    // Find point on room perimeter closest to target
    const center = room.position;
    const dx = targetPos.x - center.x;
    const dy = targetPos.y - center.y;

    // Clamp to room bounds
    const halfW = room.dimensions.width / 2;
    const halfH = room.dimensions.height / 2;

    const clampedX = Math.max(-halfW, Math.min(halfW, dx));
    const clampedY = Math.max(-halfH, Math.min(halfH, dy));

    return { x: center.x + clampedX, y: center.y + clampedY };
  }

  private selectLighting(
    edge: RoomEdge,
    rng: SeededRandom
  ): 'bright' | 'dim' | 'dark' {
    if (edge.isMainPath) {
      // Main path: mostly bright
      return rng.chance(0.8) ? 'bright' : 'dim';
    } else {
      // Side paths: varied
      const r = rng.next();
      if (r < 0.3) return 'bright';
      if (r < 0.7) return 'dim';
      return 'dark';
    }
  }
}
