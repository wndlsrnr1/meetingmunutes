/**
 * 초 단위의 시간을 MM:SS 형식의 문자열로 변환합니다.
 *
 * Args:
 *   seconds: 변환할 시간 (초 단위).
 *
 * Returns:
 *   "MM:SS" 형식의 문자열 (예: "05:30").
 */
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}
