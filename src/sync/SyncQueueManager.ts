import { eventChainService, ChainEvent } from '../security/sync/EventChainService';
import { networkManager } from './NetworkManager';
import { syncIntegrityGuard } from '../security/sync/SyncIntegrityGuard';
import { ExponentialBackoff } from './ExponentialBackoff';

export class SyncQueueManager {
  private queue: ChainEvent[] = [];
  private isSyncing = false;
  private backoff = new ExponentialBackoff();

  enqueueEvent(type: string, payload: any) {
    // 1. Append to local hash chain
    const event = eventChainService.appendEvent(`evt_${Date.now()}_${Math.random()}`, type, payload);
    
    // 2. Priority insertion (Attendance > Embeddings > Logs)
    if (type === 'ATTENDANCE') {
      this.queue.unshift(event);
    } else {
      this.queue.push(event);
    }
    
    this.triggerSync();
  }

  async triggerSync() {
    if (this.isSyncing || !networkManager.isOnline() || this.queue.length === 0) return;
    
    this.isSyncing = true;
    try {
      const chunkSize = networkManager.getOptimalChunkSize();
      const chunk = this.queue.slice(0, chunkSize);
      
      // We would use protobuf to serialize here, simulating it:
      const privateKey = 'dummy-key'; // From KeyManager
      syncIntegrityGuard.setServerNonce('dummy-nonce');
      const payload = syncIntegrityGuard.prepareSyncPayload(chunk, privateKey);
      
      // Simulate network request with backoff
      await this.backoff.execute(async () => {
        // await fetch('https://api.secureface.com/sync', { ... })
        await new Promise(resolve => setTimeout(() => resolve(undefined), 500));
        return true;
      });
      
      // On success, remove from queue
      this.queue = this.queue.slice(chunkSize);
    } catch (e) {
      console.error('[SyncQueueManager] Sync failed:', e);
    } finally {
      this.isSyncing = false;
      // Continue if more items remain
      if (this.queue.length > 0) {
        setTimeout(() => this.triggerSync(), 1000);
      }
    }
  }
}

export const syncQueueManager = new SyncQueueManager();
