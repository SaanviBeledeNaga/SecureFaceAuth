import { databaseManager } from '../database/DatabaseManager';
import { embeddingSearchEngine } from '../../ml/pipeline/EmbeddingSearchEngine';
import { MobileFaceNet } from '../../ml/models/mobilefacenet';

export class EmbeddingRepository {
  async saveEmbedding(userId: string, embedding: Float32Array) {
    try {
      const db = databaseManager.getDb();
      
      // Delete any existing templates for this user to avoid duplication
      await db.execute(
        `DELETE FROM embeddings WHERE user_id = ?;`,
        [userId]
      );
      
      // Remove from the in-memory search index cache as well
      embeddingSearchEngine.removeEmbedding(userId);

      // Serialize Float32Array elements to JSON string (stored safely inside encrypted SQLCipher)
      const serializedEmbedding = JSON.stringify(Array.from(embedding));
      const id = userId + '_' + Date.now();
      
      await db.execute(
        `INSERT OR REPLACE INTO embeddings (id, user_id, encrypted_data, model_name, model_version, dimension, created_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?);`,
        [
          id,
          userId,
          serializedEmbedding,
          'MobileFaceNet',
          MobileFaceNet.MODEL_VERSION,
          embedding.length,
          Date.now(),
        ]
      );

      // Register in the active in-memory search index
      embeddingSearchEngine.addEmbedding(userId, embedding);
      console.log(`[EmbeddingRepository] Saved and registered real face template for: ${userId}`);
    } catch (e) {
      console.error('[EmbeddingRepository] Failed to save face template:', e);
      throw e;
    }
  }

  async loadAllCompatibleEmbeddings() {
    try {
      const db = databaseManager.getDb();
      const result = await db.execute(
        `SELECT user_id, encrypted_data FROM embeddings WHERE model_version = ?;`,
        [MobileFaceNet.MODEL_VERSION]
      );
      
      console.log(`[EmbeddingRepository] Loading ${result.rows.length} compatible templates from secure database.`);
      
      for (const row of result.rows) {
        const userId = row.user_id as string;
        const encryptedDataStr = row.encrypted_data as string;
        
        const embeddingArray = JSON.parse(encryptedDataStr);
        const embedding = new Float32Array(embeddingArray);
        
        embeddingSearchEngine.addEmbedding(userId, embedding);
      }
    } catch (e) {
      console.error('[EmbeddingRepository] Failed to load compatible embeddings:', e);
    }
  }

  async removeEmbedding(userId: string) {
    try {
      const db = databaseManager.getDb();
      await db.execute(
        `DELETE FROM embeddings WHERE user_id = ?;`,
        [userId]
      );
      embeddingSearchEngine.removeEmbedding(userId);
      console.log(`[EmbeddingRepository] Deleted registered templates for: ${userId}`);
    } catch (e) {
      console.error('[EmbeddingRepository] Failed to remove embedding:', e);
    }
  }
}

export const embeddingRepository = new EmbeddingRepository();
