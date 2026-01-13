/**
 * RecordingPage 전용 타입 정의
 */

// STT 상태 타입
export type SttStatus = "idle" | "connecting" | "streaming" | "error";

// WebSocket STT 메시지 타입
export interface SttMessage {
  type: "transcription" | "silence" | "connected" | "error";
  text?: string;
  is_final?: boolean;
  is_flush?: boolean;
  session_id?: string;
  message?: string;
}

// Transcript 항목 타입
export interface TranscriptItem {
  speaker: string;
  speakerNumber: number;
  time: string;
  text: string;
  isFlush?: boolean;
}

// useSttStream 결과 타입
export interface UseSttStreamResult {
  status: SttStatus;
  transcript: string;
  partialText: string;
  errorMessage: string;
  sessionId: string | null;
  start: (externalStream?: MediaStream) => Promise<void>;
  stop: () => void;
  sendControl: (action: string) => void;
}

// useAudioRecorder 결과 타입
export interface UseAudioRecorderResult {
  isRecording: boolean;
  isPaused: boolean;
  recordingTime: number;
  audioBlob: Blob | null;
  startRecording: (stream: MediaStream) => void;
  stopRecording: () => Promise<Blob | null>;
  pauseRecording: () => void;
  resumeRecording: () => void;
  error: Error | null;
}

// useWaveformAnimation 결과 타입
export interface UseWaveformAnimationResult {
  audioLevels: number[];
  setupWaveform: (stream: MediaStream) => void;
  cleanup: () => void;
}
