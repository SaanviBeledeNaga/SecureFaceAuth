import NetInfo from '@react-native-community/netinfo';
import { createMMKV } from 'react-native-mmkv';

const storage = createMMKV({ id: 'network-manager-storage' });

export class NetworkManager {
  private isConnected = false;
  private connectionType = 'unknown';

  init() {
    NetInfo.addEventListener(state => {
      this.isConnected = state.isConnected ?? false;
      this.connectionType = state.type;
    });
  }

  isOnline() {
    return this.isConnected;
  }

  getOptimalChunkSize(): number {
    // Return number of events per chunk based on connection quality
    if (this.connectionType === 'wifi') return 100;
    if (this.connectionType === 'cellular') return 50;
    return 20; // 2G/Edge
  }
}

export const networkManager = new NetworkManager();
