import { useCallback, useEffect, useRef, useState } from "react";
import { float32ToInt16 } from "../../../../../utils/audio";
import type { SttStatus, SttMessage, UseSttStreamResult } from "../types";

/**
 * WebSocket을 통해 실시간 STT(Speech-to-Text)를 처리하는 커스텀 훅입니다.
 *
 * 브라우저 마이크 입력(MediaStream)을 16kHz Int16 PCM 포맷으로 변환하여
 * WebSocket을 통해 백엔드로 스트리밍하고, 실시간 변환 결과를 수신합니다.
 *
 * Data Flow:
 *   MediaStream -> AudioContext(16kHz) -> ScriptProcessor -> Int16 PCM -> WebSocket
 *
 * Args:
 *   endpoint: STT WebSocket 서버 엔드포인트 URL.
 *
 * Returns:
 *   UseSttStreamResult 객체 (연결 상태, 변환된 텍스트, 제어 함수 등).
 */
export function useSttStream(endpoint: string): UseSttStreamResult {
  const [status, setStatus] = useState<SttStatus>("idle");
  const [transcript, setTranscript] = useState<string>("");
  const [partialText, setPartialText] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [sessionId, setSessionId] = useState<string | null>(null);

  const socketRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const isExternalStreamRef = useRef<boolean>(false);

  /**
   * 모든 리소스를 정리하고 초기 상태로 되돌립니다.
   */
  const cleanup = useCallback((): void => {
    setStatus("idle");
    setPartialText("");

    if (socketRef.current) {
      socketRef.current.onopen = null;
      socketRef.current.onmessage = null;
      socketRef.current.onerror = null;
      socketRef.current.onclose = null;
      if (
        socketRef.current.readyState === WebSocket.OPEN ||
        socketRef.current.readyState === WebSocket.CONNECTING
      ) {
        socketRef.current.close();
      }
      socketRef.current = null;
    }

    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    if (streamRef.current && !isExternalStreamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
    streamRef.current = null;
    isExternalStreamRef.current = false;
  }, []);

  /**
   * 오디오 컨텍스트 및 프로세서를 설정하여 PCM 데이터를 전송합니다.
   * 
   * Args:
   *   stream: 오디오 MediaStream.
   *   socket: 연결된 WebSocket 인스턴스.
   */
  const setupAudio = useCallback((stream: MediaStream, socket: WebSocket): void => {
    const audioContext: AudioContext = new AudioContext({ sampleRate: 16000 });
    const source: MediaStreamAudioSourceNode =
      audioContext.createMediaStreamSource(stream);
    const processor: ScriptProcessorNode = audioContext.createScriptProcessor(
      2048,
      1,
      1
    );

    processor.onaudioprocess = (event: AudioProcessingEvent): void => {
      const float32: Float32Array = event.inputBuffer.getChannelData(0);
      const int16: Int16Array = float32ToInt16(float32);
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(int16.buffer);
      }
    };

    source.connect(processor);
    processor.connect(audioContext.destination);

    audioContextRef.current = audioContext;
    processorRef.current = processor;
    streamRef.current = stream;
  }, []);

  /**
   * WebSocket 메시지 수신 핸들러입니다.
   * 
   * Args:
   *   event: WebSocket MessageEvent.
   */
  const handleMessage = useCallback((event: MessageEvent): void => {
    try {
      const data: SttMessage = JSON.parse(event.data);
      
      switch (data.type) {
        case "connected":
          if (socketRef.current && (socketRef.current as any)._connectTimeout) {
            clearTimeout((socketRef.current as any)._connectTimeout);
          }
          
          if (!data.session_id) {
            console.error("❌ WebSocket connected but no session_id received!");
            const tempSessionId = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            console.warn("⚠️ Using temporary session_id:", tempSessionId);
            setSessionId(tempSessionId);
            
            if (socketRef.current && streamRef.current) {
              setupAudio(streamRef.current, socketRef.current);
              setStatus("streaming");
            }
          } else {
            console.log("✅ WebSocket connected, session_id:", data.session_id);
            setSessionId(String(data.session_id));
            
            if (socketRef.current && streamRef.current) {
              setupAudio(streamRef.current, socketRef.current);
              setStatus("streaming");
            } else {
              console.error("❌ No socket or stream available!");
            }
          }
          break;
          
        case "transcription":
          if (data.is_final && data.text) {
            const textWithFlush = data.is_flush ? `[FLUSH]${data.text}` : data.text;
            setTranscript((prev) => (prev ? `${prev}\n${textWithFlush}` : textWithFlush));
            setPartialText("");
          } else if (data.text) {
            setPartialText(data.text);
          }
          break;
          
        case "silence":
          setPartialText("");
          break;
          
        case "error":
          setStatus("error");
          setErrorMessage(data.message || "서버 오류가 발생했습니다.");
          break;
          
        default:
          break;
      }
    } catch (error) {
      setStatus("error");
      setErrorMessage("서버 응답을 읽지 못했습니다.");
    }
  }, [setupAudio]);

  /**
   * STT 스트리밍을 시작합니다.
   * 
   * Args:
   *   externalStream: 외부에서 제공된 MediaStream (optional). 제공되지 않으면 내부에서 getUserMedia 호출.
   */
  const start = useCallback(async (externalStream?: MediaStream): Promise<void> => {
    if (status === "connecting" || status === "streaming") {
      return;
    }

    setStatus("connecting");
    setErrorMessage("");

    try {
      let stream: MediaStream;
      
      if (externalStream) {
        stream = externalStream;
        isExternalStreamRef.current = true;
      } else {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        isExternalStreamRef.current = false;
      }
      
      streamRef.current = stream;
      
      const socket: WebSocket = new WebSocket(endpoint);
      socketRef.current = socket;

      socket.onopen = (): void => {
        const timeoutId = setTimeout(() => {
          console.warn("⏰ No 'connected' message in 3s, starting with temp session_id");
          
          if (!sessionId && socketRef.current && streamRef.current) {
            const tempSessionId = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            setSessionId(tempSessionId);
            setupAudio(streamRef.current, socketRef.current);
            setStatus("streaming");
          }
        }, 3000);
        
        (socket as any)._connectTimeout = timeoutId;
      };

      socket.onmessage = handleMessage;
      socket.onerror = (): void => {
        setStatus("error");
        setErrorMessage("서버 연결에 실패했습니다.");
        cleanup();
      };
      socket.onclose = cleanup;
    } catch (error) {
      setStatus("error");
      setErrorMessage("마이크 권한을 확인해주세요.");
      cleanup();
    }
  }, [cleanup, endpoint, handleMessage, setupAudio, status, sessionId]);

  /**
   * STT 스트리밍을 중지합니다.
   */
  const stop = useCallback((): void => {
    cleanup();
  }, [cleanup]);

  /**
   * WebSocket 제어 메시지를 전송합니다.
   * 
   * Args:
   *   action: 수행할 제어 명령 (예: 'stop').
   */
  const sendControl = useCallback((action: string): void => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({
        type: 'control',
        action: action
      }));
    }
  }, []);

  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  return {
    status,
    transcript,
    partialText,
    errorMessage,
    sessionId,
    start,
    stop,
    sendControl,
  };
}
