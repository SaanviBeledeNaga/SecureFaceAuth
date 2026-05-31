export interface SearchResult {
  userId: string;
  similarity: number;
}

export interface SearchStrategy {
  type: 'brute_force' | 'hnsw';
  search(query: Float32Array, topK: number): SearchResult[];
  addEmbedding(id: string, embedding: Float32Array): void;
  removeEmbedding(id: string): void;
  rebuild(): void;
}

// MVP Brute-Force Implementation
export class BruteForceSearchStrategy implements SearchStrategy {
  type: 'brute_force' = 'brute_force';
  private embeddings: Map<string, Float32Array[]> = new Map();

  search(query: Float32Array, topK: number = 1): SearchResult[] {
    const results: SearchResult[] = [];
    
    for (const [userId, userEmbeddings] of this.embeddings.entries()) {
      let maxSim = -1;
      for (const emb of userEmbeddings) {
        const sim = this.cosineSimilarity(query, emb);
        if (sim > maxSim) maxSim = sim;
      }
      results.push({ userId, similarity: maxSim });
    }

    return results.sort((a, b) => b.similarity - a.similarity).slice(0, topK);
  }

  addEmbedding(id: string, embedding: Float32Array) {
    const existing = this.embeddings.get(id) || [];
    existing.push(embedding);
    this.embeddings.set(id, existing);
  }

  removeEmbedding(id: string) {
    this.embeddings.delete(id);
  }

  rebuild() {
    // No-op for brute force
  }

  private cosineSimilarity(a: Float32Array, b: Float32Array): number {
    let dotProduct = 0;
    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
    }
    return dotProduct; // Assuming inputs are L2 normalized
  }
}

export class EmbeddingSearchEngine {
  private strategy: SearchStrategy;

  constructor() {
    // Using brute force for MVP as per decisions
    this.strategy = new BruteForceSearchStrategy();
  }

  search(query: Float32Array, topK: number = 1): SearchResult[] {
    return this.strategy.search(query, topK);
  }

  addEmbedding(id: string, embedding: Float32Array) {
    this.strategy.addEmbedding(id, embedding);
  }

  removeEmbedding(id: string) {
    this.strategy.removeEmbedding(id);
  }
}

export const embeddingSearchEngine = new EmbeddingSearchEngine();
