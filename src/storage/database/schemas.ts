// This defines the structure for our SQLCipher tables

export const DatabaseSchemas = {
  VERSION: 1,
  
  CREATE_EMBEDDINGS_TABLE: `
    CREATE TABLE IF NOT EXISTS embeddings (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      encrypted_data TEXT NOT NULL,
      model_name TEXT NOT NULL,
      model_version TEXT NOT NULL,
      dimension INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );
  `,
  CREATE_EMPLOYEES_TABLE: `
    CREATE TABLE IF NOT EXISTS employees (
      employee_id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
  `,
  
  CREATE_TAMPER_EVENTS_TABLE: `
    CREATE TABLE IF NOT EXISTS tamper_events (
      id TEXT PRIMARY KEY,
      event_type TEXT NOT NULL,
      severity TEXT NOT NULL,
      details TEXT,
      timestamp INTEGER NOT NULL,
      synced INTEGER DEFAULT 0
    );
  `,

  CREATE_ATTENDANCE_TABLE: `
    CREATE TABLE IF NOT EXISTS attendance_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      employee_name TEXT,
      timestamp INTEGER NOT NULL,
      system_mode TEXT NOT NULL,
      confidence_score REAL NOT NULL,
      spoof_risk TEXT NOT NULL,
      status TEXT NOT NULL,
      device_id TEXT NOT NULL,
      synced INTEGER DEFAULT 0,
      event_chain_hash TEXT NOT NULL
    );
  `
};
