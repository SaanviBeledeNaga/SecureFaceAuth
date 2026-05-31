export type SystemMode = 'Standard' | 'Secure' | 'BatterySaver' | 'Demo';

export interface ModeConfig {
  qualityThreshold: number;
  maxFps: number;
  activeChallenges: number;
  enableTextureAnalysis: boolean;
  enableLightingAnalysis: boolean;
}

export const SYSTEM_MODES: Record<SystemMode, ModeConfig> = {
  Standard: {
    qualityThreshold: 0.55,
    maxFps: 20,
    activeChallenges: 1, // 0-3 adaptive, setting base to 1
    enableTextureAnalysis: true,
    enableLightingAnalysis: true,
  },
  Secure: {
    qualityThreshold: 0.70,
    maxFps: 30, // Max FPS for highest security analysis
    activeChallenges: 3, // Always 2-3
    enableTextureAnalysis: true,
    enableLightingAnalysis: true,
  },
  BatterySaver: {
    qualityThreshold: 0.45,
    maxFps: 10, // 50% device max
    activeChallenges: 1, // Max 1
    enableTextureAnalysis: false,
    enableLightingAnalysis: false,
  },
  Demo: {
    qualityThreshold: 0.50,
    maxFps: 30,
    activeChallenges: 1,
    enableTextureAnalysis: true,
    enableLightingAnalysis: true,
  },
};
