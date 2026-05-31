import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

export class IdempotencyManager {
  private usedKeys: Set<string> = new Set(); // In-memory for current session

  generateKey(): string {
    return uuidv4();
  }

  registerKey(key: string): boolean {
    if (this.usedKeys.has(key)) {
      return false; // Duplicate payload
    }
    this.usedKeys.add(key);
    return true;
  }
}

export const idempotencyManager = new IdempotencyManager();
