import { createMMKV } from 'react-native-mmkv';
import { SystemMode, SYSTEM_MODES, ModeConfig } from '../config/modeConfig';

const storage = createMMKV({ id: 'system-mode-storage' });
const MODE_STORAGE_KEY = 'system_mode';

export class SystemModeManager {
  private currentMode: SystemMode;

  constructor() {
    const savedMode = storage.getString(MODE_STORAGE_KEY) as SystemMode;
    this.currentMode = savedMode && SYSTEM_MODES[savedMode] ? savedMode : 'Standard';
  }

  getCurrentMode(): SystemMode {
    return this.currentMode;
  }

  getConfig(): ModeConfig {
    return SYSTEM_MODES[this.currentMode];
  }

  setMode(mode: SystemMode) {
    this.currentMode = mode;
    storage.set(MODE_STORAGE_KEY, mode);
    // In a real app, we would emit an event here to notify listeners (e.g., UI, pipeline)
  }

  autoEscalateToBatterySaver() {
    if (this.currentMode !== 'BatterySaver') {
      this.setMode('BatterySaver');
    }
  }

  autoEscalateToSecure() {
    if (this.currentMode !== 'Secure') {
      this.setMode('Secure');
    }
  }
}

export const systemModeManager = new SystemModeManager();
