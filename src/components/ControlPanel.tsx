import { useDungeonStore } from '../stores/dungeonStore';
import { PRESET_STYLES } from '../styles/PresetStyles';
import './ControlPanel.css';

export function ControlPanel() {
  const {
    styleId,
    seed,
    params,
    isGenerating,
    setStyleId,
    setSeed,
    updateParams,
    generate,
    randomizeSeed
  } = useDungeonStore();

  return (
    <div className="control-panel">
      <section className="control-section">
        <h3>Style</h3>
        <label>
          Architectural Style
          <select
            value={styleId}
            onChange={(e) => setStyleId(e.target.value)}
            disabled={isGenerating}
          >
            {Object.entries(PRESET_STYLES).map(([id, style]) => (
              <option key={id} value={id}>
                {style.name}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="control-section">
        <h3>Seed</h3>
        <label>
          Generation Seed
          <div className="seed-input-group">
            <input
              type="text"
              value={seed}
              onChange={(e) => setSeed(e.target.value)}
              disabled={isGenerating}
            />
            <button onClick={randomizeSeed} disabled={isGenerating} title="Randomize">
              🎲
            </button>
          </div>
        </label>
      </section>

      <section className="control-section">
        <h3>Size</h3>
        <label>
          Size Target
          <select
            value={params.sizeTarget}
            onChange={(e) => updateParams({ sizeTarget: e.target.value as any })}
            disabled={isGenerating}
          >
            <option value="small">Small (10-20 rooms)</option>
            <option value="medium">Medium (30-60 rooms)</option>
            <option value="large">Large (80-150 rooms)</option>
          </select>
        </label>
      </section>

      <section className="control-section">
        <h3>Graph Topology</h3>
        <label>
          Branching Factor: {params.branchingFactor.toFixed(1)}
          <input
            type="range"
            min="1.0"
            max="3.0"
            step="0.1"
            value={params.branchingFactor}
            onChange={(e) => updateParams({ branchingFactor: parseFloat(e.target.value) })}
            disabled={isGenerating}
          />
          <div className="range-labels">
            <span>Linear</span>
            <span>Connected</span>
          </div>
        </label>

        <label>
          Loop Frequency: {Math.round(params.loopFrequency * 100)}%
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={params.loopFrequency}
            onChange={(e) => updateParams({ loopFrequency: parseFloat(e.target.value) })}
            disabled={isGenerating}
          />
          <div className="range-labels">
            <span>None</span>
            <span>Many</span>
          </div>
        </label>

        <label>
          Dead End Trimming: {Math.round(params.deadEndTrimming * 100)}%
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={params.deadEndTrimming}
            onChange={(e) => updateParams({ deadEndTrimming: parseFloat(e.target.value) })}
            disabled={isGenerating}
          />
        </label>
      </section>

      <section className="control-section">
        <h3>Special Rooms</h3>
        <label>
          <input
            type="checkbox"
            checked={params.bossRoom}
            onChange={(e) => updateParams({ bossRoom: e.target.checked })}
            disabled={isGenerating}
          />
          Boss Room
        </label>

        {params.bossRoom && (
          <label>
            Min Depth: {params.bossRoomMinDepth}
            <input
              type="range"
              min="5"
              max="30"
              value={params.bossRoomMinDepth}
              onChange={(e) => updateParams({ bossRoomMinDepth: parseInt(e.target.value) })}
              disabled={isGenerating}
            />
          </label>
        )}

        <label>
          Treasure Rooms: {params.treasureRooms}
          <input
            type="range"
            min="0"
            max="10"
            value={params.treasureRooms}
            onChange={(e) => updateParams({ treasureRooms: parseInt(e.target.value) })}
            disabled={isGenerating}
          />
        </label>

        <label>
          Secret Rooms: {params.secretRooms}
          <input
            type="range"
            min="0"
            max="8"
            value={params.secretRooms}
            onChange={(e) => updateParams({ secretRooms: parseInt(e.target.value) })}
            disabled={isGenerating}
          />
        </label>
      </section>

      <section className="control-section">
        <h3>Difficulty</h3>
        <label>
          Difficulty Progression
          <select
            value={params.difficultyProgression}
            onChange={(e) => updateParams({ difficultyProgression: e.target.value as any })}
            disabled={isGenerating}
          >
            <option value="linear">Linear</option>
            <option value="exponential">Exponential</option>
            <option value="plateau">Plateau</option>
          </select>
        </label>

        <label>
          Encounter Spacing: {params.encounterSpacing} rooms
          <input
            type="range"
            min="2"
            max="8"
            value={params.encounterSpacing}
            onChange={(e) => updateParams({ encounterSpacing: parseInt(e.target.value) })}
            disabled={isGenerating}
          />
        </label>
      </section>

      <div className="generate-button-container">
        <button
          className="primary generate-button"
          onClick={generate}
          disabled={isGenerating}
        >
          {isGenerating ? 'Generating...' : 'Generate Dungeon'}
        </button>
      </div>
    </div>
  );
}
