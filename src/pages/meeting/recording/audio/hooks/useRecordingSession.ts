import { useState, useRef, useEffect, useCallback } from 'react';
import { alert } from '../../../../../utils/alertService';
import { useSttStream } from './useSttStream';
import { useAudioRecorder } from './useAudioRecorder';
import { useWaveformAnimation } from './useWaveformAnimation';
import { useTranscript } from './useTranscript';
import type { UseRecordingSessionResult } from '../types';

/**
 * 녹음, STT, 파형 애니메이션, Transcript 관리를 통합하는 최상위 커스텀 훅입니다.
 *
 * 내부적으로 useAudioRecorder, useSttStream, useWaveformAnimation, useTranscript 훅을 조합하여
 * 녹음 세션의 전체 수명 주기를 관리합니다.
 *
 * Args:
 *   wsEndpoint: STT 서비스를 위한 WebSocket 엔드포인트 URL.
 *
 * Returns:
 *   UseRecordingSessionResult 객체 (녹음 상태, 제어 함수, 데이터 등).
 */
export function useRecordingSession(wsEndpoint: string): UseRecordingSessionResult {
  const [hasStarted, setHasStarted] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);

  // 1. Audio Recorder Hook
  const { 
    isRecording, 
    isPaused, 
    recordingTime, 
    startRecording, 
    stopRecording, 
    pauseRecording, 
    resumeRecording,
    audioBlob
  } = useAudioRecorder();

  // 2. STT Stream Hook
  const { 
    status: wsStatus, 
    transcript: wsTranscript, 
    partialText, 
    errorMessage, 
    sessionId: wsSessionId, 
    start: startWs, 
    stop: stopWs, 
    sendControl 
  } = useSttStream(wsEndpoint);

  // 3. Waveform Animation Hook
  const { 
    audioLevels, 
    setupWaveform, 
    cleanup: cleanupWaveform 
  } = useWaveformAnimation(wsStatus === 'streaming', isPaused);

  // 4. Transcript Hook
  const transcriptData = useTranscript(wsTranscript, recordingTime, hasStarted);

  // 상태 동기화: WebSocket 스트리밍 시작 시 hasStarted true
  useEffect(() => {
    if (wsStatus === 'streaming' && !hasStarted) {
      setHasStarted(true);
    }
    if (wsStatus === 'error' && errorMessage) {
      alert(errorMessage);
      pauseRecording();
    }
  }, [wsStatus, errorMessage, hasStarted, pauseRecording]);

  // 세션 시작 (녹음 시작)
  const startSession = useCallback(async () => {
    if (!hasStarted) {
      setHasStarted(true);
      try {
        if (!streamRef.current) {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          streamRef.current = stream;
        }
        
        const stream = streamRef.current!;

        await startWs(stream);
        setupWaveform(stream);
        startRecording(stream);

      } catch (error) {
        // errorMessage는 useSttStream에서 설정됨
        await alert(errorMessage || '마이크 권한이 필요합니다. 브라우저 설정에서 마이크 권한을 허용해주세요.');
        setHasStarted(false);
      }
    } else {
      // 이미 시작된 경우 (일시정지 상태에서 재생 버튼 클릭 시)
      if (isPaused) {
        resumeSession();
      }
    }
  }, [hasStarted, isPaused, startWs, setupWaveform, startRecording, errorMessage]);

  // 세션 중지
  const stopSession = useCallback(async (onStop?: (audioBlob: Blob | null) => void) => {
    cleanupWaveform();

    if (wsStatus === 'streaming') {
      sendControl('stop');
    }
    
    stopWs();
    setHasStarted(false);

    // 녹음 중지 및 Blob 생성
    const blob = await stopRecording();
    
    // 콜백 호출 (주로 네비게이션 처리)
    if (onStop) {
      onStop(blob);
    }
  }, [cleanupWaveform, wsStatus, sendControl, stopWs, stopRecording]);

  // 일시정지
  const pauseSession = useCallback(() => {
    stopWs();
    pauseRecording();
  }, [stopWs, pauseRecording]);

  // 재개
  const resumeSession = useCallback(async () => {
    try {
      if (streamRef.current) {
        await startWs(streamRef.current);
      }
      resumeRecording();
    } catch (error) {
      await alert(errorMessage || '녹음을 재개할 수 없습니다.');
    }
  }, [startWs, resumeRecording, errorMessage]);

  // 정리 (언마운트 시)
  const cleanupSession = useCallback(() => {
    stopWs();
    cleanupWaveform();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, [stopWs, cleanupWaveform]);

  // 컴포넌트 언마운트 시 자동 정리
  useEffect(() => {
    return cleanupSession;
  }, [cleanupSession]);

  return {
    isRecording,
    isPaused,
    recordingTime,
    wsStatus,
    partialText,
    errorMessage,
    audioLevels,
    transcriptData,
    wsSessionId,
    startSession,
    stopSession,
    pauseSession,
    resumeSession,
    cleanupSession
  };
}
