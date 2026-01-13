/**
 * RecordingPage 전용 Audio 모듈
 * 
 * [디렉토리 구조]
 * audio/
 *   hooks/
 *     useSttStream.ts      - WebSocket STT 스트림 처리
 *     useAudioRecorder.ts  - MediaRecorder 녹음 처리
 *     useWaveformAnimation.ts - 파형 애니메이션 처리
 *   utils/
 *     formatTime.ts        - 시간 포맷팅
 *     speakerColor.ts      - 화자 색상 관리
 *     transcriptConverter.ts - Transcript 변환
 *   types.ts               - 타입 정의
 *   index.ts               - re-export
 */

// Types
export type {
  SttStatus,
  SttMessage,
  TranscriptItem,
  UseSttStreamResult,
  UseAudioRecorderResult,
  UseWaveformAnimationResult,
} from "./types";

// Hooks
export { useSttStream } from "./hooks/useSttStream";
export { useAudioRecorder } from "./hooks/useAudioRecorder";
export { useWaveformAnimation } from "./hooks/useWaveformAnimation";

// Utils
export { formatTime } from "./utils/formatTime";
export { getSpeakerColor } from "./utils/speakerColor";
export { convertToTranscriptItems } from "./utils/transcriptConverter";
