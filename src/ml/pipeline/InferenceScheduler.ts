import { systemModeManager } from '../../modes/SystemModeManager';
import { powerModeManager } from '../../modes/PowerModeManager';

export type Priority = 'CRITICAL' | 'HIGH' | 'NORMAL' | 'LOW';

interface Task {
  id: string;
  priority: Priority;
  execute: () => Promise<any>;
}

export class InferenceScheduler {
  private queue: Task[] = [];
  private isProcessing = false;

  enqueue(task: Task) {
    this.queue.push(task);
    this.queue.sort((a, b) => this.getPriorityWeight(b.priority) - this.getPriorityWeight(a.priority));
    this.processNext();
  }

  private async processNext() {
    if (this.isProcessing || this.queue.length === 0) return;

    this.isProcessing = true;
    const task = this.queue.shift();
    
    if (task) {
      try {
        await task.execute();
      } catch (e) {
        console.error(`[InferenceScheduler] Task ${task.id} failed:`, e);
      }
    }
    
    this.isProcessing = false;
    this.processNext();
  }

  private getPriorityWeight(priority: Priority): number {
    switch (priority) {
      case 'CRITICAL': return 4;
      case 'HIGH': return 3;
      case 'NORMAL': return 2;
      case 'LOW': return 1;
      default: return 0;
    }
  }

  getQueueDepth(): number {
    return this.queue.length;
  }

  clearQueue() {
    this.queue = [];
  }
}

export const inferenceScheduler = new InferenceScheduler();
