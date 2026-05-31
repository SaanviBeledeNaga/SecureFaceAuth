export class KeyManager {
  // Placeholder for asymmetric key handling (e.g. EC P-256)
  getPublicKey() { return 'PUBLIC_KEY'; }
  signData(data: string) { return 'SIGNATURE'; }
}
export const keyManager = new KeyManager();
