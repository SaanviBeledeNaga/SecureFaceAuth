import QuickCrypto from 'react-native-quick-crypto';
import * as Keychain from 'react-native-keychain';
import { Buffer } from '@craftzdog/react-native-buffer';

export class EncryptionService {
  private secretKey: any = null;

  async initKey() {
    // 1. Check keychain for existing key
    const credentials = await Keychain.getGenericPassword({ service: 'SecureFaceAuth_DataKey' });
    if (credentials) {
      this.secretKey = Buffer.from(credentials.password, 'hex');
    } else {
      // 2. Generate new AES-256 key
      this.secretKey = QuickCrypto.randomBytes(32);
      await Keychain.setGenericPassword('system', this.secretKey.toString('hex'), {
        service: 'SecureFaceAuth_DataKey',
        accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY
      });
    }
  }

  encryptData(data: string): { iv: string, cipherText: string } {
    if (!this.secretKey) throw new Error('Encryption key not initialized');
    
    const iv = QuickCrypto.randomBytes(16);
    const cipher = QuickCrypto.createCipheriv('aes-256-gcm', this.secretKey, iv);
    
    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag().toString('hex');
    
    return {
      iv: iv.toString('hex'),
      // Storing authTag appended to ciphertext for GCM
      cipherText: encrypted + authTag
    };
  }

  decryptData(encrypted: string, ivStr: string): string {
    if (!this.secretKey) throw new Error('Encryption key not initialized');
    
    const iv = Buffer.from(ivStr, 'hex');
    const authTag = Buffer.from(encrypted.slice(-32), 'hex');
    const cipherText = encrypted.slice(0, -32);

    const decipher = QuickCrypto.createDecipheriv('aes-256-gcm', this.secretKey, iv);
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(cipherText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }
}

export const encryptionService = new EncryptionService();
