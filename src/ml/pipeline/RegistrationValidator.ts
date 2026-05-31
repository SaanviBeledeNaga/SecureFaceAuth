export interface RegistrationValidationResult {
  passed: boolean;
  reason?: string;
}

export class RegistrationValidator {
  validateAngles(embeddings: Float32Array[]): RegistrationValidationResult {
    if (embeddings.length < 3) {
      return { passed: false, reason: 'Need at least 3 distinct angles.' };
    }
    
    // Check pairwise coherence
    let minSim = 1.0;
    for (let i = 0; i < embeddings.length; i++) {
      for (let j = i + 1; j < embeddings.length; j++) {
        const sim = this.cosineSimilarity(embeddings[i], embeddings[j]);
        if (sim < minSim) minSim = sim;
      }
    }

    if (minSim < 0.5) {
      return { passed: false, reason: 'High variance detected. Re-capture angles.' };
    }

    return { passed: true };
  }

  private cosineSimilarity(a: Float32Array, b: Float32Array): number {
    let dotProduct = 0;
    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
    }
    return dotProduct;
  }
}

export const registrationValidator = new RegistrationValidator();
