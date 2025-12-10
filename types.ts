export enum AnalysisStatus {
  IDLE = 'IDLE',
  RECORDING = 'RECORDING',
  ANALYZING = 'ANALYZING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export enum SocialContext {
  CASUAL = 'Casual Social',
  PROFESSIONAL = 'Professional/Work',
  DATING = 'Dating/Romantic',
  FAMILY = 'Family Interaction',
  CONFLICT = 'Conflict Resolution'
}

export enum InputMode {
  LIVE = 'LIVE',
  UPLOAD = 'UPLOAD'
}

export type AnalysisPayload =
  | { type: 'live'; image: string; audio: string }
  | { type: 'video'; data: string; mimeType: string };

export interface EmotionalSpectrum {
  joy: number;
  sadness: number;
  anger: number;
  surprise: number;
  fear: number;
  trust: number;
}

export interface EmotiAnalysis {
  visualAnalysis: string;
  auditoryAnalysis: string;
  discrepancyCheck: string;
  finalCue: string;
  confidenceScore: number; // 0-100
  emotionalValence: number; // -10 (Negative) to 10 (Positive)
  emotionalSpectrum: EmotionalSpectrum;
  coachingTips: string[];
  timestamp: number;
}

export interface HistoryItem extends EmotiAnalysis {
  id: string;
  context: SocialContext;
}

export interface ChartDataPoint {
  time: string;
  valence: number;
  confidence: number;
}