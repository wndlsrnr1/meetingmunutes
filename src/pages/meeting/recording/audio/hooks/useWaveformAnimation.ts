import { useState, useRef, useCallback, useEffect } from "react";
import type { UseWaveformAnimationResult } from "../types";

/**
 * useWaveformAnimation
 * 
 * 오디오 스트림에서 주파수 데이터를 추출하여 파형 레벨을 계산하는 커스텀 훅입니다.
 */
export function useWaveformAnimation(
  isActive: boolean,
  isPaused: boolean
): UseWaveformAnimationResult {
  const [audioLevels, setAudioLevels] = useState<number[]>(Array(50).fill(0));

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // 파형 애니메이션 설정
  const setupWaveform = useCallback((stream: MediaStream) => {
    try {
      if (audioContextRef.current) return; // 이미 설정된 경우 무시

      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;

      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      source.connect(analyser);
    } catch (error) {
      console.warn('파형 애니메이션 설정 실패:', error);
    }
  }, []);

  // 리소스 정리
  const cleanup = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    analyserRef.current = null;
    setAudioLevels(Array(50).fill(0));
  }, []);

  // 파형 애니메이션 업데이트
  useEffect(() => {
    if (!isActive || isPaused || !analyserRef.current) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      return;
    }

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const updateWaveform = () => {
      if (!analyserRef.current || isPaused || !isActive) {
        return;
      }

      analyserRef.current.getByteFrequencyData(dataArray);

      const newLevels: number[] = [];
      const step = Math.floor(bufferLength / 50);

      for (let i = 0; i < 50; i++) {
        const index = i * step;
        const value = (dataArray[index] ?? 0) / 255;
        newLevels.push(value);
      }

      setAudioLevels(newLevels);
      animationFrameRef.current = requestAnimationFrame(updateWaveform);
    };

    updateWaveform();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [isActive, isPaused]);

  // 컴포넌트 언마운트 시 정리
  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return {
    audioLevels,
    setupWaveform,
    cleanup,
  };
}
