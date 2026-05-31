import QuickCrypto from 'react-native-quick-crypto';
import { createMMKV } from 'react-native-mmkv';

const storage = createMMKV({ id: 'event-chain-storage' });
const LAST_HASH_KEY = 'event_chain_last_hash';

export interface ChainEvent {
  id: string;
  type: string;
  payload: any;
  timestamp: number;
  previousHash: string;
  hash: string;
}

export class EventChainService {
  
  private getLastHash(): string {
    return storage.getString(LAST_HASH_KEY) || 'GENESIS_HASH';
  }

  private setLastHash(hash: string) {
    storage.set(LAST_HASH_KEY, hash);
  }

  appendEvent(id: string, type: string, payload: any): ChainEvent {
    const previousHash = this.getLastHash();
    const timestamp = Date.now();
    
    // Serialize data deterministically
    const dataString = JSON.stringify({ id, type, payload, timestamp, previousHash });
    
    // Hash
    const hash = QuickCrypto.createHash('sha256')
      .update(dataString)
      .digest('hex');

    this.setLastHash(hash);

    const event: ChainEvent = {
      id,
      type,
      payload,
      timestamp,
      previousHash,
      hash
    };

    return event;
  }

  verifyChain(events: ChainEvent[]): boolean {
    let currentHash = events[0]?.previousHash;
    for (const event of events) {
      if (event.previousHash !== currentHash) {
        console.error('[EventChainService] Chain broken! Previous hash mismatch.');
        return false;
      }
      const dataString = JSON.stringify({
        id: event.id,
        type: event.type,
        payload: event.payload,
        timestamp: event.timestamp,
        previousHash: event.previousHash
      });
      const computed = QuickCrypto.createHash('sha256').update(dataString).digest('hex');
      if (computed !== event.hash) {
        console.error(`[EventChainService] Chain broken! Hash mismatch at event ${event.id}.`);
        return false;
      }
      currentHash = event.hash;
    }
    return true;
  }
}

export const eventChainService = new EventChainService();
