export interface TrustScoreBreakdown {
  environment: number; // Lighting, background (20%)
  quality: number;     // Blur, angle, distance (15%)
  liveness: number;    // Passive/active liveness (25%)
  spoof: number;       // Texture, screen, depth (20%)
  integrity: number;   // Camera/System tamper (5%)
  identity: number;    // Embedding similarity (15%)
}

export interface SecurityScoreResult {
  compositeScore: number; // 0-100
  breakdown: TrustScoreBreakdown;
  recommendation: 'Proceed' | 'Verify' | 'Reject';
  explanation: string;
}

export class SecurityScoreEngine {
  calculateScore(
    lightingRisk: number,
    qualityScore: number,
    livenessScore: number,
    spoofRisk: number,
    tamperRisk: number,
    matchSimilarity: number
  ): SecurityScoreResult {
    
    // Normalize inputs to 0-100 scale (higher is better)
    const envScore = Math.max(0, 100 - (lightingRisk * 100));
    const qualScore = qualityScore * 100;
    const livScore = livenessScore * 100;
    const spfScore = Math.max(0, 100 - (spoofRisk * 100));
    const integScore = Math.max(0, 100 - (tamperRisk * 100));
    
    // Convert similarity (e.g., 0.5 to 1.0) to a 0-100 score for this metric
    // Assuming 0.5 is complete mismatch and 1.0 is perfect match
    const idScore = Math.max(0, Math.min(100, (matchSimilarity - 0.5) * 200));

    const breakdown: TrustScoreBreakdown = {
      environment: envScore,
      quality: qualScore,
      liveness: livScore,
      spoof: spfScore,
      integrity: integScore,
      identity: idScore
    };

    const compositeScore = 
      (breakdown.environment * 0.20) +
      (breakdown.quality * 0.15) +
      (breakdown.liveness * 0.25) +
      (breakdown.spoof * 0.20) +
      (breakdown.integrity * 0.05) +
      (breakdown.identity * 0.15);

    let recommendation: 'Proceed' | 'Verify' | 'Reject' = 'Proceed';
    let explanation = 'High trust. All signals nominal.';

    if (compositeScore < 50 || breakdown.integrity < 50 || breakdown.identity < 40) {
      recommendation = 'Reject';
      if (breakdown.integrity < 50) explanation = 'Integrity violation detected.';
      else if (breakdown.identity < 40) explanation = 'Identity mismatch.';
      else explanation = 'Composite trust score too low.';
    } else if (compositeScore < 75 || breakdown.spoof < 60 || breakdown.liveness < 60) {
      recommendation = 'Verify';
      if (breakdown.spoof < 60) explanation = 'Suspicious texture/depth profile.';
      else if (breakdown.liveness < 60) explanation = 'Liveness confidence low.';
      else explanation = 'Moderate trust. Enhanced verification required.';
    }

    return {
      compositeScore,
      breakdown,
      recommendation,
      explanation
    };
  }
}

export const securityScoreEngine = new SecurityScoreEngine();
