/**
 * RecordingPage 전용 타입 정의
 */

/**
 * STT (Speech-to-Text) 스트리밍 상태.
 * 
 * Values:
 *   idle: 대기 상태 (초기 상태).
 *   connecting: WebSocket 연결 시도 중.
 *   streaming: 연결됨 및 데이터 스트리밍 중.
 *   error: 오류 발생 상태.
 */
export type SttStatus = "idle" | "connecting" | "streaming" | "error";

/**
 * WebSocket을 통해 수신되는 STT 메시지 구조.
 * 
 * Properties:
 *   type: 메시지 유형 ("transcription", "silence", "connected", "error").
 *   text: 변환된 텍스트 (transcription 유형일 때).
 *   is_final: 최종 확정된 텍스트인지 여부.
 *   is_flush: 버퍼가 플러시된 텍스트인지 여부.
 *   session_id: 세션 ID (connected 유형일 때).
 *   message: 에러 메시지 (error 유형일 때).
 */
export interface SttMessage {
  type: "transcription" | "silence" | "connected" | "error";
  text?: string;
  is_final?: boolean;
  is_flush?: boolean;
  session_id?: string;
  message?: string;
}

/**
 * 화면에 표시될 개별 대화 항목 (Transcript).
 * 
 * Properties:
 *   speaker: 화자 이름 (예: "Speaker 1").
 *   speakerNumber: 화자 식별 번호 (색상 매핑용).
 *   time: 발화 시간 (MM:SS 형식).
 *   text: 발화 내용.
 *   isFlush: 버퍼 플러시로 생성된 항목인지 여부.
 */
export interface TranscriptItem {
  speaker: string;
  speakerNumber: number;
  time: string;
  text: string;
  isFlush?: boolean;
}

/**
 * useSttStream 훅의 반환 값.
 * 
 * Properties:
 *   status: 현재 STT 연결 상태.
 *   transcript: 누적된 전체 변환 텍스트.
 *   partialText: 현재 변환 중인 임시 텍스트.
 *   errorMessage: 발생한 에러 메시지.
 *   sessionId: WebSocket 세션 ID.
 *   start: STT 스트리밍 시작 함수.
 *   stop: STT 스트리밍 중지 함수.
 *   sendControl: WebSocket 제어 메시지 전송 함수.
 */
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

/**
 * useAudioRecorder 훅의 반환 값.
 * 
 * Properties:
 *   isRecording: 녹음 진행 중 여부.
 *   isPaused: 일시정지 상태 여부.
 *   recordingTime: 현재 녹음 시간 (초).
 *   audioBlob: 녹음 완료된 오디오 Blob.
 *   startRecording: 녹음 시작 함수.
 *   stopRecording: 녹음 중지 및 결과 반환 함수.
 *   pauseRecording: 녹음 일시정지 함수.
 *   resumeRecording: 녹음 재개 함수.
 *   error: 발생한 에러 객체.
 */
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

/**
 * useWaveformAnimation 훅의 반환 값.
 * 
 * Properties:
 *   audioLevels: 시각화를 위한 오디오 레벨 배열 (0.0 ~ 1.0).
 *   setupWaveform: 오디오 스트림 분석 시작 함수.
 *   cleanup: 리소스 정리 함수.
 */
export interface UseWaveformAnimationResult {
  audioLevels: number[];
  setupWaveform: (stream: MediaStream) => void;
  cleanup: () => void;
}

/**
 * useTranscript 훅의 반환 값.
 * 
 * Properties:
 *   transcript: 전체 Transcript 항목 배열.
 *   visibleTranscript: 화면에 표시할 Transcript 항목 배열 (상태에 따라 필터링 가능).
 *   currentSpeaker: 현재 발화 중인 화자 이름.
 *   currentText: 현재 발화 중인 텍스트.
 */
export interface UseTranscriptResult {
  transcript: TranscriptItem[];
  visibleTranscript: TranscriptItem[];
  currentSpeaker: string;
  currentText: string;
}

/**
 * useRecordingSession 훅의 반환 값 (통합 인터페이스).
 * 
 * Properties:
 *   isRecording: 녹음 중 여부.
 *   isPaused: 일시정지 여부.
 *   recordingTime: 진행 시간 (초).
 *   wsStatus: STT 연결 상태.
 *   partialText: 실시간 변환 중인 텍스트.
 *   errorMessage: 에러 메시지.
 *   audioLevels: 파형 데이터.
 *   transcriptData: 대화 기록 데이터.
 *   wsSessionId: WebSocket 세션 ID.
 *   startSession: 세션(녹음+STT) 시작 함수.
 *   stopSession: 세션 종료 함수.
 *   pauseSession: 세션 일시정지 함수.
 *   resumeSession: 세션 재개 함수.
 *   cleanupSession: 세션 정리 함수.
 */
export interface UseRecordingSessionResult {
  // 상태
  isRecording: boolean;
  isPaused: boolean;
  recordingTime: number;
  wsStatus: SttStatus;
  partialText: string;
  errorMessage: string;
  audioLevels: number[];
  
  // 데이터
  transcriptData: UseTranscriptResult;
  wsSessionId: string | null;
  
  // 액션
  startSession: () => Promise<void>;
  stopSession: (onStop?: (audioBlob: Blob | null) => void) => Promise<void>;
  pauseSession: () => void;
  resumeSession: () => void;
  cleanupSession: () => void;
}
