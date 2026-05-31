import { attendanceRepository } from '../storage/repositories/AttendanceRepository';
import { networkManager } from './NetworkManager';
import { ExponentialBackoff } from './ExponentialBackoff';

export class SyncService {
    private backoff = new ExponentialBackoff();
    private isSyncing = false;

    async syncAll(): Promise<void> {
        if (this.isSyncing) return;
        if (!networkManager.isOnline()) {
            console.log('[SyncService] Offline. Skipping sync.');
            return;
        }

        this.isSyncing = true;
        try {
            const pendingLogs = await attendanceRepository.getPendingSyncLogs();
            if (pendingLogs.length === 0) {
                console.log('[SyncService] No pending records to sync.');
                return;
            }

            console.log(`[SyncService] Starting sync for ${pendingLogs.length} records.`);

            // Use the optimal chunk size based on network condition
            const chunkSize = networkManager.getOptimalChunkSize();
            
            for (let i = 0; i < pendingLogs.length; i += chunkSize) {
                const chunk = pendingLogs.slice(i, i + chunkSize);
                const ids = chunk.map(log => log.id);

                await this.backoff.execute(async () => {
                    const promises = chunk.map(log => 
                        fetch('http://192.168.1.35:8090/api/collections/attendance_logs/records', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                userId: log.userId,
                                employeeName: log.employeeName,
                                confidenceScore: log.confidenceScore,
                                timestamp: log.timestamp,
                                spoofRisk: log.spoofRisk,
                                status: log.status,
                                deviceId: log.deviceId,
                                eventChainHash: log.eventChainHash
                            })
                        }).then(res => {
                            if (!res.ok) throw new Error('Failed to sync log: ' + res.status);
                        })
                    );
                    
                    await Promise.all(promises);
                    
                    // On success, mark as synced
                    await attendanceRepository.markAsSynced(ids);
                    return true;
                });
            }

            // Finally, purge all synced records as required by privacy policy
            await attendanceRepository.purgeSyncedRecords();

        } catch (e) {
            console.error('[SyncService] Sync failed:', e);
        } finally {
            this.isSyncing = false;
        }
    }

    startAutoSync() {
        // Automatically try to sync every 5 minutes if online
        setInterval(() => {
            this.syncAll();
        }, 5 * 60 * 1000);
        
        // Also could hook into NetInfo to trigger on reconnect
    }
}

export const syncService = new SyncService();
