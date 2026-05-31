import { idempotencyManager } from './IdempotencyManager';
import { eventChainService, ChainEvent } from './EventChainService';
import QuickCrypto from 'react-native-quick-crypto';

export class SyncIntegrityGuard {
  private serverNonce: string | null = null;

  setServerNonce(nonce: string) {
    this.serverNonce = nonce;
  }

  prepareSyncPayload(events: ChainEvent[], privateKey: string): any {
    if (!this.serverNonce) {
      throw new Error('Server nonce required for sync');
    }

    // 1. Verify chain before syncing
    if (!eventChainService.verifyChain(events)) {
      throw new Error('Local event chain verification failed. Potential tamper.');
    }

    // 2. Generate idempotency key for this sync batch
    const idempotencyKey = idempotencyManager.generateKey();
    
    const payload = {
      idempotencyKey,
      nonce: this.serverNonce,
      events,
      timestamp: Date.now()
    };

    // 3. Sign the payload using HMAC
    const signature = QuickCrypto.createHmac('sha256', privateKey)
      .update(JSON.stringify(payload))
      .digest('hex');

    return {
      payload,
      signature
    };
  }
}

export const syncIntegrityGuard = new SyncIntegrityGuard();
