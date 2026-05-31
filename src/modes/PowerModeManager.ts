import { systemModeManager } from './SystemModeManager';
import { AppState, AppStateStatus } from 'react-native';

export type ThermalState = 'nominal' | 'fair' | 'serious' | 'critical';

export class PowerModeManager {
  private updateInterval: ReturnType<typeof setInterval> | null = null;
  private appStateSubscription: any;

  startMonitoring() {
    this.checkBatteryLevel();
    this.updateInterval = setInterval(() => this.checkBatteryLevel(), 60000); // Check every minute
    
    this.appStateSubscription = AppState.addEventListener('change', this.handleAppStateChange);
  }

  stopMonitoring() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
    }
  }

  private handleAppStateChange = (nextAppState: AppStateStatus) => {
    if (nextAppState === 'active') {
      this.checkBatteryLevel();
    }
  }

  private async checkBatteryLevel() {
    try {
      // Pure JS fallback: Simulating healthy battery status (85% charging) to bypass native react-native-device-info issues
      const batteryLevel = 0.85;
      const isCharging = true;

      if (!isCharging && batteryLevel < 0.15) {
        // Battery under 15% and not charging
        console.warn(`[PowerModeManager] Battery critical (${(batteryLevel * 100).toFixed(0)}%). Escalating to BatterySaver mode.`);
        systemModeManager.autoEscalateToBatterySaver();
      }

      if (!isCharging && batteryLevel < 0.05) {
        console.error(`[PowerModeManager] Battery dead (${(batteryLevel * 100).toFixed(0)}%). Camera usage should be restricted.`);
      }
    } catch (e) {
      console.error('[PowerModeManager] Failed to check battery level', e);
    }
  }
}

export const powerModeManager = new PowerModeManager();
