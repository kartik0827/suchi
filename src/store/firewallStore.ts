import { create } from 'zustand';

export type LogEvent = {
  id: string;
  type: 'pass' | 'intercept' | 'correct';
  message: string;
  timestamp: number;
};

export type PipelineStage = 'idle' | 'llm' | 'interceptor' | 'rag' | 'output';

interface FirewallState {
  activeScenarioId: string;
  pipelineStage: PipelineStage;
  isStreaming: boolean;
  settings: {
    threshold: number;
    speed: number;
    autoCorrect: boolean;
    model: string;
  };
  logs: LogEvent[];
  stats: {
    tokensStreamed: number;
    hallucinationsCaught: number;
    totalLatency: number;
  };
  activeDocIds: string[];
  
  // Actions
  setActiveScenario: (id: string) => void;
  setPipelineStage: (stage: PipelineStage) => void;
  setIsStreaming: (isStreaming: boolean) => void;
  updateSettings: (settings: Partial<FirewallState['settings']>) => void;
  addLog: (log: Omit<LogEvent, 'id' | 'timestamp'>) => void;
  incrementTokens: (count: number) => void;
  addHallucinationCaught: (latency: number) => void;
  setActiveDocs: (docIds: string[]) => void;
  resetSimulation: () => void;
}

export const useFirewallStore = create<FirewallState>((set) => ({
  activeScenarioId: 'financial',
  pipelineStage: 'idle',
  isStreaming: false,
  settings: {
    threshold: 0.85,
    speed: 40, // ms per token
    autoCorrect: true,
    model: 'GPT-4o',
  },
  logs: [],
  stats: {
    tokensStreamed: 0,
    hallucinationsCaught: 0,
    totalLatency: 0,
  },
  activeDocIds: [],

  setActiveScenario: (id) => set({ activeScenarioId: id }),
  setPipelineStage: (stage) => set({ pipelineStage: stage }),
  setIsStreaming: (isStreaming) => set({ isStreaming }),
  updateSettings: (newSettings) => set((state) => ({ 
    settings: { ...state.settings, ...newSettings } 
  })),
  addLog: (log) => set((state) => ({
    logs: [
      {
        ...log,
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
      },
      ...state.logs,
    ].slice(0, 50), // keep last 50
  })),
  incrementTokens: (count) => set((state) => ({
    stats: { ...state.stats, tokensStreamed: state.stats.tokensStreamed + count }
  })),
  addHallucinationCaught: (latency) => set((state) => ({
    stats: { 
      ...state.stats, 
      hallucinationsCaught: state.stats.hallucinationsCaught + 1,
      totalLatency: state.stats.totalLatency + latency,
    }
  })),
  setActiveDocs: (docIds) => set({ activeDocIds: docIds }),
  resetSimulation: () => set(() => ({
    logs: [],
    stats: { tokensStreamed: 0, hallucinationsCaught: 0, totalLatency: 0 },
    activeDocIds: [],
    pipelineStage: 'idle',
    isStreaming: false,
  }))
}));
