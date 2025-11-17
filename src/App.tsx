import { useDungeonStore } from './stores/dungeonStore';
import { ControlPanel } from './components/ControlPanel';
import { ViewportRenderer } from './components/ViewportRenderer';
import { ExportPanel } from './components/ExportPanel';
import './App.css';

function App() {
  const { currentLevel, isGenerating, generationError } = useDungeonStore();

  return (
    <div className="app">
      <header className="app-header">
        <h1>🏰 Dungeon Mason</h1>
        <p>Procedural Level Generator for Game Developers</p>
      </header>

      <div className="app-content">
        <aside className="control-panel-container">
          <ControlPanel />
        </aside>

        <main className="viewport-container">
          {generationError && (
            <div className="error-banner">
              Error: {generationError}
            </div>
          )}

          {isGenerating && (
            <div className="generating-overlay">
              <div className="spinner"></div>
              <p>Generating dungeon...</p>
            </div>
          )}

          {!isGenerating && !currentLevel && (
            <div className="welcome-message">
              <h2>Welcome to Dungeon Mason</h2>
              <p>Configure your parameters and click "Generate" to create a procedural dungeon layout.</p>
            </div>
          )}

          {currentLevel && <ViewportRenderer level={currentLevel} />}
        </main>

        <aside className="export-panel-container">
          <ExportPanel />
        </aside>
      </div>
    </div>
  );
}

export default App;
