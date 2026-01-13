import type { TranscriptItem } from "../types";
import { formatTime } from "./formatTime";

/**
 * WebSocket에서 수신한 전체 Transcript 문자열을 파싱하여 TranscriptItem 배열로 변환합니다.
 *
 * 이전에 처리한 길이(lastLength)를 기반으로 새로 추가된 문장만 추출하여 변환합니다.
 *
 * Args:
 *   wsTranscript: 줄바꿈 문자로 구분된 전체 Transcript 문자열.
 *   lastLength: 이전에 처리한 문장 개수.
 *   recordingTime: 현재 녹음 시간 (초 단위, 타임스탬프 생성용).
 *
 * Returns:
 *   items: 새로 추가된 TranscriptItem 배열.
 *   newLength: 갱신된 전체 문장 개수.
 */
export function convertToTranscriptItems(
  wsTranscript: string,
  lastLength: number,
  recordingTime: number
): { items: TranscriptItem[]; newLength: number } {
  if (!wsTranscript) {
    return { items: [], newLength: lastLength };
  }

  const sentences = wsTranscript.split('\n').filter((s: string) => s.trim());
  
  if (sentences.length <= lastLength) {
    return { items: [], newLength: lastLength };
  }

  const newSentences = sentences.slice(lastLength);
  const newItems: TranscriptItem[] = newSentences.map((text: string) => {
    const isFlush = text.startsWith('[FLUSH]');
    const cleanText = isFlush ? text.replace('[FLUSH]', '') : text;
    
    return {
      speaker: 'Speaker',
      speakerNumber: 1,
      time: formatTime(recordingTime),
      text: cleanText.trim(),
      isFlush,
    };
  });

  return { items: newItems, newLength: sentences.length };
}
