import { Door } from '../types/Door';
import { Marker } from '../types/Marker';
import { Room } from '../types/Room';
import { Corridor } from '../types/Corridor';
import { RoomGraph } from '../types/RoomGraph';
import { StyleDefinition } from '../types/StyleDefinition';
import { GenerationParams } from '../types/GenerationParams';
import { SeededRandom } from './SeededRandom';
import { Vector2 } from '../types/common';

export class DetailPlacer {
  placeDetails(
    rooms: Room[],
    corridors: Corridor[],
    graph: RoomGraph,
    _style: StyleDefinition,
    params: GenerationParams,
    rng: SeededRandom
  ): { doors: Door[]; markers: Marker[] } {
    const doors: Door[] = [];
    const markers: Marker[] = [];

    // 1. Place doors at corridor endpoints
    for (const corridor of corridors) {
      const fromRoom = rooms.find(r => r.id === corridor.fromRoomId)!;
      const toRoom = rooms.find(r => r.id === corridor.toRoomId)!;

      // Door at corridor start
      const door1 = this.createDoor(corridor.path[0], fromRoom, toRoom, rng);
      doors.push(door1);
      corridor.doorIds.push(door1.id);
      fromRoom.doorIds.push(door1.id);

      // Door at corridor end
      const door2 = this.createDoor(
        corridor.path[corridor.path.length - 1],
        toRoom,
        fromRoom,
        rng
      );
      doors.push(door2);
      corridor.doorIds.push(door2.id);
      toRoom.doorIds.push(door2.id);
    }

    // 2. Lock doors (if params specify locked doors)
    if (params.lockedDoors > 0) {
      this.assignLockedDoors(doors, rooms, graph, params, rng);
    }

    // 3. Place enemy spawn markers
    const encounterRooms = this.selectEncounterRooms(rooms, params, rng);
    for (const room of encounterRooms) {
      const count = rng.nextInt(1, 3);
      for (let i = 0; i < count; i++) {
        markers.push({
          id: `marker_enemy_${markers.length}`,
          type: 'enemy_spawn',
          position: this.randomRoomPosition(room, rng),
          parentRoomId: room.id,
          tags: [],
          data: { difficulty: this.calculateEncounterDifficulty(room, params) }
        });
      }
    }

    // 4. Place loot markers (in treasure rooms + some others)
    const treasureRooms = rooms.filter(r => r.type === 'treasure');
    for (const room of treasureRooms) {
      markers.push({
        id: `marker_loot_${markers.length}`,
        type: 'loot_chest',
        position: this.randomRoomPosition(room, rng),
        parentRoomId: room.id,
        tags: ['treasure'],
        data: { tier: 'high' }
      });
    }

    // Occasional loot in other rooms
    const otherRooms = rooms.filter(
      r => r.type === 'connector' && rng.chance(0.2)
    );
    for (const room of otherRooms) {
      markers.push({
        id: `marker_loot_${markers.length}`,
        type: 'loot_chest',
        position: this.randomRoomPosition(room, rng),
        parentRoomId: room.id,
        tags: [],
        data: { tier: 'low' }
      });
    }

    // 5. Environmental hazards (in ambush rooms)
    const ambushRooms = rooms.filter(r => r.type === 'ambush');
    for (const room of ambushRooms) {
      if (rng.chance(params.hazardFrequency)) {
        markers.push({
          id: `marker_hazard_${markers.length}`,
          type: 'environmental_hazard',
          position: this.randomRoomPosition(room, rng),
          parentRoomId: room.id,
          tags: [],
          data: {
            hazardType: rng.choice(['spike_trap', 'fire_grate', 'poison_gas'])
          }
        });
      }
    }

    return { doors, markers };
  }

  private createDoor(
    position: Vector2,
    room1: Room,
    room2: Room,
    _rng: SeededRandom
  ): Door {
    // Calculate rotation (perpendicular to corridor direction)
    const dx = room2.position.x - room1.position.x;
    const dy = room2.position.y - room1.position.y;
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);

    return {
      id: `door_${Math.random().toString(36).substr(2, 9)}`,
      position,
      rotation: angle + 90, // Perpendicular
      state: 'open',
      connectsRooms: [room1.id, room2.id],
      tags: []
    };
  }

  private assignLockedDoors(
    doors: Door[],
    rooms: Room[],
    _graph: RoomGraph,
    params: GenerationParams,
    rng: SeededRandom
  ): void {
    // Strategy: lock doors that block progress on critical path
    const criticalPathDoors = doors.filter(d => {
      const room1 = rooms.find(r => r.id === d.connectsRooms[0])!;
      const room2 = rooms.find(r => r.id === d.connectsRooms[1])!;
      return room1.onCriticalPath && room2.onCriticalPath;
    });

    // Lock subset of these
    const toLock = rng
      .shuffle([...criticalPathDoors])
      .slice(0, Math.min(params.lockedDoors, criticalPathDoors.length));

    for (let i = 0; i < toLock.length; i++) {
      toLock[i].state = 'locked';
      toLock[i].keyId = `key_${i}`;
      toLock[i].tags.push('locked');
    }
  }

  private selectEncounterRooms(
    rooms: Room[],
    params: GenerationParams,
    _rng: SeededRandom
  ): Room[] {
    const candidates = rooms.filter(
      r => r.type === 'connector' || r.type === 'ambush'
    );

    // Select based on encounterSpacing
    const selected: Room[] = [];
    let lastEncounterDepth = -999;

    // Sort by path distance
    const sorted = [...candidates].sort(
      (a, b) => a.pathDistanceFromStart - b.pathDistanceFromStart
    );

    for (const room of sorted) {
      if (
        room.pathDistanceFromStart - lastEncounterDepth >=
        params.encounterSpacing
      ) {
        selected.push(room);
        lastEncounterDepth = room.pathDistanceFromStart;
      }
    }

    return selected;
  }

  private randomRoomPosition(room: Room, rng: SeededRandom): Vector2 {
    // Random position within room bounds, avoiding exact center
    const halfW = room.dimensions.width / 2;
    const halfH = room.dimensions.height / 2;

    return {
      x: room.position.x + rng.nextFloat(-halfW * 0.6, halfW * 0.6),
      y: room.position.y + rng.nextFloat(-halfH * 0.6, halfH * 0.6)
    };
  }

  private calculateEncounterDifficulty(
    room: Room,
    params: GenerationParams
  ): number {
    // Difficulty scales with depth based on params.difficultyProgression
    const normalizedDepth = room.pathDistanceFromStart / 20; // Assume max depth ~20

    switch (params.difficultyProgression) {
      case 'linear':
        return normalizedDepth;
      case 'exponential':
        return Math.pow(normalizedDepth, 1.5);
      case 'plateau':
        return Math.min(normalizedDepth * 1.5, 0.8);
      default:
        return normalizedDepth;
    }
  }
}
