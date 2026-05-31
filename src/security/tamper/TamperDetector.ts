import { NativeModules } from 'react-native';
import { systemModeManager } from '../../modes/SystemModeManager';

const { TamperDetectorModule } = NativeModules;

export type TamperSeverity = 'None' | 'Warning' | 'Critical';

export class TamperDetector {
  private monitorInterval: ReturnType<typeof setInterval> | null = null;

  async checkIntegrity(): Promise<TamperSeverity> {
    try {
      if (!TamperDetectorModule) {
        console.warn('[TamperDetector] Native module not found. Simulating secure environment.');
        return 'None'; // For development/simulators
      }

      const isRooted = await TamperDetectorModule.isDeviceRooted();
      const isDebuggerAttached = await TamperDetectorModule.isDebuggerAttached();
      const isEmulator = await TamperDetectorModule.isEmulator();
      const hasFrida = await TamperDetectorModule.detectFrida();

      if (isDebuggerAttached || hasFrida) return 'Critical';
      if (isRooted || isEmulator) return 'Warning';

      return 'None';
    } catch (e) {
      console.error('[TamperDetector] Integrity check failed', e);
      return 'Warning'; // Fail secure
    }
  }

  async runRoutineCheck() {
    const severity = await this.checkIntegrity();
    if (severity === 'Warning') {
      systemModeManager.autoEscalateToSecure();
    } else if (severity === 'Critical') {
      // In a real app we might wipe keys or lock the app here
      console.error('[TamperDetector] Critical tamper detected! Forcing Secure mode.');
      systemModeManager.autoEscalateToSecure();
    }
  }

  startPeriodicMonitoring() {
    this.runRoutineCheck();
    this.monitorInterval = setInterval(() => this.runRoutineCheck(), 60000);
  }

  stopMonitoring() {
    if (this.monitorInterval) {
      clearInterval(this.monitorInterval);
      this.monitorInterval = null;
    }
  }
}

export const tamperDetector = new TamperDetector();
