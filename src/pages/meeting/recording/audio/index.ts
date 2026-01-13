/**
 * RecordingPage 전용 Audio 모듈.
 * 
 * 녹음 페이지에서 사용되는 Hooks, Utils, Types를 통합하여 관리합니다.
 * 
 * Directory Structure:
 *   audio/
 *     hooks/
 *       useSttStream.ts        - WebSocket STT 스트림 처리
 *       useAudioRecorder.ts    - MediaRecorder 녹음 처리
 *       useWaveformAnimation.ts - 파형 애니메이션 처리
 *       useTranscript.ts       - Transcript 관리 처리
 *       useRecordingSession.ts - 녹음 세션 통합 관리 (Facade Hook)
 *     utils/
 *       formatTime.ts          - 시간 포맷팅
 *       speakerColor.ts        - 화자 색상 관리
 *       transcriptConverter.ts - Transcript 변환
 *     types.ts                 - 타입 정의
 *     index.ts                 - 모듈 진입점 (Re-export)
 */

// Types
export type {
  SttStatus,
  SttMessage,
  TranscriptItem,
  UseSttStreamResult,
  UseAudioRecorderResult,
  UseWaveformAnimationResult,
  UseTranscriptResult,
  UseRecordingSessionResult,
} from "./types";

// Hooks
export { useSttStream } from "./hooks/useSttStream";
export { useAudioRecorder } from "./hooks/useAudioRecorder";
export { useWaveformAnimation } from "./hooks/useWaveformAnimation";
export { useTranscript } from "./hooks/useTranscript";
export { useRecordingSession } from "./hooks/useRecordingSession";

// Utils
export { formatTime } from "./utils/formatTime";
export { getSpeakerColor } from "./utils/speakerColor";
export { convertToTranscriptItems } from "./utils/transcriptConverter";
