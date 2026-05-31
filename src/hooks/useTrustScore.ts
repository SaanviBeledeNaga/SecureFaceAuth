import { useState } from 'react';
import { securityScoreEngine, SecurityScoreResult } from '../liveness/SecurityScoreEngine';

export const useTrustScore = () => {
  const [scoreResult, setScoreResult] = useState<SecurityScoreResult | null>(null);

  const calculateScore = (
    lightingRisk: number,
    qualityScore: number,
    livenessScore: number,
    spoofRisk: number,
    tamperRisk: number,
    matchSimilarity: number
  ) => {
    const res = securityScoreEngine.calculateScore(
      lightingRisk, qualityScore, livenessScore, spoofRisk, tamperRisk, matchSimilarity
    );
    setScoreResult(res);
    return res;
  };

  return {
    scoreResult,
    calculateScore,
  };
};
