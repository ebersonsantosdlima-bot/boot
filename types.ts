
export type SignalType = 'CALL' | 'PUT' | 'WAIT';

export interface AnalysisResult {
  signal: SignalType;
  confidence: number;
  reasoning: string;
  supportLevel?: string;
  resistanceLevel?: string;
  trend: 'UP' | 'DOWN' | 'SIDEWAYS';
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  image: string;
  result: AnalysisResult;
}
