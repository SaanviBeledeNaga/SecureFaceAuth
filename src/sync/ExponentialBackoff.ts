export class ExponentialBackoff {
  private baseDelayMs = 1000;
  private maxDelayMs = 60000;
  private maxRetries = 5;
  
  async execute<T>(operation: () => Promise<T>): Promise<T> {
    let attempt = 0;
    
    while (attempt < this.maxRetries) {
      try {
        return await operation();
      } catch (error: any) {
        attempt++;
        if (attempt >= this.maxRetries) {
          throw new Error(`Failed after ${this.maxRetries} attempts. Last error: ${error.message}`);
        }
        
        // Jitter: random 0-20% added
        const delay = Math.min(this.baseDelayMs * Math.pow(2, attempt - 1), this.maxDelayMs);
        const jitter = delay * (Math.random() * 0.2);
        
        await new Promise(resolve => setTimeout(() => resolve(undefined), delay + jitter));
      }
    }
    
    throw new Error('Unreachable');
  }
}
