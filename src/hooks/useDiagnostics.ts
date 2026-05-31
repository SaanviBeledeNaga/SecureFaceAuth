import { useState, useEffect } from 'react';

export interface DiagnosticsMetrics {
  cpuUsage: number;
  ramUsageMb: number;
  thermalStatus: number;
  tamperStatus: {
    isRooted: boolean;
    isEmulator: boolean;
  };
}

export interface TimelineEvent {
  time: string;
  title: string;
  latencyMs?: number;
  status: 'success' | 'warning' | 'error';
}

export const useDiagnostics = () => {
  const [metrics, setMetrics] = useState<DiagnosticsMetrics>({
    cpuUsage: 12,
    ramUsageMb: 245,
    thermalStatus: 36.5,
    tamperStatus: {
      isRooted: false,
      isEmulator: false,
    },
  });

  const [pipelineState, setPipelineState] = useState({
    recentEvents: [
      { time: '10:45:12', title: 'Face Alignment', latencyMs: 14, status: 'success' as const },
      { time: '10:45:12', title: 'Inference Run', latencyMs: 24, status: 'success' as const },
      { time: '10:45:13', title: 'Liveness Match', latencyMs: 48, status: 'success' as const },
    ],
  });

  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate real-time hardware telemetry updates
      setMetrics((prev) => ({
        cpuUsage: Math.max(5, Math.min(85, Math.round(prev.cpuUsage + (Math.random() * 10 - 5)))),
        ramUsageMb: Math.max(180, Math.min(420, Math.round(prev.ramUsageMb + (Math.random() * 8 - 4)))),
        thermalStatus: Number((prev.thermalStatus + (Math.random() * 0.4 - 0.2)).toFixed(1)),
        tamperStatus: prev.tamperStatus,
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return { metrics, pipelineState };
};
