import { useCallback, useEffect, useRef, useState } from "react";
import { float32ToInt16 } from "../utils/audio";

type SttStatus = "idle" | "connecting" | "streaming" | "error";

interface SttMessage {
  type: "transcription" | "silence" | "connected" | "error";
  text?: string;
  is_final?: boolean;
  is_flush?: boolean;
  session_id?: string;
  message?: string;
}

interface UseSttStreamResult {
  status: SttStatus;
  transcript: string;
  partialText: string;
  errorMessage: string;
  sessionId: string | null;
  start: () => Promise<void>;
  stop: () => void;
  sendControl: (action: string) => void;
}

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
  const cleanup = useCallback((): void => {
    setStatus("idle");
    setPartialText("");
    // DON'T reset sessionId - we need it later to create minutes!
    // setSessionId(null);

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

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const handleMessage = useCallback((event: MessageEvent): void => {
    try {
      const data: SttMessage = JSON.parse(event.data);
      
      switch (data.type) {
        case "connected":
          // Clear timeout since we got "connected" message
          if (socketRef.current && (socketRef.current as any)._connectTimeout) {
            clearTimeout((socketRef.current as any)._connectTimeout);
          }
          
          if (!data.session_id) {
            console.error("❌ WebSocket connected but no session_id received!");
            
            // FALLBACK: Generate temporary session_id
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
            // Append to final transcript with flush flag
            const textWithFlush = data.is_flush ? `[FLUSH]${data.text}` : data.text;
            setTranscript((prev) => (prev ? `${prev}\n${textWithFlush}` : textWithFlush));
            setPartialText("");
          } else if (data.text) {
            // Show partial (ephemeral, will be overwritten)
            setPartialText(data.text);
          }
          break;
          
        case "silence":
          // Clear partial text on silence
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

  const start = useCallback(async (): Promise<void> => {
    if (status === "connecting" || status === "streaming") {
      return;
    }

    setStatus("connecting");
    setErrorMessage("");

    try {
      const stream: MediaStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
      
      streamRef.current = stream;
      
      const socket: WebSocket = new WebSocket(endpoint);
      socketRef.current = socket;

      socket.onopen = (): void => {
        // Safety timeout: If we don't get "connected" message in 3 seconds, start anyway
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

