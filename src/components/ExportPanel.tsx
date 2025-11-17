import { useState } from 'react';
import { useDungeonStore } from '../stores/dungeonStore';
import { ExportManager, ExportTarget } from '../exporters/ExportManager';
import './ExportPanel.css';

export function ExportPanel() {
  const { currentLevel } = useDungeonStore();
  const [exportTarget, setExportTarget] = useState<ExportTarget>('unity');
  const [includeMetadata, setIncludeMetadata] = useState(true);
  const exportManager = new ExportManager();

  const handleExport = () => {
    if (!currentLevel) return;

    const files = exportManager.export(currentLevel, {
      target: exportTarget,
      unityOptions: {
        includePrefabMappings: includeMetadata,
        includeMaterialTags: includeMetadata
      },
      godotOptions: {
        includeSceneBindings: includeMetadata
      }
    });

    exportManager.downloadFiles(files);
  };

  if (!currentLevel) {
    return (
      <div className="export-panel">
        <h3>Export</h3>
        <p className="export-disabled-message">
          Generate a dungeon to enable export
        </p>
      </div>
    );
  }

  return (
    <div className="export-panel">
      <h3>Export</h3>

      <section className="export-section">
        <label>
          Target Engine
          <select
            value={exportTarget}
            onChange={(e) => setExportTarget(e.target.value as ExportTarget)}
          >
            <option value="unity">Unity</option>
            <option value="godot">Godot</option>
            <option value="json">Raw JSON</option>
          </select>
        </label>
      </section>

      {exportTarget !== 'json' && (
        <section className="export-section">
          <label>
            <input
              type="checkbox"
              checked={includeMetadata}
              onChange={(e) => setIncludeMetadata(e.target.checked)}
            />
            Include engine metadata
          </label>
          <p className="export-hint">
            {exportTarget === 'unity'
              ? 'Includes prefab bindings and material mappings'
              : 'Includes scene bindings for Godot'}
          </p>
        </section>
      )}

      <section className="export-section">
        <h4>Export Files</h4>
        <ul className="export-files-list">
          <li>✓ {currentLevel.id}.json</li>
          {includeMetadata && exportTarget === 'unity' && (
            <li>✓ {currentLevel.id}_unity_meta.json</li>
          )}
          {includeMetadata && exportTarget === 'godot' && (
            <li>✓ {currentLevel.id}_godot_meta.json</li>
          )}
        </ul>
      </section>

      <button
        className="primary export-button"
        onClick={handleExport}
      >
        Download Export
      </button>

      <section className="export-section export-info">
        <h4>Integration Guide</h4>
        {exportTarget === 'unity' && (
          <ol>
            <li>Import JSON files into <code>Assets/Levels/Imported/</code></li>
            <li>Create DungeonImporter script (see docs)</li>
            <li>Bind room prefabs to room types</li>
            <li>Run import to instantiate level</li>
          </ol>
        )}
        {exportTarget === 'godot' && (
          <ol>
            <li>Copy files to <code>res://levels/imported/</code></li>
            <li>Create GDScript importer (see docs)</li>
            <li>Configure scene bindings</li>
            <li>Run import to generate scene tree</li>
          </ol>
        )}
        {exportTarget === 'json' && (
          <ol>
            <li>Parse JSON in your engine/tool</li>
            <li>Access rooms, corridors, doors arrays</li>
            <li>Use position/dimensions data</li>
            <li>Map material tags to your assets</li>
          </ol>
        )}
      </section>

      <section className="export-section export-stats">
        <h4>Level Info</h4>
        <p><strong>Seed:</strong> <code>{currentLevel.seed}</code></p>
        <p><strong>Style:</strong> {currentLevel.profile.styleId}</p>
        <p><strong>Generated:</strong> {new Date(currentLevel.timestamp).toLocaleString()}</p>
      </section>
    </div>
  );
}
