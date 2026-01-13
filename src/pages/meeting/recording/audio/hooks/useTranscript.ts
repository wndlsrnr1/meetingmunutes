import { useRef, useMemo } from 'react';
import type { TranscriptItem, UseTranscriptResult } from '../types';
import { convertToTranscriptItems } from '../utils/transcriptConverter';

/**
 * useTranscript
 * 
 * WebSocket Transcript 문자열을 파싱하고 누적하여 관리하는 커스텀 훅입니다.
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
