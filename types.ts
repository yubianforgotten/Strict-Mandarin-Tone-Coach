export interface ToneAnalysisResult {
  passed: boolean;
  detected_tone: string;
  target_tone: string;
  score: number;
  feedback_text: string;
  correction_method: string | null;
}

export enum RecorderStatus {
  IDLE = 'IDLE',
  RECORDING = 'RECORDING',
  PROCESSING = 'PROCESSING',
  FINISHED = 'FINISHED'
}
