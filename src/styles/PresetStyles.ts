import { StyleDefinition } from '../types/StyleDefinition';

export const RomanStyle: StyleDefinition = {
  id: 'roman',
  name: 'Roman Baths & Basilica',
  description: 'Grand halls with columns, marble, and open courtyards',

  geometricRules: {
    roomHeightRange: [4.0, 6.5],
    columnSpacing: 3.5,
    archType: 'rounded',
    wallThickness: 0.4,
    preferredShapes: ['rectangular', 'basilica_cross']
  },

  materialTags: ['marble', 'limestone', 'mosaic'],

  propCategories: {
    'column_corinthian': 0.6,
    'statue_emperor': 0.1,
    'brazier': 0.3,
    'fountain': 0.05
  },

  layoutBiases: {
    corridorWidthMultiplier: 1.4,
    symmetryPreference: 0.7,
    openCourtyardChance: 0.2
  }
};

export const GothicStyle: StyleDefinition = {
  id: 'gothic',
  name: 'Gothic Cathedral',
  description: 'Soaring vaults, pointed arches, stained glass',

  geometricRules: {
    roomHeightRange: [8.0, 16.0],
    columnSpacing: 5.0,
    archType: 'pointed',
    wallThickness: 0.6,
    preferredShapes: ['rectangular', 'cruciform', 'apse']
  },

  materialTags: ['stone', 'stained_glass', 'iron'],

  propCategories: {
    'column_ribbed': 0.7,
    'gargoyle': 0.2,
    'chandelier': 0.4,
    'altar': 0.05
  },

  layoutBiases: {
    corridorWidthMultiplier: 0.8,
    symmetryPreference: 0.9,
    verticalEmphasis: true
  }
};

export const SciFiStyle: StyleDefinition = {
  id: 'scifi',
  name: 'Sci-Fi Research Station',
  description: 'Modular panels, neon lighting, hexagonal rooms',

  geometricRules: {
    roomHeightRange: [3.0, 4.5],
    columnSpacing: 0,
    archType: 'none',
    wallThickness: 0.2,
    preferredShapes: ['rectangular', 'hexagonal', 'circular']
  },

  materialTags: ['metal_panel', 'neon', 'glass'],

  propCategories: {
    'console': 0.5,
    'pipe_cluster': 0.6,
    'hologram': 0.3,
    'cryo_pod': 0.1
  },

  layoutBiases: {
    corridorWidthMultiplier: 0.6,
    symmetryPreference: 0.5,
    modularGrid: true,
    airlock_frequency: 0.15
  }
};

export const PRESET_STYLES: Record<string, StyleDefinition> = {
  roman: RomanStyle,
  gothic: GothicStyle,
  scifi: SciFiStyle
};
