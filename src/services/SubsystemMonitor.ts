export type SubsystemId = 'ML' | 'Camera' | 'Database' | 'Scheduler' | 'Encryption' | 'Sync';
export type HealthStatus = 'Healthy' | 'Warning' | 'Failing' | 'Dead';

interface SubsystemHealth {
  id: SubsystemId;
  status: HealthStatus;
  lastCheck: number;
  failureCount: number;
}

export class SubsystemMonitor {
  private healthStates: Map<SubsystemId, SubsystemHealth> = new Map();

  constructor() {
    const systems: SubsystemId[] = ['ML', 'Camera', 'Database', 'Scheduler', 'Encryption', 'Sync'];
    systems.forEach(id => {
      this.healthStates.set(id, { id, status: 'Healthy', lastCheck: Date.now(), failureCount: 0 });
    });
  }

  reportHealth(id: SubsystemId, status: HealthStatus) {
    const current = this.healthStates.get(id);
    if (current) {
      if (status !== 'Healthy' && current.status === 'Healthy') {
        current.failureCount += 1;
      } else if (status === 'Healthy') {
        current.failureCount = 0; // reset on healthy report
      }
      current.status = status;
      current.lastCheck = Date.now();
      this.healthStates.set(id, current);
    }
  }

  getHealth(id: SubsystemId): SubsystemHealth | undefined {
    return this.healthStates.get(id);
  }

  getAllStates(): SubsystemHealth[] {
    return Array.from(this.healthStates.values());
  }
}

export const subsystemMonitor = new SubsystemMonitor();
