import { GeneratedLevel } from '../types/GeneratedLevel';
import { UnityExporter, UnityExportOptions, ExportFile } from './UnityExporter';
import { GodotExporter, GodotExportOptions } from './GodotExporter';

export type ExportTarget = 'unity' | 'godot' | 'json';

export interface ExportOptions {
  target: ExportTarget;
  unityOptions?: UnityExportOptions;
  godotOptions?: GodotExportOptions;
}

export class ExportManager {
  private unityExporter = new UnityExporter();
  private godotExporter = new GodotExporter();

  export(level: GeneratedLevel, options: ExportOptions): ExportFile[] {
    switch (options.target) {
      case 'unity':
        return this.unityExporter.export(level, options.unityOptions || {
          includePrefabMappings: true,
          includeMaterialTags: true
        });

      case 'godot':
        return this.godotExporter.export(level, options.godotOptions || {
          includeSceneBindings: true
        });

      case 'json':
        return this.exportRawJSON(level);

      default:
        throw new Error(`Unknown export target: ${options.target}`);
    }
  }

  private exportRawJSON(level: GeneratedLevel): ExportFile[] {
    return [{
      name: `${level.id}.json`,
      content: JSON.stringify(level, null, 2)
    }];
  }

  /**
   * Download files to user's computer
   */
  downloadFiles(files: ExportFile[]): void {
    for (const file of files) {
      const blob = new Blob([file.content], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  }
}
