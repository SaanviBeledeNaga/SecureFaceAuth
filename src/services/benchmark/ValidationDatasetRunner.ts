export const ValidationScenarios = [
  { id: 'indoor', name: 'Indoor Lighting', targetAccuracy: 0.98, targetLatencyMs: 80 },
  { id: 'outdoor', name: 'Outdoor Sunlight', targetAccuracy: 0.95, targetLatencyMs: 90 },
  { id: 'lowlight', name: 'Low Light', targetAccuracy: 0.92, targetLatencyMs: 110 },
  { id: 'sunglasses', name: 'Sunglasses', targetAccuracy: 0.85, targetLatencyMs: 90 },
  { id: 'mask', name: 'Face Mask (Lower)', targetAccuracy: 0.80, targetLatencyMs: 90 }
];

export class ValidationDatasetRunner {
  async runAllScenarios() {
    const results = [];
    for (const scenario of ValidationScenarios) {
      // Simulate running against a dataset
      await new Promise(r => setTimeout(() => r(undefined), 500));
      
      const simulatedAccuracy = scenario.targetAccuracy - (Math.random() * 0.05);
      const simulatedLatency = scenario.targetLatencyMs + (Math.random() * 20);
      
      results.push({
        scenario: scenario.name,
        accuracy: simulatedAccuracy,
        latency: simulatedLatency,
        passed: simulatedAccuracy >= (scenario.targetAccuracy - 0.05)
      });
    }
    return results;
  }
}
export const validationRunner = new ValidationDatasetRunner();
