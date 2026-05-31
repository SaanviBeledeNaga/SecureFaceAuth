import { systemModeManager } from '../modes/SystemModeManager';

export type SecurityLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface RiskSignals {
  recentFailureCount: number;
  lastConfidenceScore: number;
  ambientLightLevel: number;
  faceQualityScore: number;
  passiveLivenessScore: number;
  timeSinceLastAuth: number;
  isFirstAttemptThisSession: boolean;
  lightingRiskScore: number;
  tamperDetected: boolean;
  cameraIntegrityScore: number;
  currentSystemMode: string;
}

export class AdaptiveSecurityManager {
  private currentLevel: SecurityLevel = 'LOW';

  evaluateSecurityLevel(signals: RiskSignals): SecurityLevel {
    const config = systemModeManager.getConfig();
    let level = this.currentLevel;

    if (signals.tamperDetected || signals.cameraIntegrityScore < 0.5) {
      console.warn('[AdaptiveSecurityManager] Tamper/Integrity failure. Escaping to Secure mode.');
      systemModeManager.autoEscalateToSecure();
      return 'HIGH';
    }

    if (systemModeManager.getCurrentMode() === 'Secure') {
      return 'HIGH';
    }

    if (signals.lightingRiskScore > 0.8 || signals.recentFailureCount > 2) {
      return 'HIGH';
    }

    if (signals.lightingRiskScore > 0.6 || signals.recentFailureCount > 0) {
      return 'MEDIUM';
    }

    return 'LOW'; // Default
  }

  getCurrentLevel() {
    return this.currentLevel;
  }
}

export const adaptiveSecurityManager = new AdaptiveSecurityManager();
