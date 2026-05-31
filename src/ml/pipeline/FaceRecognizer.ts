import { MobileFaceNet } from '../models/mobilefacenet';
import { embeddingSearchEngine, SearchResult } from './EmbeddingSearchEngine';

// Fixed similarity threshold — tuned for MobileFaceNet 128-d cosine similarity.
// 0.55 base is permissive enough for real-world lighting variation while blocking
// impostors. Quality penalty raises bar when the captured frame is poor.
const BASE_THRESHOLD = 0.55;

export class FaceRecognizer {
  static async recognize(alignedFace: any, qualityScore: number): Promise<SearchResult | null> {
    const embedding = await MobileFaceNet.extractEmbedding(alignedFace);
    const results = embeddingSearchEngine.search(embedding, 1);

    if (results.length > 0) {
      const topMatch = results[0];
      // Higher quality frame → lower penalty → effectively easier match.
      // Poor quality frame → raise threshold → demand stronger match.
      const adaptiveThreshold = BASE_THRESHOLD + (1.0 - qualityScore) * 0.1;
      console.log(
        `[FaceRecognizer] similarity=${topMatch.similarity.toFixed(3)} ` +
        `threshold=${adaptiveThreshold.toFixed(3)} user=${topMatch.userId}`
      );
      if (topMatch.similarity >= adaptiveThreshold) {
        return topMatch;
      }
    }
    return null;
  }
}
