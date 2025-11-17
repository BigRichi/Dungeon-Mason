# 🏰 Dungeon Mason

**Procedural Level Generator for Game Developers**

Dungeon Mason is a web-based procedural dungeon generator that creates architectural-consistent layouts with support for multiple styles (Roman, Gothic, Sci-Fi). Generate deterministic, configurable room graphs with gameplay-ready metadata and export to Unity or Godot.

![Dungeon Mason](https://img.shields.io/badge/TypeScript-React-blue)
![Version](https://img.shields.io/badge/version-0.1.0-green)

## ✨ Features

### 🎨 Multiple Architectural Styles
- **Roman Baths & Basilica** - Grand halls with columns, marble, and open courtyards
- **Gothic Cathedral** - Soaring vaults, pointed arches, and stained glass
- **Sci-Fi Research Station** - Modular panels, neon lighting, and hexagonal rooms

### 🎮 Gameplay-Ready Generation
- **Room Types**: Start, Boss, Treasure, Secret, Rest, Puzzle, Ambush, Connector
- **Smart Placement**: Enemy spawns, loot chests, environmental hazards
- **Locked Doors & Keys**: Automatic key distribution along critical paths
- **Difficulty Progression**: Linear, exponential, or plateau difficulty curves

### 🔧 Powerful Configuration
- **Deterministic**: Same seed = same dungeon every time
- **Fully Configurable**: Room count, branching factor, loop frequency, dead-end trimming
- **Style-Aware**: Each style influences room shapes, sizes, and architectural details
- **Validation**: Automatic connectivity checks and path analysis

### 📤 Export to Game Engines
- **Unity Support**: JSON + metadata with prefab/material binding instructions
- **Godot Support**: JSON + scene binding metadata
- **Raw JSON**: Universal format for custom engines

## 🚀 Quick Start

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd Dungeon-Mason

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will open at `http://localhost:5173/`

### Build for Production

```bash
npm run build
npm run preview
```

## 🎯 Usage

### 1. Configure Your Dungeon

**Left Panel - Control Parameters:**
- Select architectural style (Roman/Gothic/Sci-Fi)
- Enter a seed or randomize
- Set size target (Small/Medium/Large)
- Adjust graph topology (branching, loops, dead-ends)
- Configure special rooms (boss, treasure, secret)
- Set difficulty progression

### 2. Generate

Click **"Generate Dungeon"** to create your level. The generation happens in phases:
1. Room graph generation (30%)
2. Room geometry (60%)
3. Corridors & connections (80%)
4. Details (doors, markers) (95%)
5. Validation (100%)

### 3. Visualize

**Center Viewport:**
- Click rooms to see details
- Zoom in/out with controls
- View level statistics
- Color-coded room types:
  - 🟢 Green = Start
  - 🔴 Red = Boss
  - 🟡 Yellow = Treasure
  - 🟣 Purple = Secret
  - 🔵 Blue = Rest
  - 🟠 Orange = Ambush
  - ⬜ Gray = Connector

### 4. Export

**Right Panel - Export Options:**
- Choose target engine (Unity/Godot/JSON)
- Include metadata for easier integration
- Download files
- Follow integration guide for your engine

## 🏗️ Architecture

### Core Generation Pipeline

```
1. RoomGraphBuilder
   ├─ Random Spanning Tree + Extra Edges
   ├─ Special Room Assignment
   ├─ Force-Directed Layout
   └─ Critical Path Marking

2. RoomGeometryGenerator
   ├─ Shape Selection (style-driven)
   ├─ Dimension Calculation
   ├─ Collision Resolution
   └─ Architectural Detail Placement

3. CorridorCarver
   ├─ L-Shaped Path Generation
   └─ Width Calculation (style-driven)

4. DetailPlacer
   ├─ Door Placement
   ├─ Lock & Key Distribution
   ├─ Enemy Spawn Markers
   ├─ Loot Placement
   └─ Environmental Hazards

5. LayoutValidator
   ├─ Connectivity Checks
   ├─ Path Length Validation
   └─ Overlap Detection
```

### Technology Stack

- **TypeScript** - Type-safe generation algorithms
- **React** - Modern UI framework
- **Zustand** - Lightweight state management
- **Vite** - Fast build tooling
- **Canvas API** - 2D visualization

### Project Structure

```
src/
├── components/          # React UI components
│   ├── ControlPanel.tsx
│   ├── ViewportRenderer.tsx
│   └── ExportPanel.tsx
├── generation/          # Core generation algorithms
│   ├── DungeonGenerator.ts
│   ├── RoomGraphBuilder.ts
│   ├── RoomGeometryGenerator.ts
│   ├── CorridorCarver.ts
│   ├── DetailPlacer.ts
│   ├── LayoutValidator.ts
│   └── SeededRandom.ts
├── exporters/           # Engine-specific exporters
│   ├── UnityExporter.ts
│   ├── GodotExporter.ts
│   └── ExportManager.ts
├── styles/              # Style definitions
│   └── PresetStyles.ts
├── stores/              # Zustand stores
│   └── dungeonStore.ts
└── types/               # TypeScript type definitions
    ├── Room.ts
    ├── Corridor.ts
    ├── Door.ts
    ├── Marker.ts
    └── ...
```

## 🎨 Style System

Each style defines:
- **Geometric Rules**: Room heights, column spacing, arch types, wall thickness
- **Material Tags**: Material names for asset binding
- **Prop Categories**: Props and their placement frequencies
- **Layout Biases**: Corridor width, symmetry preference, special features

### Adding Custom Styles

Styles are defined in `src/styles/PresetStyles.ts`. To add a custom style:

```typescript
export const MyCustomStyle: StyleDefinition = {
  id: 'mycustom',
  name: 'My Custom Style',
  description: 'Description here',
  geometricRules: {
    roomHeightRange: [3.0, 5.0],
    columnSpacing: 2.0,
    archType: 'rounded',
    wallThickness: 0.3,
    preferredShapes: ['rectangular', 'circular']
  },
  materialTags: ['wood', 'stone'],
  propCategories: {
    'torch': 0.5,
    'barrel': 0.3
  },
  layoutBiases: {
    corridorWidthMultiplier: 1.0,
    symmetryPreference: 0.5
  }
};
```

## 🔌 Unity Integration

1. Download Unity export files
2. Copy to `Assets/Levels/Imported/`
3. Create `DungeonImporter.cs`:

```csharp
using UnityEngine;
using System.IO;

public class DungeonImporter : MonoBehaviour
{
    [System.Serializable]
    public class LevelData
    {
        public Room[] rooms;
        public Corridor[] corridors;
        public Door[] doors;
        public Marker[] markers;
    }

    public void ImportLevel(string jsonPath)
    {
        string json = File.ReadAllText(jsonPath);
        LevelData level = JsonUtility.FromJson<LevelData>(json);

        // Instantiate rooms
        foreach(var room in level.rooms)
        {
            // Instantiate prefab based on room.type
            // Position at room.position
            // Scale to room.dimensions
        }

        // Handle corridors, doors, markers...
    }
}
```

## 🎮 Godot Integration

1. Download Godot export files
2. Copy to `res://levels/imported/`
3. Create `dungeon_importer.gd`:

```gdscript
extends Node

func import_level(json_path: String):
    var file = FileAccess.open(json_path, FileAccess.READ)
    var json = JSON.parse_string(file.get_as_text())

    # Instantiate rooms
    for room in json.rooms:
        var room_scene = load(get_room_scene_path(room.type))
        var instance = room_scene.instantiate()
        instance.position = Vector2(room.position.x, room.position.y)
        add_child(instance)
```

## 📊 Generation Parameters

| Parameter | Range | Description |
|-----------|-------|-------------|
| Room Count | 10-150 | Total number of rooms |
| Branching Factor | 1.0-3.0 | Connectivity (1.0=linear, 3.0=highly connected) |
| Loop Frequency | 0-100% | Percentage of extra edges creating cycles |
| Dead End Trimming | 0-100% | Aggressiveness of removing dead-end rooms |
| Boss Min Depth | 5-30 | Minimum distance from start to boss |
| Treasure Rooms | 0-10 | Number of treasure rooms |
| Secret Rooms | 0-8 | Number of secret rooms |
| Encounter Spacing | 2-8 | Average rooms between enemy spawns |

## 🔍 Determinism

Generation is **fully deterministic**:
- Same seed + same parameters = identical dungeon
- Useful for multiplayer, testing, and debugging
- Uses Mulberry32 PRNG algorithm
- No Math.random() or Date.now() in generation code

## 📝 License

MIT License - See LICENSE file for details

## 🤝 Contributing

Contributions welcome! Areas for improvement:
- Additional architectural styles
- More sophisticated corridor routing (A* pathfinding)
- 3D visualization
- Additional export formats (Unreal Engine)
- Room template system
- Narrative integration

## 🙏 Credits

Built with the comprehensive specification from the Dungeon Mason design document.

## 📧 Contact

For questions, issues, or feature requests, please open an issue on GitHub.

---

**Happy Dungeon Crafting! 🏰**
