import { useCallback, useEffect, useRef, useState } from "react";
import { float32ToInt16 } from "../../../../../utils/audio";
import type { SttStatus, SttMessage, UseSttStreamResult } from "../types";

/**
 * useSttStream
 * 
 * WebSocket을 통해 실시간 STT(Speech-to-Text)를 처리하는 커스텀 훅입니다.
 * 
 * [데이터 흐름 - WebSocket 전송 경로]
 * MediaStream -> AudioContext(16kHz) -> ScriptProcessor -> Int16 PCM -> WebSocket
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
  }, []);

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
  }, [cleanup, endpoint, handleMessage, setupAudio, status]);

  const stop = useCallback((): void => {
    cleanup();
  }, [cleanup]);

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
