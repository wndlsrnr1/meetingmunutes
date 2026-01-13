import type { TranscriptItem } from "../types";
import { formatTime } from "./formatTime";

/**
 * WebSocket transcript 문자열을 TranscriptItem 배열로 변환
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
