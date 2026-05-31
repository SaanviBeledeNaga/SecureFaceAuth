import { SubsystemId, subsystemMonitor } from './SubsystemMonitor';
import { fallbackModeService, DegradationLevel } from './FallbackModeService';

interface FailureEvent {
  subsystem: SubsystemId;
  severity: 'warning' | 'degraded' | 'critical';
  error: Error;
  timestamp: number;
  recoveryAttempt: number;
}

export class FailSafeManager {
  private failureLog: FailureEvent[] = [];
  private maxRecoveryAttempts = 3;

  handleFailure(subsystem: SubsystemId, error: Error, severity: 'warning' | 'degraded' | 'critical') {
    console.error(`[FailSafeManager] Failure in ${subsystem}:`, error.message);
    
    subsystemMonitor.reportHealth(subsystem, severity === 'critical' ? 'Dead' : 'Failing');
    const health = subsystemMonitor.getHealth(subsystem);
    const attempt = health ? health.failureCount : 1;

    this.failureLog.push({
      subsystem,
      severity,
      error,
      timestamp: Date.now(),
      recoveryAttempt: attempt,
    });

    if (attempt > this.maxRecoveryAttempts || severity === 'critical') {
      this.escalateDegradation(subsystem);
    } else {
      this.attemptRecovery(subsystem);
    }
  }

  private attemptRecovery(subsystem: SubsystemId) {
    console.log(`[FailSafeManager] Attempting auto-recovery for ${subsystem}`);
    // Dispatch recovery actions based on subsystem
    switch (subsystem) {
      case 'ML':
        // Reload models
        break;
      case 'Camera':
        // Release and re-acquire camera
        break;
      case 'Database':
        // Close and re-open DB connection
        break;
      case 'Scheduler':
        // Flush queue, reset
        break;
      // ...
    }
  }

  private escalateDegradation(subsystem: SubsystemId) {
    const currentLevel = fallbackModeService.getCurrentLevel();
    let nextLevel: DegradationLevel = 'Degraded';

    if (currentLevel === 'Degraded') {
      nextLevel = 'Minimal';
    } else if (currentLevel === 'Minimal') {
      nextLevel = 'SafeMode';
    }

    if (subsystem === 'Encryption' || subsystem === 'Database') {
      // Critical infrastructure failure requires immediate safe mode
      nextLevel = 'SafeMode';
    }

    fallbackModeService.setDegradationLevel(nextLevel);
  }
}

export const failSafeManager = new FailSafeManager();
