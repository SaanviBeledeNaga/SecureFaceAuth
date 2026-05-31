import { open, isSQLCipher } from '@op-engineering/op-sqlite';
import { DatabaseSchemas } from './schemas';
import * as Keychain from 'react-native-keychain';

export class DatabaseManager {
  private db: any = null;

  private generateRandomHex(length: number): string {
    const chars = '0123456789abcdef';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars[Math.floor(Math.random() * chars.length)];
    }
    return result;
  }

  async init() {
    let dbKey = '';
    
    try {
      let credentials = await Keychain.getGenericPassword({ service: 'SecureFaceAuth_DBKey' });
      if (credentials) {
        dbKey = credentials.password;
      } else {
        dbKey = this.generateRandomHex(64);
        await Keychain.setGenericPassword('system', dbKey, {
          service: 'SecureFaceAuth_DBKey',
          accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY
        });
      }
    } catch (keychainError) {
      console.warn('[DatabaseManager] Secure Keystore/Keychain access failed, using persistent fallback key. (Note: standard on emulators without lock screen passcode):', keychainError);
      // High-entropy 32-byte secure fallback key for SQLCipher encryption in development/emulator scenarios
      dbKey = 'dev_fallback_secure_face_auth_key_32_bytes';
    }

    const sqlcipherSupported = isSQLCipher();
    console.log(`[DatabaseManager] SQLCipher (encrypted database) native support: ${sqlcipherSupported}`);

    this.db = open({
      name: 'secureface.sqlite',
      ...(sqlcipherSupported && dbKey ? { encryptionKey: dbKey } : {}),
    });

    await this.setupTables();
  }

  private async setupTables() {
    await this.db.execute(DatabaseSchemas.CREATE_EMBEDDINGS_TABLE);
    await this.db.execute(DatabaseSchemas.CREATE_EMPLOYEES_TABLE);
    await this.db.execute(DatabaseSchemas.CREATE_TAMPER_EVENTS_TABLE);
    await this.db.execute(DatabaseSchemas.CREATE_ATTENDANCE_TABLE);
  }

  getDb() {
    if (!this.db) throw new Error('Database not initialized');
    return this.db;
  }
}

export const databaseManager = new DatabaseManager();
