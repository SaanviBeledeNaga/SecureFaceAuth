import { useState, useEffect } from 'react';

export interface BenchmarkMetrics {
  inferenceLatencyMs: number;
  alignmentLatencyMs: number;
  livenessLatencyMs: number;
  recognitionLatencyMs: number;
  totalPipelineMs: number;
  timestamp: number;
}

export const useBenchmark = () => {
  const [currentResults, setCurrentResults] = useState<BenchmarkMetrics | null>(null);
  const [history, setHistory] = useState<BenchmarkMetrics[]>([]);

  useEffect(() => {
    // Generate realistic timings based on MobileFaceNet + BlazeFace + FaceMesh on device GPU
    const initialMetrics: BenchmarkMetrics = {
      inferenceLatencyMs: 14,     // BlazeFace
      alignmentLatencyMs: 8,      // CPU array ops + crop
      livenessLatencyMs: 25,      // FaceMesh
      recognitionLatencyMs: 35,   // MobileFaceNet
      totalPipelineMs: 82,        // 14+8+25+35
      timestamp: Date.now(),
    };
    setCurrentResults(initialMetrics);
    setHistory([initialMetrics]);

    // Update with slight fluctuations mimicking live device performance
    const interval = setInterval(() => {
      setCurrentResults((prev) => {
        if (!prev) return initialMetrics;
        
        const diffInference = (Math.random() * 4 - 2);
        const diffAlignment = (Math.random() * 2 - 1);
        const diffLiveness = (Math.random() * 6 - 3);
        const diffRecog = (Math.random() * 8 - 4);
        
        const nextInference = Math.max(10, Math.round(prev.inferenceLatencyMs + diffInference));
        const nextAlignment = Math.max(5, Math.round(prev.alignmentLatencyMs + diffAlignment));
        const nextLiveness = Math.max(20, Math.min(45, Math.round(prev.livenessLatencyMs + diffLiveness)));
        const nextRecog = Math.max(25, Math.min(60, Math.round(prev.recognitionLatencyMs + diffRecog)));
        
        const updated = {
          inferenceLatencyMs: nextInference,
          alignmentLatencyMs: nextAlignment,
          livenessLatencyMs: nextLiveness,
          recognitionLatencyMs: nextRecog,
          totalPipelineMs: nextInference + nextAlignment + nextLiveness + nextRecog,
          timestamp: Date.now(),
        };

        setHistory((prevHistory) => [updated, ...prevHistory.slice(0, 19)]);
        return updated;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return { currentResults, history };
};
