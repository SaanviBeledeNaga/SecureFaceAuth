export class SessionManager {
  private nonce: string | null = null;
  startSession() { this.nonce = 'nonce_' + Date.now(); }
  getNonce() { return this.nonce; }
  endSession() { this.nonce = null; }
}
export const sessionManager = new SessionManager();
