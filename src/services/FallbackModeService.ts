export type DegradationLevel = 'Full' | 'Degraded' | 'Minimal' | 'SafeMode';

export class FallbackModeService {
  private currentLevel: DegradationLevel = 'Full';

  getCurrentLevel(): DegradationLevel {
    return this.currentLevel;
  }

  setDegradationLevel(level: DegradationLevel) {
    console.warn(`[FallbackModeService] System degrading to ${level} mode`);
    this.currentLevel = level;
    // Broadcast event to UI/SystemModeManager to adapt UX
  }

  shouldDisableTextureAnalysis(): boolean {
    return this.currentLevel !== 'Full';
  }

  shouldDisableANNSearch(): boolean {
    return this.currentLevel !== 'Full';
  }

  shouldDisableLiveness(): boolean {
    return this.currentLevel === 'Minimal' || this.currentLevel === 'SafeMode';
  }

  isAuthDisabled(): boolean {
    return this.currentLevel === 'SafeMode';
  }
}

export const fallbackModeService = new FallbackModeService();
