export class ReplayGuard {
  private lastTimestamp = 0;
  validate(timestamp: number) {
    if (timestamp <= this.lastTimestamp) return false;
    this.lastTimestamp = timestamp;
    return true;
  }
}
export const replayGuard = new ReplayGuard();
