export class EmbeddingUtils {
  static averageEmbeddings(embeddings: Float32Array[]): Float32Array {
    if (embeddings.length === 0) return new Float32Array(0);
    const length = embeddings[0].length;
    const avg = new Float32Array(length);
    
    for (const emb of embeddings) {
      for (let i = 0; i < length; i++) {
        avg[i] += emb[i];
      }
    }
    
    for (let i = 0; i < length; i++) {
      avg[i] /= embeddings.length;
    }
    
    return this.l2Normalize(avg);
  }

  private static l2Normalize(vec: Float32Array): Float32Array {
    let sum = 0;
    for (let i = 0; i < vec.length; i++) {
      sum += vec[i] * vec[i];
    }
    const norm = Math.sqrt(sum);
    if (norm === 0) return vec;
    for (let i = 0; i < vec.length; i++) {
      vec[i] /= norm;
    }
    return vec;
  }
}
