import { createMMKV } from 'react-native-mmkv';

const storage = createMMKV({ id: 'rate-limiter-storage' });

export class RateLimiter {
  private failedAttempts = 0;
  private lockoutUntil = 0;

  recordFailure() {
    this.failedAttempts++;
    if (this.failedAttempts >= 10) {
      // 5 min cooldown
      this.lockoutUntil = Date.now() + 5 * 60 * 1000;
    } else if (this.failedAttempts >= 5) {
      // 30s cooldown
      this.lockoutUntil = Date.now() + 30 * 1000;
    }
    storage.set('failedAttempts', this.failedAttempts);
    storage.set('lockoutUntil', this.lockoutUntil);
  }

  recordSuccess() {
    this.failedAttempts = 0;
    this.lockoutUntil = 0;
    storage.remove('failedAttempts');
    storage.remove('lockoutUntil');
  }

  isLockedOut(): { locked: boolean, remainingMs: number } {
    const storedUntil = storage.getNumber('lockoutUntil') || 0;
    if (storedUntil > Date.now()) {
      return { locked: true, remainingMs: storedUntil - Date.now() };
    }
    return { locked: false, remainingMs: 0 };
  }
}

export const rateLimiter = new RateLimiter();
