import { RoomGraph } from '../types/RoomGraph';
import { Room } from '../types/Room';
import { Corridor } from '../types/Corridor';
import { Door } from '../types/Door';
import { GenerationParams } from '../types/GenerationParams';
import { Bounds2D } from '../types/common';

export interface ValidationResult {
  isValid: boolean;
  issues: string[];
  metrics: ValidationMetrics;
}

export interface ValidationMetrics {
  reachableRooms: number;
  totalRooms: number;
  criticalPathLength: number;
  avgPathLength: number;
  deadEndCount: number;
}

export class LayoutValidator {
  validate(
    graph: RoomGraph,
    rooms: Room[],
    _corridors: Corridor[],
    doors: Door[],
    params: GenerationParams
  ): ValidationResult {
    const issues: string[] = [];

    // 1. Connectivity check
    const reachable = this.findReachableRooms(graph, graph.startNodeId);
    if (reachable.size !== rooms.length) {
      issues.push(`Only ${reachable.size}/${rooms.length} rooms reachable from start`);
    }

    // 2. Critical path check
    const bossNode = graph.nodes.find(n => n.type === 'boss');
    let criticalPathLength = 0;
    if (bossNode) {
      const pathExists = reachable.has(bossNode.id);
      if (!pathExists) {
        issues.push('Boss room not reachable from start');
      } else {
        criticalPathLength = this.computePathLength(
          graph,
          graph.startNodeId,
          bossNode.id
        );

        if (
          params.bossRoomMinDepth &&
          criticalPathLength < params.bossRoomMinDepth
        ) {
          issues.push(
            `Boss room too close: ${criticalPathLength} < ${params.bossRoomMinDepth}`
          );
        }
      }
    }

    // 3. Overlap check
    for (let i = 0; i < rooms.length; i++) {
      for (let j = i + 1; j < rooms.length; j++) {
        const overlap = this.calculateOverlapArea(rooms[i].bounds, rooms[j].bounds);
        if (overlap > 1.0) {
          issues.push(
            `Rooms ${rooms[i].id} and ${rooms[j].id} overlap by ${overlap.toFixed(2)} sq units`
          );
        }
      }
    }

    // 4. Metrics
    const avgPathLength = this.computeAveragePathLength(graph);
    const deadEndCount = rooms.filter(r => r.connectedRoomIds.length === 1).length;

    const metrics: ValidationMetrics = {
      reachableRooms: reachable.size,
      totalRooms: rooms.length,
      criticalPathLength,
      avgPathLength,
      deadEndCount
    };

    // 5. Locked door key check
    const lockedDoors = doors.filter(d => d.state === 'locked');
    for (const door of lockedDoors) {
      if (!door.keyId) {
        issues.push(`Locked door ${door.id} has no key assigned`);
      }
    }

    return {
      isValid: issues.length === 0,
      issues,
      metrics
    };
  }

  private findReachableRooms(graph: RoomGraph, startId: string): Set<string> {
    const visited = new Set<string>();
    const queue: string[] = [startId];

    while (queue.length > 0) {
      const current = queue.shift()!;
      if (visited.has(current)) continue;
      visited.add(current);

      const neighbors = graph.edges
        .filter(e => e.fromNodeId === current || e.toNodeId === current)
        .map(e => (e.fromNodeId === current ? e.toNodeId : e.fromNodeId));

      queue.push(...neighbors);
    }

    return visited;
  }

  private computePathLength(
    graph: RoomGraph,
    startId: string,
    endId: string
  ): number {
    // BFS to find shortest path length
    const queue: [string, number][] = [[startId, 0]];
    const visited = new Set<string>();

    while (queue.length > 0) {
      const [current, depth] = queue.shift()!;
      if (current === endId) return depth;
      if (visited.has(current)) continue;
      visited.add(current);

      const neighbors = graph.edges
        .filter(e => e.fromNodeId === current || e.toNodeId === current)
        .map(e => (e.fromNodeId === current ? e.toNodeId : e.fromNodeId));

      for (const neighbor of neighbors) {
        queue.push([neighbor, depth + 1]);
      }
    }

    return -1; // Path not found
  }

  private computeAveragePathLength(graph: RoomGraph): number {
    let totalDepth = 0;
    for (const node of graph.nodes) {
      totalDepth += node.depth;
    }
    return totalDepth / graph.nodes.length;
  }

  private calculateOverlapArea(b1: Bounds2D, b2: Bounds2D): number {
    const xOverlap = Math.max(
      0,
      Math.min(b1.max.x, b2.max.x) - Math.max(b1.min.x, b2.min.x)
    );
    const yOverlap = Math.max(
      0,
      Math.min(b1.max.y, b2.max.y) - Math.max(b1.min.y, b2.min.y)
    );
    return xOverlap * yOverlap;
  }
}
