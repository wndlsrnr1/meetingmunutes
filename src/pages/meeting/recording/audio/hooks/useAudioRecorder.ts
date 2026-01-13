import { useState, useRef, useCallback, useEffect } from "react";
import type { UseAudioRecorderResult } from "../types";

/**
 * MediaRecorder API를 사용하여 오디오를 녹음하고 Blob으로 변환하는 커스텀 훅입니다.
 *
 * 브라우저의 MediaRecorder를 제어하여 녹음 시작, 중지, 일시정지, 재개 기능을 제공합니다.
 * 녹음된 데이터는 청크(chunk) 단위로 수집되어 메모리에 저장되며, 중지 시 하나의 Blob으로 병합됩니다.
 *
 * Data Flow:
 *   MediaStream -> MediaRecorder -> ondataavailable(chunks) -> recordedChunksRef(메모리) -> stop -> Blob
 *
 * Returns:
 *   UseAudioRecorderResult 객체 (녹음 제어 함수 및 상태).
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

  /**
   * 녹음을 시작합니다.
   *
   * Args:
   *   stream: 녹음할 MediaStream 객체 (마이크 입력).
   */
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
        const blobData: Blob = event.data;
        if (blobData && blobData.size > 0) {
          recordedChunksRef.current.push(blobData);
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

  /**
   * 녹음을 중지하고 결과 Blob을 반환합니다.
   *
   * Returns:
   *   녹음된 오디오 Blob 객체 (성공 시) 또는 null (실패 또는 녹음 중이 아닐 때).
   */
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
          const blob: Blob | null = createSafeBlob(recordedChunksRef.current, mimeType);
          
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

  /**
   * 녹음을 일시정지합니다.
   */
  const pauseRecording = useCallback(() => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === "recording"
    ) {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
    }
  }, []);

  /**
   * 일시정지된 녹음을 재개합니다.
   */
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
