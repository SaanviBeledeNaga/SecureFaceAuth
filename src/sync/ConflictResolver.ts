export class ConflictResolver {
  resolve(localEvent: any, serverEvent: any) {
    // LWW (Last Write Wins) based on timestamp
    if (serverEvent.timestamp > localEvent.timestamp) {
      return serverEvent;
    }
    return localEvent;
  }
}
export const conflictResolver = new ConflictResolver();
