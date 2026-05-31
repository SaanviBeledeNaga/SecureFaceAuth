import { createMMKV } from 'react-native-mmkv';

export const SecureStore = createMMKV({
  id: 'secure-store',
  encryptionKey: 'we-would-use-keychain-here-in-production' // In prod, load from Keychain
});
