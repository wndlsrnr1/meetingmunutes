import { useState, useRef, useCallback, useEffect } from "react";
import type { UseAudioRecorderResult } from "../types";

/**
 * useAudioRecorder
 * 
 * MediaRecorder API를 사용하여 오디오를 녹음하고 Blob으로 변환하는 커스텀 훅입니다.
 * 
 * [데이터 흐름 - Memory 저장 경로]
 * MediaStream -> MediaRecorder -> ondataavailable(chunks) -> recordedChunksRef(메모리) -> stop -> Blob -> File
 */
export function useAudioRecorder(): UseAudioRecorderResult {
  // 녹음 상태
  const [isRecording, setIsRecording] = useState(false);
  // 일시정지 상태
  const [isPaused, setIsPaused] = useState(false);
  // 녹음 시간
  const [recordingTime, setRecordingTime] = useState(0);
  // 녹음된 오디오 Blob
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  // 에러 상태
  const [error, setError] = useState<Error | null>(null);
  // MediaRecorder 인스턴스

  // MediaRecorder 인스턴트 Ref 로 지정함
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  // 녹음된 오디오 Blob 배열
  const recordedChunksRef = useRef<Blob[]>([]);
  // 타이머 Ref 로 지정함
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // 타이머 관리
  useEffect(() => {
    if (isRecording && !isPaused) {
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRecording, isPaused]);

  // 녹음 시작
  const startRecording = useCallback((stream: MediaStream) => {
    try {
      recordedChunksRef.current = [];
      setAudioBlob(null);
      setError(null);
      setRecordingTime(0);

      const options: MediaRecorderOptions = {
        mimeType: "audio/webm;codecs=opus",
      };

      if (!MediaRecorder.isTypeSupported(options.mimeType!)) {
        console.warn(`${options.mimeType} is not supported, using default.`);
        delete options.mimeType;
      }

      const mediaRecorder = new MediaRecorder(stream, options);

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start(1000);
      
      mediaRecorderRef.current = mediaRecorder;
      setIsRecording(true);
      setIsPaused(false);
    } catch (err) {
      console.error("Failed to start recording:", err);
      setError(err instanceof Error ? err : new Error("Failed to start recording"));
      setIsRecording(false);
    }
  }, []);

  // 안전한 Blob 생성 함수
  const createSafeBlob = (chunks: Blob[], mimeType: string): Blob | null => {
    try {
      return new Blob(chunks, { type: mimeType });
    } catch (e) {
      console.error("Blob creation failed:", e);
      return null;
    }
  };

  // 녹음 중지
  const stopRecording = useCallback(async (): Promise<Blob | null> => {
    return new Promise((resolve) => {
      if (
        !mediaRecorderRef.current ||
        mediaRecorderRef.current.state === "inactive"
      ) {
        setIsRecording(false);
        setIsPaused(false);
        resolve(null);
        return;
      }

      mediaRecorderRef.current.onstop = () => {
        try {
          const mimeType = mediaRecorderRef.current?.mimeType || "audio/webm";
          const blob = createSafeBlob(recordedChunksRef.current, mimeType);
          
          if (!blob) {
            throw new Error("Failed to create audio blob");
          }

          setAudioBlob(blob);
          recordedChunksRef.current = [];
          setIsRecording(false);
          setIsPaused(false);
          resolve(blob);
        } catch (err) {
          console.error("Error handling recording stop:", err);
          setError(err instanceof Error ? err : new Error("Error creating recording file"));
          setIsRecording(false);
          setIsPaused(false);
          resolve(null);
        }
      };

      mediaRecorderRef.current.stop();
    });
  }, []);

  // 일시정지
  const pauseRecording = useCallback(() => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === "recording"
    ) {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
    }
  }, []);

  // 재개
  const resumeRecording = useCallback(() => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === "paused"
    ) {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
    }
  }, []);

  // 컴포넌트 언마운트 시 정리
  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      recordedChunksRef.current = [];
    };
  }, []);

  return {
    isRecording,
    isPaused,
    recordingTime,
    audioBlob,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    error,
  };
}
