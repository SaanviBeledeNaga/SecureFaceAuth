export class FeedbackEngine {
  getFeedbackMessage(qualityResult: any, livenessResult: any) {
    if (!qualityResult.passed) return qualityResult.reason;
    if (livenessResult.livenessScore < 0.6) return 'Please perform the active challenge.';
    return 'Scanning...';
  }
}
export const feedbackEngine = new FeedbackEngine();
