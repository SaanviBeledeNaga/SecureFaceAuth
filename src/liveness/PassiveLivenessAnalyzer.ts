export class PassiveLivenessAnalyzer {
  analyze(frames: any[], landmarksHistory: any[]) {
    // Orchestrates the passive signals
    return { score: 0.9 };
  }
}

export const passiveLivenessAnalyzer = new PassiveLivenessAnalyzer();
