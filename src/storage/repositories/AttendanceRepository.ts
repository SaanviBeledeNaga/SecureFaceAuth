import { databaseManager } from '../database/DatabaseManager';

export interface AttendanceLog {
  id: string;
  userId: string;
  employeeName: string | null;
  timestamp: number;
  systemMode: string;
  confidenceScore: number;
  spoofRisk: string;
  status: string;
  deviceId: string;
  synced: number;
  eventChainHash: string;
}

export class AttendanceRepository {
  private sha256(ascii: string): string {
    function rightRotate(value: number, amount: number) {
      return (value >>> amount) | (value << (32 - amount));
    }
    
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    const lengthProperty = 'length';
    let i, j;
    
    const result: any[] = [];
    const words: any[] = [];
    const asciiLength = ascii[lengthProperty];
    
    const hash = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ];
    
    const k = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    
    let wordsLength = ((asciiLength + 8) >> 6) + 1;
    for (i = 0; i < wordsLength * 16; i++) words[i] = 0;
    for (i = 0; i < asciiLength; i++) {
      words[i >> 2] |= ascii.charCodeAt(i) << (24 - (i % 4) * 8);
    }
    words[asciiLength >> 2] |= 0x80 << (24 - (asciiLength % 4) * 8);
    words[wordsLength * 16 - 1] = asciiLength * 8;
    
    for (i = 0; i < wordsLength; i++) {
      const w = words.slice(i * 16, (i + 1) * 16);
      const tempHash = [...hash];
      for (j = 0; j < 64; j++) {
        if (j >= 16) {
          const w15 = w[j - 15];
          const s0 = rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3);
          const w2 = w[j - 2];
          const s1 = rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10);
          w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0;
        }
        
        const s1_h = rightRotate(tempHash[4], 6) ^ rightRotate(tempHash[4], 11) ^ rightRotate(tempHash[4], 25);
        const ch = (tempHash[4] & tempHash[5]) ^ (~tempHash[4] & tempHash[6]);
        const temp1 = (tempHash[7] + s1_h + ch + k[j] + (w[j] || 0)) | 0;
        const s0_h = rightRotate(tempHash[0], 2) ^ rightRotate(tempHash[0], 13) ^ rightRotate(tempHash[0], 22);
        const maj = (tempHash[0] & tempHash[1]) ^ (tempHash[0] & tempHash[2]) ^ (tempHash[1] & tempHash[2]);
        const temp2 = (s0_h + maj) | 0;
        
        tempHash.unshift((temp1 + temp2) | 0);
        tempHash[7] = (tempHash[7] + tempHash[8]) | 0;
        tempHash.pop();
      }
      
      for (j = 0; j < 8; j++) {
        hash[j] = (hash[j] + tempHash[j]) | 0;
      }
    }
    
    for (i = 0; i < 8; i++) {
      const hex = (hash[i] >>> 0).toString(16).padStart(8, '0');
      result.push(hex);
    }
    return result.join('');
  }

  /**
   * Log a real authentication attempt into the SQLCipher secure offline queue.
   * Generates a secure SHA-256 hash linked to the previous log to prevent tampering.
   */
  async logAttendance(
    userId: string,
    employeeName: string | null,
    confidenceScore: number,
    systemMode: string,
    spoofRisk: string,
    status: string,
    deviceId: string
  ): Promise<AttendanceLog> {
    try {
      const db = databaseManager.getDb();
      const timestamp = Date.now();
      const id = 'att_' + userId + '_' + timestamp;

      // 1. Retrieve the cryptographic hash of the last log to link the chain
      let previousHash = 'genesis_block';
      const lastLogResult = await db.execute(
        `SELECT event_chain_hash FROM attendance_logs ORDER BY timestamp DESC LIMIT 1;`
      );

      if (lastLogResult.rows.length > 0) {
        previousHash = lastLogResult.rows[0].event_chain_hash as string;
      }

      // 2. Generate the SHA-256 hash for the new log block in pure JS
      const hashInput = `${previousHash}|${userId}|${timestamp}|${confidenceScore}|${systemMode}|${spoofRisk}`;
      const eventChainHash = this.sha256(hashInput);

      // 3. Write the log into the SQLCipher database with synced = 0 (pending)
      await db.execute(
        `INSERT INTO attendance_logs (id, user_id, employee_name, timestamp, system_mode, confidence_score, spoof_risk, status, device_id, synced, event_chain_hash) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          id,
          userId,
          employeeName,
          timestamp,
          systemMode,
          confidenceScore,
          spoofRisk,
          status,
          deviceId,
          0, // 0 = pending sync
          eventChainHash
        ]
      );

      console.log(`[AttendanceRepository] Cryptographically chained offline log saved for: ${userId}`);

      return {
        id,
        userId,
        employeeName,
        timestamp,
        systemMode,
        confidenceScore,
        spoofRisk,
        status,
        deviceId,
        synced: 0,
        eventChainHash
      };
    } catch (e) {
      console.error('[AttendanceRepository] Failed to save offline log:', e);
      throw e;
    }
  }

  /**
   * Fetch all offline attendance logs that are pending synchronization.
   */
  async getPendingSyncLogs(): Promise<AttendanceLog[]> {
    try {
      const db = databaseManager.getDb();
      const result = await db.execute(
        `SELECT * FROM attendance_logs WHERE synced = 0 ORDER BY timestamp ASC;`
      );

      return result.rows.map((row: any) => ({
        id: row.id as string,
        userId: row.user_id as string,
        employeeName: row.employee_name as string | null,
        timestamp: row.timestamp as number,
        systemMode: row.system_mode as string,
        confidenceScore: row.confidence_score as number,
        spoofRisk: row.spoof_risk as string,
        status: row.status as string,
        deviceId: row.device_id as string,
        synced: row.synced as number,
        eventChainHash: row.event_chain_hash as string,
      }));
    } catch (e) {
      console.error('[AttendanceRepository] Failed to fetch pending logs:', e);
      return [];
    }
  }

  /**
   * Mark local records as synced (successfully uploaded to cloud backend).
   */
  async markAsSynced(ids: string[]) {
    if (ids.length === 0) return;
    try {
      const db = databaseManager.getDb();
      const placeholders = ids.map(() => '?').join(',');
      
      await db.execute(
        `UPDATE attendance_logs SET synced = 1 WHERE id IN (${placeholders});`,
        ids
      );
      
      console.log(`[AttendanceRepository] Marked ${ids.length} records as successfully synced.`);
    } catch (e) {
      console.error('[AttendanceRepository] Failed to mark records as synced:', e);
    }
  }

  /**
   * Purge local records that have been successfully synchronized to comply with offline privacy laws.
   */
  async purgeSyncedRecords() {
    try {
      const db = databaseManager.getDb();
      const result = await db.execute(
        `DELETE FROM attendance_logs WHERE synced = 1;`
      );
      console.log(`[AttendanceRepository] Purged local records successfully.`);
    } catch (e) {
      console.error('[AttendanceRepository] Failed to purge synced logs:', e);
    }
  }
}

export const attendanceRepository = new AttendanceRepository();
