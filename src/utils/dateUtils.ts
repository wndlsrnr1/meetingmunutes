import { time } from './time';

// 한국 시간대(Asia/Seoul) 현재 날짜 가져오기
export const getKoreanDate = (): Date => {
  // UTC 현재 시간을 한국 시간(UTC+9)으로 변환
  const now = new Date();
  const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
  const koreaTime = new Date(utc + (9 * 3600000)); // UTC+9
  return koreaTime;
};

// 한국 시간대로 년, 월, 일 가져오기
export const getKoreanDateParts = () => {
  const koreanDate = getKoreanDate();
  return {
    year: koreanDate.getFullYear(),
    month: koreanDate.getMonth() + 1, // 0-based이므로 +1
    day: koreanDate.getDate(),
    hour: koreanDate.getHours(),
    minute: koreanDate.getMinutes(),
    second: koreanDate.getSeconds(),
  };
};

// YYYY-MM-DD 형식으로 한국 날짜 반환
export const getKoreanDateString = (): string => {
  const { year, month, day } = getKoreanDateParts();
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
};

export const formatDate = (date: string | Date): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Seoul',
  });
};

export const formatTime = (date: string | Date): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatDateTime = (date: string | Date): string => {
  return `${formatDate(date)} ${formatTime(date)}`;
};

export const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

// Re-export time utilities from GitHub repository
export { time };