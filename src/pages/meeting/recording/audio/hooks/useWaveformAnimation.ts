import { useState, useRef, useCallback, useEffect } from "react";
import type { UseWaveformAnimationResult } from "../types";

/**
 * 오디오 스트림에서 주파수 데이터를 추출하여 실시간 파형 애니메이션을 위한 레벨 데이터를 계산합니다.
 *
 * Web Audio API의 AnalyserNode를 사용하여 오디오 주파수를 분석하고, 50개의 막대로 시각화할 수 있도록 정규화된 값을 반환합니다.
 *
 * Args:
 *   isActive: 애니메이션 활성화 여부 (스트리밍 중일 때 true).
 *   isPaused: 일시정지 여부 (일시정지 시 애니메이션 멈춤).
 *
 * Returns:
 *   UseWaveformAnimationResult 객체 (오디오 레벨 배열 및 제어 함수).
 */
export function useWaveformAnimation(
  isActive: boolean,
  isPaused: boolean
): UseWaveformAnimationResult {
  const [audioLevels, setAudioLevels] = useState<number[]>(Array(50).fill(0));

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  /**
   * 오디오 스트림을 분석하기 위한 AudioContext 및 AnalyserNode를 설정합니다.
   *
   * Args:
   *   stream: 분석할 MediaStream 객체.
   */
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

  /**
   * 애니메이션 루프를 중지하고 오디오 리소스를 정리합니다.
   */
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
