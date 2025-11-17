import { GeneratedLevel } from '../types/GeneratedLevel';

export interface ExportFile {
  name: string;
  content: string;
}

export interface UnityExportOptions {
  includePrefabMappings: boolean;
  includeMaterialTags: boolean;
}

export class UnityExporter {
  export(level: GeneratedLevel, options: UnityExportOptions): ExportFile[] {
    const files: ExportFile[] = [];

    // Main JSON export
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
      corridors: level.corridors.map(corridor => ({
        id: corridor.id,
        fromRoomId: corridor.fromRoomId,
        toRoomId: corridor.toRoomId,
        path: corridor.path,
        width: corridor.width,
        doorIds: corridor.doorIds,
        tags: corridor.tags,
        styleData: corridor.styleData
      })),
      doors: level.doors.map(door => ({
        id: door.id,
        position: door.position,
        rotation: door.rotation,
        state: door.state,
        keyId: door.keyId,
        connectsRooms: door.connectsRooms,
        tags: door.tags
      })),
      markers: level.markers.map(marker => ({
        id: marker.id,
        type: marker.type,
        position: marker.position,
        data: marker.data,
        parentRoomId: marker.parentRoomId,
        parentCorridorId: marker.parentCorridorId,
        tags: marker.tags
      }))
    };

    files.push({
      name: `${level.id}.json`,
      content: JSON.stringify(mainJson, null, 2)
    });

    // Unity metadata (prefab bindings, material mappings)
    if (options.includePrefabMappings || options.includeMaterialTags) {
      const unityMeta = this.buildUnityMetadata(level, options);
      files.push({
        name: `${level.id}_unity_meta.json`,
        content: JSON.stringify(unityMeta, null, 2)
      });
    }

    return files;
  }

  private buildUnityMetadata(
    level: GeneratedLevel,
    options: UnityExportOptions
  ): any {
    const meta: any = {
      levelId: level.id,
      importInstructions: {
        description: 'Import this level into Unity using the DungeonMasonImporter script',
        steps: [
          'Copy JSON files to Assets/Levels/Imported/',
          'Open DungeonMason > Import Level',
          'Select the main JSON file',
          'Configure prefab and material bindings',
          'Click Import'
        ]
      }
    };

    if (options.includePrefabMappings) {
      // Collect unique room types
      const roomTypes = [...new Set(level.rooms.map(r => r.type))];

      meta.prefabBindings = {
        rooms: roomTypes.reduce((acc, type) => {
          acc[type] = `Prefabs/Rooms/${type.charAt(0).toUpperCase() + type.slice(1)}Room`;
          return acc;
        }, {} as Record<string, string>),
        corridors: {
          default: 'Prefabs/Corridors/DefaultCorridor'
        },
        doors: {
          open: 'Prefabs/Doors/OpenDoor',
          locked: 'Prefabs/Doors/LockedDoor',
          secret: 'Prefabs/Doors/SecretDoor'
        },
        markers: {
          enemy_spawn: 'Prefabs/Markers/EnemySpawn',
          loot_chest: 'Prefabs/Markers/LootChest',
          environmental_hazard: 'Prefabs/Markers/Hazard'
        }
      };
    }

    if (options.includeMaterialTags) {
      // Collect unique material tags
      const materialTags = new Set<string>();
      level.rooms.forEach(room => {
        materialTags.add(room.styleData.wallMaterial);
        materialTags.add(room.styleData.floorMaterial);
      });
      level.corridors.forEach(corridor => {
        materialTags.add(corridor.styleData.wallMaterial);
        materialTags.add(corridor.styleData.floorMaterial);
      });

      meta.materialMappings = Array.from(materialTags).reduce((acc, tag) => {
        acc[tag] = `Materials/${tag.charAt(0).toUpperCase() + tag.slice(1)}`;
        return acc;
      }, {} as Record<string, string>);
    }

    return meta;
  }
}
