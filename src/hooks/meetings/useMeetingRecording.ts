import { useState, useCallback, useRef, useEffect } from 'react';
import { useAppDispatch } from '../../store/hooks';
import { deductMinutes } from '../../store/slices/userSlice';

export interface TranscriptLine {
  id: string;
  speaker: string;
  text: string;
  timestamp: string;
  isSchedule?: boolean;
}

const MOCK_TRANSCRIPTS: TranscriptLine[] = [
  { id: '1', speaker: '김부장', text: '안녕하세요. 오늘 회의를 시작하겠습니다.', timestamp: '00:00:05', isSchedule: false },
  { id: '2', speaker: '이과장', text: '네, 준비되었습니다.', timestamp: '00:00:10', isSchedule: false },
  { id: '3', speaker: '김부장', text: '먼저 프로젝트 진행 상황에 대해 논의하겠습니다. 현재 개발 진행률은 어떻게 되나요?', timestamp: '00:00:15', isSchedule: false },
  { id: '4', speaker: '박대리', text: '현재 70% 정도 완료되었습니다. 다음 주 월요일까지 베타 버전을 완성할 예정입니다.', timestamp: '00:00:25', isSchedule: true },
  { id: '5', speaker: '김부장', text: '좋습니다. 그럼 다음 주 화요일 오후 2시에 베타 테스트 회의를 진행하도록 하겠습니다.', timestamp: '00:00:35', isSchedule: true },
  { id: '6', speaker: '이과장', text: 'UI 디자인도 이번 주 금요일까지 완료 예정입니다.', timestamp: '00:00:45', isSchedule: true },
  { id: '7', speaker: '김부장', text: '감사합니다. 모두 수고하셨습니다.', timestamp: '00:00:55', isSchedule: false },
];

export function useMeetingRecording() {
  const dispatch = useAppDispatch();
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState<TranscriptLine[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number | null>(null);

  const simulateTranscription = useCallback(() => {
    let index = 0;
    intervalRef.current = setInterval(() => {
      if (index < MOCK_TRANSCRIPTS.length) {
        setTranscript(prev => [...prev, MOCK_TRANSCRIPTS[index]]);
        index++;
      } else {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      }
    }, 2000);
  }, []);

  const startRecording = useCallback(() => {
    setIsRecording(true);
    setTranscript([]);
    startTimeRef.current = Date.now();
    simulateTranscription();
  }, [simulateTranscription]);

  const stopRecording = useCallback(() => {
    setIsRecording(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    // 녹음 시간 계산 및 차감
    if (startTimeRef.current) {
      const endTime = Date.now();
      const elapsedSeconds = Math.floor((endTime - startTimeRef.current) / 1000);
      // 초 단위를 올림하여 분으로 변환 (1초라도 있으면 1분으로 계산)
      const elapsedMinutes = Math.ceil(elapsedSeconds / 60);
      
      if (elapsedMinutes > 0) {
        dispatch(deductMinutes(elapsedMinutes));
      }
      
      startTimeRef.current = null;
    }
  }, [dispatch]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    isRecording,
    transcript,
    startRecording,
    stopRecording,
  };
}