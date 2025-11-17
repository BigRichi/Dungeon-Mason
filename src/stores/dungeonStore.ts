import { create } from 'zustand';
import { GeneratedLevel } from '../types/GeneratedLevel';
import { GenerationParams } from '../types/GenerationParams';
import { DungeonGenerator } from '../generation/DungeonGenerator';
import { PRESET_STYLES } from '../styles/PresetStyles';

interface DungeonStore {
  // Current level state
  currentLevel: GeneratedLevel | null;
  isGenerating: boolean;
  generationProgress: number;
  generationError: string | null;

  // Generation parameters
  styleId: string;
  seed: string;
  params: GenerationParams;

  // Actions
  setStyleId: (styleId: string) => void;
  setSeed: (seed: string) => void;
  updateParams: (updates: Partial<GenerationParams>) => void;
  generate: () => Promise<void>;
  randomizeSeed: () => void;
}

// Default generation parameters
const defaultParams: GenerationParams = {
  sizeTarget: 'medium',
  roomCountRange: [30, 60],
  branchingFactor: 1.8,
  loopFrequency: 0.35,
  deadEndTrimming: 0.3,
  bossRoom: true,
  bossRoomMinDepth: 15,
  treasureRooms: 3,
  secretRooms: 2,
  restRooms: 1,
  puzzleRooms: 0,
  loreRooms: 2,
  lockedDoors: 3,
  keyDistribution: 'linear',
  difficultyProgression: 'linear',
  encounterSpacing: 4,
  hazardFrequency: 0.3,
  generateGrid: false,
  gridCellSize: 1.0
};

export const useDungeonStore = create<DungeonStore>((set, get) => ({
  currentLevel: null,
  isGenerating: false,
  generationProgress: 0,
  generationError: null,

  styleId: 'gothic',
  seed: 'dungeon_' + Date.now(),
  params: defaultParams,

  setStyleId: (styleId) => set({ styleId }),

  setSeed: (seed) => set({ seed }),

  updateParams: (updates) => set((state) => ({
    params: { ...state.params, ...updates }
  })),

  randomizeSeed: () => set({
    seed: 'dungeon_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5)
  }),

  generate: async () => {
    const { styleId, seed, params } = get();

    // Validate style exists
    if (!PRESET_STYLES[styleId]) {
      set({ generationError: `Style not found: ${styleId}` });
      return;
    }

    set({
      isGenerating: true,
      generationProgress: 0,
      generationError: null
    });

    try {
      const generator = new DungeonGenerator(seed);

      // Create a generation profile
      const profile = {
        id: 'temp_profile',
        name: 'Current Generation',
        version: '1.0',
        styleId,
        params,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const level = await generator.generate(
        profile,
        (progress) => set({ generationProgress: progress })
      );

      set({
        currentLevel: level,
        isGenerating: false,
        generationProgress: 100
      });
    } catch (error) {
      console.error('Generation error:', error);
      set({
        generationError: error instanceof Error ? error.message : 'Unknown error',
        isGenerating: false
      });
    }
  }
}));
