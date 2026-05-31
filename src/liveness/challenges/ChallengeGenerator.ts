export type ChallengeType = 'BLINK' | 'SMILE' | 'HEAD_TURN' | 'NOD';

export class ChallengeGenerator {
  generateChallenges(count: number): ChallengeType[] {
    const types: ChallengeType[] = ['BLINK', 'SMILE', 'HEAD_TURN', 'NOD'];
    const challenges: ChallengeType[] = [];
    for (let i = 0; i < count; i++) {
      challenges.push(types[Math.floor(Math.random() * types.length)]);
    }
    return challenges;
  }
}

export const challengeGenerator = new ChallengeGenerator();
