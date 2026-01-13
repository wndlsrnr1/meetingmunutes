import { useRef, useMemo } from 'react';
import type { TranscriptItem, UseTranscriptResult } from '../types';
import { convertToTranscriptItems } from '../utils/transcriptConverter';

/**
 * WebSocket Transcript 문자열을 파싱하고 누적하여 관리하는 커스텀 훅입니다.
 *
 * 원본 문자열(wsTranscript)이 갱신될 때마다 새로운 문장을 파싱하여 누적된 배열(transcript)을 반환합니다.
 *
 * Args:
 *   wsTranscript: 줄바꿈으로 구분된 전체 Transcript 문자열.
 *   recordingTime: 현재 녹음 시간 (초). 각 문장의 타임스탬프로 사용됩니다.
 *   hasStarted: 녹음 시작 여부. 시작 전에는 빈 배열을 반환합니다.
 *
 * Returns:
 *   UseTranscriptResult 객체 (전체 및 가시적 Transcript, 현재 발화 정보).
 */
export function useTranscript(
  wsTranscript: string,
  recordingTime: number,
  hasStarted: boolean
): UseTranscriptResult {
  const transcriptItemsRef = useRef<TranscriptItem[]>([]);
  const lastTranscriptLengthRef = useRef<number>(0);

  const transcript: TranscriptItem[] = useMemo(() => {
    if (!wsTranscript) return transcriptItemsRef.current;

    const { items, newLength } = convertToTranscriptItems(
      wsTranscript,
      lastTranscriptLengthRef.current,
      recordingTime
    );

    if (items.length > 0) {
      transcriptItemsRef.current = [...transcriptItemsRef.current, ...items];
      lastTranscriptLengthRef.current = newLength;
    }
    
    return transcriptItemsRef.current;
  }, [wsTranscript, recordingTime]);

  const visibleTranscript = hasStarted ? transcript : [];
  const currentTranscript = visibleTranscript[visibleTranscript.length - 1];
  const currentSpeaker = currentTranscript?.speaker || "";
  const currentText = currentTranscript?.text || "";

  return {
    transcript,
    visibleTranscript,
    currentSpeaker,
    currentText,
  };
}
