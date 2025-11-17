import { Room } from './Room';
import { Corridor } from './Corridor';
import { Door } from './Door';
import { Marker } from './Marker';
import { RoomGraph } from './RoomGraph';
import { GenerationProfile } from './GenerationParams';

export interface GeneratedLevel {
  id: string;
  seed: string;
  profile: GenerationProfile;
  timestamp: string;

  rooms: Room[];
  corridors: Corridor[];
  doors: Door[];
  markers: Marker[];

  metadata: LevelMetadata;
  graph: RoomGraph;
}

export interface LevelMetadata {
  totalRooms: number;
  totalCorridors: number;
  totalArea: number;
  avgPathLength: number;
  deadEndCount: number;
  loopCount: number;
  criticalPathLength: number;
  generationTimeMs: number;
}
