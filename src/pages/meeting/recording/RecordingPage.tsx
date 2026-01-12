import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play } from 'lucide-react';
import { alert } from '../../../utils/alertService';
import { useAppSelector, useAppDispatch } from '../../../store/hooks';
import { deductMinutes } from '../../../store/slices/userSlice';
import { useSttStream } from '../../../hooks/useSttStream';

interface TranscriptItem {
  speaker: string;
  speakerNumber: number;
  time: string;
  text: string;
  isFlush?: boolean;
}

export default function RecordingPage() {
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.user.currentUser);
  const dispatch = useAppDispatch();
  const [isPaused, setIsPaused] = useState(true); // 초기에는 일시정지 상태
  const [recordingTime, setRecordingTime] = useState(0); // 00:00부터 시작
  const [currentView, setCurrentView] = useState<"speaker" | "transcript">(
    "speaker"
  );
  const [hasStarted, setHasStarted] = useState(false); // 녹음 시작 여부
  const [audioLevels, setAudioLevels] = useState<number[]>(Array(50).fill(0)); // 파형 레벨

  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  // 남은 이용시간 계산
  // const totalMinutes = user?.totalMinutes || 0;

  // // 페이지 진입 시 이용시간 체크
  // // useEffect(() => {
  // //   const checkTime = async () => {
  // //     if (totalMinutes === 0) {
  // //       await alert('크레딧을 충전해주세요.');
  // //       navigate('/dashboard');
  // //       return;
  // //     }
  // //   };
    
  //   checkTime();
  // }, [totalMinutes, navigate]);

  // WebSocket STT 엔드포인트 설정
  const wsEndpoint = useMemo(
    () => 'wss://dev.weble.or.kr/ws',
    []
  );

  // WebSocket STT 스트림 훅 사용
  const { status: wsStatus, transcript: wsTranscript, partialText, errorMessage, sessionId: wsSessionId, start: startWs, stop: stopWs, sendControl } = useSttStream(wsEndpoint);


  // formatTime 함수 정의 (transcript 변환 전에 필요)
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // WebSocket transcript를 TranscriptItem[] 형식으로 변환 (실시간 기록)
  // 화자 식별(diarization)이 없으므로 "Unknown" 사용
  const transcriptItemsRef = useRef<TranscriptItem[]>([]);
  const lastTranscriptLengthRef = useRef<number>(0);

  const transcript: TranscriptItem[] = useMemo(() => {
    if (!wsTranscript) return transcriptItemsRef.current;

    // WebSocket transcript는 줄바꿈으로 구분된 문장들
    const sentences = wsTranscript.split('\n').filter((s: string) => s.trim());
    
    // 새로운 문장이 추가되었는지 확인
    if (sentences.length > lastTranscriptLengthRef.current) {
      const newSentences = sentences.slice(lastTranscriptLengthRef.current);
      const newItems: TranscriptItem[] = newSentences.map((text: string) => {
        const timeSeconds = recordingTime; // 현재 녹음 시간 사용
        const isFlush = text.startsWith('[FLUSH]');
        const cleanText = isFlush ? text.replace('[FLUSH]', '') : text;
        
        return {
          speaker: 'Speaker', // Diarization 없음 - 나중에 추가 예정
          speakerNumber: 1, // 기본값
          time: formatTime(timeSeconds),
          text: cleanText.trim(),
          isFlush: isFlush,
        };
      });
      
      transcriptItemsRef.current = [...transcriptItemsRef.current, ...newItems];
      lastTranscriptLengthRef.current = sentences.length;
    }
    
    return transcriptItemsRef.current;
  }, [wsTranscript, recordingTime]);

  // 현재 시간까지 표시할 transcript 항목들 (WebSocket transcript 사용)
  const visibleTranscript = hasStarted ? transcript : [];

  // 현재 발언자와 텍스트 (WebSocket partialText는 별도로 표시)
  const currentTranscript = visibleTranscript[visibleTranscript.length - 1];
  const currentSpeaker = currentTranscript?.speaker || "";
  const currentText = currentTranscript?.text || "";

  // 타이머
  useEffect(() => {
    if (!isPaused && hasStarted) {
      const timer = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [isPaused, hasStarted]);

  // WebSocket 상태 동기화
  useEffect(() => {
    if (wsStatus === 'streaming' && !hasStarted) {
      setHasStarted(true);
      setIsPaused(false);
    }
    if (wsStatus === 'error' && errorMessage) {
      alert(errorMessage);
      setIsPaused(true);
    }
  }, [wsStatus, errorMessage, hasStarted]);

  const getSpeakerColor = (speakerNumber: number) => {
    switch (speakerNumber) {
      case 1:
        return "#0088FF";
      case 2:
        return "#FF5F57";
      case 3:
        return "#FFD43B";
      default:
        return "#868E96";
    }
  };

  const handleStopRecording = async () => {
    // 녹음 시간 계산 및 차감 (초 단위 올림)
    const elapsedMinutes = Math.ceil(recordingTime / 60);
    if (elapsedMinutes > 0 && user) {
      dispatch(deductMinutes(elapsedMinutes));
    }

    // 리소스 정리
    if (analyserRef.current) {
      analyserRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    // Send control message to flush remaining audio if still streaming
    if (wsStatus === 'streaming') {
      sendControl('stop');
    }
    
    // Stop WebSocket
    stopWs();
    setIsPaused(true);
    setHasStarted(false);

    // MediaRecorder 중지 및 오디오 파일 생성
    let audioBlob: Blob | null = null;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      await new Promise<void>((resolve) => {
        mediaRecorderRef.current!.onstop = () => {
          if (recordedChunksRef.current.length > 0) {
            audioBlob = new Blob(recordedChunksRef.current, { type: 'audio/webm' });
          }
          resolve();
        };
        
        mediaRecorderRef.current?.stop();
      });
    }

    // 녹음된 텍스트를 템플릿 선택 페이지로 전달
    const transcriptText = visibleTranscript
      .map(item => `${item.speaker}: ${item.text}`)
      .join('\\n\\n');

    // Navigate after a short delay to ensure cleanup completes
    setTimeout(() => {
      navigate('/meeting/template-selection', {
        state: {
          transcript: visibleTranscript,
          transcriptText,
          sessionId: wsSessionId || undefined, // Keep as string (UUID from backend)
          audioBlob: audioBlob || undefined, // Audio file for backend upload
        },
      });
    }, 300);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches[0]) {
      touchStartX.current = e.touches[0].clientX;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches[0]) {
      touchEndX.current = e.touches[0].clientX;
    }
  };

  const handleTouchEnd = () => {
    if (touchStartX.current - touchEndX.current > 50) {
      // 왼쪽로 스와이프 -> transcript view
      setCurrentView("transcript");
    }

    if (touchEndX.current - touchStartX.current > 50) {
      // 오른쪽으로 스와이프 -> speaker view
      setCurrentView("speaker");
    }
  };

  // 생/시정지 버튼 클릭 시 녹음 시작 표시 (WebSocket 사용)
  const handlePlayPause = async () => {
    if (!hasStarted) {
      setHasStarted(true);
      setIsPaused(false);
      try {
        await startWs();
        
        // AudioContext 설정 (파형 애니메이션용) - 별도 stream 필요
        if (!audioContextRef.current) {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;
            
            // MediaRecorder 설정 (오디오 파일 캡처용)
            try {
              const mediaRecorder = new MediaRecorder(stream, {
                mimeType: 'audio/webm;codecs=opus'
              });
              recordedChunksRef.current = [];
              
              mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                  recordedChunksRef.current.push(event.data);
                }
              };
              
              mediaRecorderRef.current = mediaRecorder;
              mediaRecorder.start();
            } catch (recorderError) {
              console.warn('MediaRecorder 설정 실패:', recorderError);
            }
            
            const audioContext = new AudioContext();
            audioContextRef.current = audioContext;
            const source = audioContext.createMediaStreamSource(stream);
            const analyser = audioContext.createAnalyser();
            analyser.fftSize = 256;
            analyserRef.current = analyser;
            source.connect(analyser);
          } catch (audioError) {
            // 파형 애니메이션 실패는 무시 (WebSocket은 계속 작동)
            console.warn('파형 애니메이션 설정 실패:', audioError);
          }
        }
      } catch (error) {
        await alert(errorMessage || '마이크 권한이 필요합니다. 브라우저 설정에서 마이크 권한을 허용해주세요.');
        setHasStarted(false);
        setIsPaused(true);
        return;
      }
    } else {
      // 이미 시작된 경우 일시정지/재생
      if (isPaused) {
        setIsPaused(false);
        try {
          await startWs();
          // MediaRecorder 재개
          if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
            mediaRecorderRef.current.resume();
          }
        } catch (error) {
          await alert(errorMessage || '녹음을 재개할 수 없습니다.');
        }
      } else {
        setIsPaused(true);
        stopWs();
        // MediaRecorder 일시정지
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          mediaRecorderRef.current.pause();
        }
      }
    }
  };

  // 파형 애니메이션 useEffect (WebSocket stream에서 audioContext 가져오기)
  useEffect(() => {
    // WebSocket이 streaming 상태일 때만 파형 애니메이션 시작
    if (wsStatus !== 'streaming' || !analyserRef.current || isPaused) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      return;
    }

    const analyser = analyserRef.current;
    if (!analyser) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const updateWaveform = () => {
      if (!analyserRef.current || isPaused || wsStatus !== 'streaming') {
        return;
      }

      analyserRef.current.getByteFrequencyData(dataArray);

      // 50개의 막대로 샘플링
      const newLevels: number[] = [];
      const step = Math.floor(bufferLength / 50);

      for (let i = 0; i < 50; i++) {
        const index = i * step;
        const value = (dataArray[index] ?? 0) / 255; // 0-1 사이 값으로 정규화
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
  }, [isPaused, wsStatus]);

  // 컴포넌트 언마운트 시 소스 정리
  useEffect(() => {
    return () => {
      // WebSocket 정리
      stopWs();
      
      // 리소스 정리
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    };
  }, [stopWs]);

  return (
    <div className="bg-[#f1f3f5] min-h-screen w-full relative overflow-x-hidden">
      <div className="bg-[#f1f3f5] w-full max-w-[768px] mx-auto relative min-h-screen">
        {/* Header - Toolbar */}
        <div className="absolute content-stretch flex gap-[16px] h-[48px] items-start left-0 pb-[10px] pt-0 px-[16px] top-[62px] w-full z-10">
          {/* Back Button */}
          <div className="content-stretch flex gap-[10px] items-center relative shrink-0">
            <div className="bg-white content-stretch flex gap-[12px] h-[44px] items-center justify-center min-w-[44px] mix-blend-multiply px-[2px] py-0 relative rounded-[296px] shrink-0">
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="content-stretch flex h-[36px] items-center justify-center min-w-[36px] px-[8px] py-0 relative rounded-[100px] shrink-0"
                aria-label="뒤로가기"
              >
                <div
                  className="flex flex-col font-['SF_Pro:Medium',sans-serif] font-[510] justify-center leading-[0] relative shrink-0 text-[#404040] text-[17px] text-center text-nowrap"
                  style={{ fontVariationSettings: "'wdth' 100" }}
                >
                  <p className="leading-[normal]">􀯶</p>
                </div>
              </button>
            </div>
          </div>

          {/* Title */}
          <div className="absolute content-stretch flex items-center justify-center left-1/2 top-[13px] translate-x-[-50%]">
            <p
              className="font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[22px] relative shrink-0 text-[#333] text-[17px] text-center text-nowrap tracking-[-0.43px]"
              style={{ fontVariationSettings: "'wdth' 100" }}
            >
              음성 기록
            </p>
          </div>
        </div>

        {/* Page Control - Dots */}
        <div className="absolute h-[44px] left-1/2 top-[110px] translate-x-[-50%] w-full z-10">
          <div className="absolute content-stretch flex gap-[8px] items-center justify-center left-1/2 px-[12px] py-[8px] rounded-[50px] top-1/2 translate-x-[-50%] translate-y-[-50%]">
            <button
              type="button"
              onClick={() => setCurrentView("speaker")}
              className={`rounded-[50px] shrink-0 size-[8px] transition-opacity ${
                currentView === "speaker" ? "bg-black" : "bg-black opacity-30"
              }`}
              aria-label="현재 발언자 보기"
            />
            <button
              type="button"
              onClick={() => setCurrentView("transcript")}
              className={`rounded-[50px] shrink-0 size-[8px] transition-opacity ${
                currentView === "transcript"
                  ? "bg-black"
                  : "bg-black opacity-30"
              }`}
              aria-label="전체 기록 보기"
            />
          </div>
        </div>

        {/* Content Area */}
        <div
          className="absolute left-0 right-0 top-[170px] bottom-[198px] overflow-y-auto px-4"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {!hasStarted ? (
            /* 녹음 시작 전 안내 문구 */
            <div className="flex items-center justify-center min-h-full">
              <p className="font-['Pretendard:Medium',sans-serif] text-[16px] text-[#868E96] text-center">
                실행버튼을 눌러 녹음을 시작해주세요
              </p>
            </div>
          ) : currentView === "speaker" ? (
            /* Speaker Status View */
            <div className="flex flex-col items-center justify-center min-h-full">
              <div className="flex flex-col items-center justify-center text-center mb-[120px]">
                {(currentSpeaker || partialText) ? (
                  <>
                    {currentSpeaker && (
                      <p className="font-['Pretendard:SemiBold',sans-serif] leading-[1.2] text-[#111] text-[22px] text-center text-nowrap mb-12">
                        {currentSpeaker} 님이 말하고 있습니다.
                      </p>
                    )}
                    <div className="max-w-[370px]">
                      {/* Final text (black, permanent) */}
                      {currentText && (
                        <p className="font-['Pretendard:Medium',sans-serif] leading-[1.2] not-italic text-[#111] text-[16px] text-center mb-2">
                          {currentText}
                        </p>
                      )}
                      {/* Partial text (gray, italic, ephemeral) */}
                      {partialText && (
                        <p className="font-['Pretendard:Medium',sans-serif] leading-[1.2] italic text-[#868E96] text-[16px] text-center">
                          {partialText}
                        </p>
                      )}
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          ) : (
            /* Transcript List View */
            <div className="flex flex-col gap-[12px] py-4 pb-20">
              {/* Final Transcript (permanent, black) */}
              {visibleTranscript.map((item, index) => (
                <div key={index} className="flex gap-[8px]">
                  <div
                    className="w-[4px] rounded-full flex-shrink-0 self-stretch"
                    style={{
                      backgroundColor: getSpeakerColor(item.speakerNumber),
                    }}
                  />
                  <div className="flex-1">
                    <p
                      className="font-['SF_Pro:Regular',sans-serif] font-normal text-[9px] leading-[1.2] tracking-[-0.08px] mb-[4px]"
                      style={{
                        fontVariationSettings: "'wdth' 100",
                        color: getSpeakerColor(item.speakerNumber),
                      }}
                    >
                      {item.speaker} {item.time}
                    </p>
                    <p 
                      className="font-['Pretendard:Regular',sans-serif] text-[14px] text-[#111] leading-[1.4] whitespace-pre-line"
                      style={{
                        backgroundColor: item.isFlush ? '#ffffcc' : 'transparent',
                        padding: item.isFlush ? '4px 8px' : '0',
                        borderRadius: item.isFlush ? '4px' : '0',
                      }}
                    >
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}
              
              {/* Partial Transcript (ephemeral, gray, italic) */}
              {partialText && (
                <div className="flex gap-[8px] mt-2">
                  <div
                    className="w-[4px] rounded-full flex-shrink-0 self-stretch"
                    style={{ backgroundColor: '#868E96' }}
                  />
                  <div className="flex-1">
                    <p className="font-['SF_Pro:Regular',sans-serif] font-normal text-[9px] leading-[1.2] tracking-[-0.08px] mb-[4px] text-[#868E96]" style={{ fontVariationSettings: "'wdth' 100" }}>
                      Unknown (임시)
                    </p>
                    <p className="font-['Pretendard:Regular',sans-serif] text-[14px] text-[#868E96] leading-[1.4] italic">
                      {partialText}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Section - Waveform & Controls */}
        <div className="absolute bg-white bottom-0 h-[198px] left-0 right-0 w-full overflow-clip">
          {/* Waveform */}
          <div className="absolute h-[58px] left-1/2 top-[5px] translate-x-[-50%] w-full max-w-[402px] flex items-center justify-center gap-[2px] px-4">
            {audioLevels.map((level, index) => {
              const minHeight = 4; // 최소 높이
              const maxHeight = 58; // 최대 높이
              const height = minHeight + level * (maxHeight - minHeight);

              return (
                <div
                  key={index}
                  className="bg-[#0088FF] rounded-full flex-1 transition-all duration-75"
                  style={{
                    height: `${height}px`,
                    minWidth: "2px",
                    maxWidth: "8px",
                  }}
                />
              );
            })}
          </div>

          {/* Timer */}
          <p
            className="absolute font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[22px] left-1/2 text-[#111] text-[28px] text-center text-nowrap top-[67px] tracking-[-0.43px] translate-x-[-50%]"
            style={{ fontVariationSettings: "'wdth' 100" }}
          >
            {formatTime(recordingTime)}
          </p>

          {/* Control Buttons */}
          <div className="absolute h-[52px] left-0 right-0 top-[110px]">
            {/* Stop Button - Left */}
            <button
              type="button"
              onClick={handleStopRecording}
              className="absolute left-[16px] flex items-center justify-center w-[52px] h-[52px] z-50"
              aria-label="녹음 종료"
            >
              <div className="w-[24px] h-[24px] bg-[#FF5F57] rounded-[4px]" />
            </button>

            {/* Pause/Play Button - Center-Left */}
            <button
              type="button"
              onClick={handlePlayPause}
              className="absolute left-1/2 -translate-x-[calc(50%+10px)] flex items-center justify-center w-[130px] h-[52px] bg-white rounded-[1000px] shadow-[0px_0px_0px_1px_rgba(0,0,0,0.04),0px_2px_4px_0px_rgba(0,0,0,0.08)]"
              aria-label={isPaused ? "재생" : "일시정지"}
            >
              {isPaused ? (
                <Play className="w-6 h-6 text-[#0088FF] fill-[#0088FF]" />
              ) : (
                <div className="relative shrink-0 size-[24px]">
                  <svg
                    className="block size-full"
                    fill="none"
                    preserveAspectRatio="none"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M10 4H6V20H10V4Z"
                      fill="#0088FF"
                      stroke="#0088FF"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                    />
                    <path
                      d="M18 4H14V20H18V4Z"
                      fill="#0088FF"
                      stroke="#0088FF"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                    />
                  </svg>
                </div>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
