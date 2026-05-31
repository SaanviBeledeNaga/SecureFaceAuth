export class BenchmarkService {
  private metrics: any[] = [];

  recordMetric(name: string, latencyMs: number) {
    this.metrics.push({ name, latencyMs, timestamp: Date.now() });
  }

  getSummary() {
    const summary: Record<string, { avg: number, count: number }> = {};
    for (const m of this.metrics) {
      if (!summary[m.name]) summary[m.name] = { avg: 0, count: 0 };
      summary[m.name].avg = (summary[m.name].avg * summary[m.name].count + m.latencyMs) / (summary[m.name].count + 1);
      summary[m.name].count++;
    }
    return summary;
  }
}
export const benchmarkService = new BenchmarkService();
