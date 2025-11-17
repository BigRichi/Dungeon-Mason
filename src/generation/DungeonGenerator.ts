import { GeneratedLevel, LevelMetadata } from '../types/GeneratedLevel';
import { GenerationProfile } from '../types/GenerationParams';
import { StyleDefinition } from '../types/StyleDefinition';
import { SeededRandom } from './SeededRandom';
import { RoomGraphBuilder } from './RoomGraphBuilder';
import { RoomGeometryGenerator } from './RoomGeometryGenerator';
import { CorridorCarver } from './CorridorCarver';
import { DetailPlacer } from './DetailPlacer';
import { LayoutValidator } from './LayoutValidator';
import { PRESET_STYLES } from '../styles/PresetStyles';

export class DungeonGenerator {
  private rng: SeededRandom;
  private graphBuilder: RoomGraphBuilder;
  private geometryGenerator: RoomGeometryGenerator;
  private corridorCarver: CorridorCarver;
  private detailPlacer: DetailPlacer;
  private validator: LayoutValidator;
  private maxRetries = 3;

  constructor(seed: string) {
    this.rng = new SeededRandom(seed);
    this.graphBuilder = new RoomGraphBuilder();
    this.geometryGenerator = new RoomGeometryGenerator();
    this.corridorCarver = new CorridorCarver();
    this.detailPlacer = new DetailPlacer();
    this.validator = new LayoutValidator();
  }

  async generate(
    profile: GenerationProfile,
    onProgress?: (percent: number) => void
  ): Promise<GeneratedLevel> {
    return this.generateWithRetry(profile, onProgress, 0);
  }

  private async generateWithRetry(
    profile: GenerationProfile,
    onProgress: ((percent: number) => void) | undefined,
    attempt: number
  ): Promise<GeneratedLevel> {
    const startTime = performance.now();

    // Load style
    const style = this.loadStyle(profile.styleId);

    // Phase 1: Macro layout (room graph) - 30%
    onProgress?.(0);
    const graph = this.graphBuilder.buildGraph(profile.params, style, this.rng);
    onProgress?.(30);

    // Phase 2: Room geometry - 60%
    const rooms = this.geometryGenerator.generateRooms(graph, style, this.rng);
    onProgress?.(60);

    // Phase 3: Corridors & loops - 80%
    const corridors = this.corridorCarver.carveCorridors(
      graph,
      rooms,
      style,
      this.rng
    );
    onProgress?.(80);

    // Phase 4: Details (doors, props, markers) - 95%
    const { doors, markers } = this.detailPlacer.placeDetails(
      rooms,
      corridors,
      graph,
      style,
      profile.params,
      this.rng
    );
    onProgress?.(95);

    // Phase 5: Validation - 100%
    const validation = this.validator.validate(
      graph,
      rooms,
      corridors,
      doors,
      profile.params
    );

    if (!validation.isValid) {
      console.warn(
        `Validation failed (attempt ${attempt + 1}/${this.maxRetries}):`,
        validation.issues
      );

      if (attempt < this.maxRetries - 1) {
        // Retry with modified seed
        this.rng = new SeededRandom(this.rng.initialSeed + '_retry_' + attempt);
        return this.generateWithRetry(profile, onProgress, attempt + 1);
      } else {
        console.error('Max retries reached, returning invalid level');
      }
    }

    onProgress?.(100);

    const level: GeneratedLevel = {
      id: this.generateUUID(),
      seed: this.rng.initialSeed,
      profile,
      timestamp: new Date().toISOString(),
      rooms,
      corridors,
      doors,
      markers,
      metadata: this.computeMetadata(graph, rooms, corridors, validation, startTime),
      graph
    };

    return level;
  }

  private loadStyle(styleId: string): StyleDefinition {
    const style = PRESET_STYLES[styleId];
    if (!style) {
      throw new Error(`Style not found: ${styleId}`);
    }
    return style;
  }

  private computeMetadata(
    graph: any,
    rooms: any[],
    corridors: any[],
    validation: any,
    startTime: number
  ): LevelMetadata {
    const endTime = performance.now();

    // Calculate total area
    const totalArea = rooms.reduce((sum, room) => {
      return sum + room.dimensions.width * room.dimensions.height;
    }, 0);

    return {
      totalRooms: rooms.length,
      totalCorridors: corridors.length,
      totalArea,
      avgPathLength: validation.metrics.avgPathLength,
      deadEndCount: validation.metrics.deadEndCount,
      loopCount: graph.edges.filter((e: any) => e.isLoop).length,
      criticalPathLength: validation.metrics.criticalPathLength,
      generationTimeMs: Math.round(endTime - startTime)
    };
  }

  private generateUUID(): string {
    return 'level_' + Math.random().toString(36).substr(2, 9);
  }
}
