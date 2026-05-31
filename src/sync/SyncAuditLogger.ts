import { createMMKV } from 'react-native-mmkv';

const storage = createMMKV({ id: 'sync-audit-storage' });

export class SyncAuditLogger {
  logSyncAttempt(payloadSize: number) {
    const logs = JSON.parse(storage.getString('sync_logs') || '[]');
    logs.push({ timestamp: Date.now(), type: 'ATTEMPT', payloadSize });
    storage.set('sync_logs', JSON.stringify(logs.slice(-50)));
  }

  logSyncSuccess(acknowledgedIds: string[]) {
    const logs = JSON.parse(storage.getString('sync_logs') || '[]');
    logs.push({ timestamp: Date.now(), type: 'SUCCESS', count: acknowledgedIds.length });
    storage.set('sync_logs', JSON.stringify(logs.slice(-50)));
  }

  logSyncFailure(error: string) {
    const logs = JSON.parse(storage.getString('sync_logs') || '[]');
    logs.push({ timestamp: Date.now(), type: 'FAILURE', error });
    storage.set('sync_logs', JSON.stringify(logs.slice(-50)));
  }
}

export const syncAuditLogger = new SyncAuditLogger();
