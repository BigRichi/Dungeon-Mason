import { GeneratedLevel } from '../types/GeneratedLevel';
import { ExportFile } from './UnityExporter';

export interface GodotExportOptions {
  includeSceneBindings: boolean;
}

export class GodotExporter {
  export(level: GeneratedLevel, options: GodotExportOptions): ExportFile[] {
    const files: ExportFile[] = [];

    // Main JSON export (same structure as Unity)
    const mainJson = {
      levelId: level.id,
      seed: level.seed,
      timestamp: level.timestamp,
      metadata: level.metadata,
      rooms: level.rooms.map(room => ({
        id: room.id,
        type: room.type,
        shape: room.shape,
        position: room.position,
        dimensions: room.dimensions,
        rotation: room.rotation,
        connectedRoomIds: room.connectedRoomIds,
        doorIds: room.doorIds,
        tags: room.tags,
        pathDistanceFromStart: room.pathDistanceFromStart,
        onCriticalPath: room.onCriticalPath,
        styleData: room.styleData
      })),
      corridors: level.corridors,
      doors: level.doors,
      markers: level.markers
    };

    files.push({
      name: `${level.id}.json`,
      content: JSON.stringify(mainJson, null, 2)
    });

    // Godot metadata
    if (options.includeSceneBindings) {
      const godotMeta = this.buildGodotMetadata(level);
      files.push({
        name: `${level.id}_godot_meta.json`,
        content: JSON.stringify(godotMeta, null, 2)
      });
    }

    return files;
  }

  private buildGodotMetadata(level: GeneratedLevel): any {
    const roomTypes = [...new Set(level.rooms.map(r => r.type))];

    return {
      levelId: level.id,
      importInstructions: {
        description: 'Import this level into Godot using the DungeonMasonImporter script',
        steps: [
          'Copy JSON files to res://levels/imported/',
          'Run the DungeonMasonImporter.gd script',
          'Configure scene bindings in the script',
          'The level will be instantiated in your scene tree'
        ]
      },
      sceneBindings: {
        rooms: roomTypes.reduce((acc, type) => {
          acc[type] = `res://scenes/rooms/${type}_room.tscn`;
          return acc;
        }, {} as Record<string, string>),
        corridors: {
          default: 'res://scenes/corridors/corridor.tscn'
        },
        doors: {
          open: 'res://scenes/doors/open_door.tscn',
          locked: 'res://scenes/doors/locked_door.tscn',
          secret: 'res://scenes/doors/secret_door.tscn'
        },
        markers: {
          enemy_spawn: 'res://scenes/markers/enemy_spawn.tscn',
          loot_chest: 'res://scenes/markers/loot_chest.tscn',
          environmental_hazard: 'res://scenes/markers/hazard.tscn'
        }
      }
    };
  }
}
