import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Pause, Play, Square } from "lucide-react";
import { alert } from "../../../utils/alertService";
import { useAppSelector, useAppDispatch } from "../../../store/hooks";
import { deductMinutes } from "../../../store/slices/userSlice";
import { uploadAudioFile } from "../../../api/modules/audio";
import { convertSTT, getSTTStatus } from "../../../api/modules/stt";
import svgPaths from "../../../imports/svg-240ti3z8qp";

interface TranscriptItem {
  speaker: string;
  speakerNumber: number;
  time: string;
  text: string;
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
  const [isRecording, setIsRecording] = useState(false); // 실제 녹음 중 여부
  const [audioLevels, setAudioLevels] = useState<number[]>(Array(50).fill(0)); // 파형 레벨

  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hasAttemptedStartRef = useRef(false);

  // 남은 이용시간 계산
  const totalMinutes = user?.totalMinutes || 0;

  // 페이지 진입 시 이용시간 체크
  useEffect(() => {
    const checkTime = async () => {
      // TODO: 테스트용으로 크레딧 체크 비활성화
      // if (totalMinutes === 0) {
      //   await alert('크레딧을 충전해주세요.');
      //   navigate('/dashboard');
      //   return;
      // }
    };

    checkTime();
  }, [totalMinutes, navigate]);

  // Mock transcript data - 실시간 기록
  const transcript: TranscriptItem[] = [
    {
      speaker: "참가자 1",
      speakerNumber: 1,
      time: "00:00:03",
      text: "네 준비되었습니다.",
    },
    {
      speaker: "참가자 2",
      speakerNumber: 2,
      time: "00:00:06",
      text: "먼저 프로젝트 진행상황에 대해 논의하겠습니다.\n현재 개발 진행률은 어떻게 되나요?",
    },
    {
      speaker: "참가자 3",
      speakerNumber: 3,
      time: "00:00:10",
      text: "현재 70% 정도 완료되었습니다. 다음 주 월요일까지 베타 버전을 완성할 예정입니다.",
    },
    {
      speaker: "참가자 2",
      speakerNumber: 2,
      time: "00:00:13",
      text: "좋습니다. 그럼 다음 주 화요일 오후 2 베타 테스트 회의를 진행하도록 하겠습니다.",
    },
    {
      speaker: "참가자 1",
      speakerNumber: 1,
      time: "00:00:17",
      text: "UI 디자인도 이번 주 금요일까지 완료 예정입니다.",
    },
    {
      speaker: "참가자 2",
      speakerNumber: 2,
      time: "00:00:20",
      text: "감사합니다. 모두 수고하셨습니다.",
    },
    {
      speaker: "참가자 1",
      speakerNumber: 1,
      time: "00:00:23",
      text: "모두 수고하셨습니다.",
    },
    {
      speaker: "참가자 3",
      speakerNumber: 3,
      time: "00:00:25",
      text: "수고하셨습니다.",
    },
  ];

  // 시간 문자열을 초로 변환 (00:00:10 -> 10)
  const timeToSeconds = (timeStr: string): number => {
    const parts = timeStr.split(":");
    if (parts.length === 3) {
      // 시:분:초 형식
      const hours = parseInt(parts[0], 10);
      const minutes = parseInt(parts[1], 10);
      const seconds = parseInt(parts[2], 10);
      return hours * 3600 + minutes * 60 + seconds;
    } else {
      // 분:초 형식
      const minutes = parseInt(parts[0], 10);
      const seconds = parseInt(parts[1], 10);
      return minutes * 60 + seconds;
    }
  };

  // 현재 시간까지 ���시할 transcript 항목들 필터링
  const visibleTranscript = hasStarted
    ? transcript.filter((item) => {
        const itemTime = timeToSeconds(item.time);
        return itemTime <= recordingTime;
      })
    : [];

  // 현재 발언자와 텍스트 (가장 최근 항목)
  const currentTranscript = visibleTranscript[visibleTranscript.length - 1];
  const currentSpeaker = currentTranscript?.speaker || "";
  const currentText = currentTranscript?.text || "";

  // 타이머
  useEffect(() => {
    if (!isPaused) {
      const timer = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [isPaused]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const getSpeakerColor = (speakerNumber: number) => {
    switch (speakerNumber) {
      case 1:
        return "#0088FF";
      case 2:
        return "#FF6B6B";
      case 3:
        return "#FFD43B";
      default:
        return "#868E96";
    }
  };

  const handleStopRecording = async () => {
    // 녹음 시간 계산 및 차감 (초 단위 올림)
    const elapsedMinutes = Math.ceil(recordingTime / 60);
    if (elapsedMinutes > 0) {
      dispatch(deductMinutes(elapsedMinutes));
    }

    // MediaRecorder 종료 대기 (onstop 이벤트 처리)
    const stopRecordingAndGetBlob = (): Promise<Blob | null> => {
      return new Promise((resolve) => {
        if (
          !mediaRecorderRef.current ||
          mediaRecorderRef.current.state === "inactive"
        ) {
          resolve(null);
          return;
        }

        mediaRecorderRef.current.onstop = () => {
          if (audioChunksRef.current.length > 0) {
            const audioBlob = new Blob(audioChunksRef.current, {
              type: "audio/webm",
            });
            resolve(audioBlob);
          } else {
            resolve(null);
          }
        };

        mediaRecorderRef.current.stop();
      });
    };

    try {
      // 녹음 종료 및 Blob 생성
      const audioBlob = await stopRecordingAndGetBlob();

      // 리소스 정리
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }

      // 녹음된 텍스트 준비
      const transcriptText = visibleTranscript
        .map((item) => `${item.speaker}: ${item.text}`)
        .join("\\n\\n");

      console.log("");
      console.log("🎙️".repeat(30));
      console.log("🎙️ 녹음 종료 - 처리 시작");
      console.log("🎙️".repeat(30));
      console.log("  - transcript 항목 수:", visibleTranscript.length);
      console.log("  - transcriptText 길이:", transcriptText.length);
      console.log(
        "  - audioBlob 크기:",
        audioBlob ? (audioBlob.size / 1024 / 1024).toFixed(2) + " MB" : "null"
      );

      // 녹음된 오디오가 있으면 업로드하여 sessionId 받기
      if (audioBlob && audioBlob.size > 0) {
        console.log("");
        console.log("📤 Step 1: 오디오 파일 업로드 시작...");

        // Blob을 File로 변환
        const audioFile = new File(
          [audioBlob],
          `recording-${Date.now()}.webm`,
          { type: "audio/webm" }
        );

        console.log("📋 업로드할 파일 정보:");
        console.log("  - 파일명:", audioFile.name);
        console.log(
          "  - 파일 크기:",
          (audioFile.size / 1024 / 1024).toFixed(2),
          "MB"
        );
        console.log("  - MIME 타입:", audioFile.type);
        console.log("");

        // Step 1: 오디오 업로드 (sessionId 없이 ��출 -> 새 세션 생성)
        const uploadResponse = await uploadAudioFile(audioFile);

        const sessionId = uploadResponse.body?.session?.id;

        console.log("");
        console.log("✅ Step 1 완료: 오디오 업로드 성공!");
        console.log("  - sessionId:", sessionId);

        if (!sessionId) {
          throw new Error("세션 ID를 받지 못했습니다.");
        }

        // Step 2: STT 변환 요청
        console.log("");
        console.log("🎯 Step 2: STT 변환 요청 시작...");

        try {
          await convertSTT(sessionId);
          console.log("✅ Step 2 완료: STT 변환 요청 성공 (비동기 처리 시작)");
        } catch (sttError: any) {
          console.error("⚠️ STT 변환 요청 실패:", sttError);
          // STT 변환 실패해도 계속 진행 (폴링에서 확인)
        }

        // Step 3: STT 변환 상태 폴링
        console.log("");
        console.log("⏳ Step 3: STT 변환 완료 대기 중...");

        let sttCompleted = false;
        let sttError: string | undefined;
        let transcriptItems: any[] = [];
        let fullText = "";
        const maxAttempts = 60; // 최대 60번 시도 (60초)
        let attempts = 0;

        while (!sttCompleted && attempts < maxAttempts) {
          attempts++;

          try {
            const statusResponse = await getSTTStatus(sessionId);

            if (statusResponse.body) {
              // STT 완료됨
              sttCompleted = true;
              transcriptItems = statusResponse.body.transcript || [];
              fullText =
                statusResponse.body.fullText || statusResponse.body.text || "";

              console.log("");
              console.log("✅ Step 3 완료: STT 변환 성공!");
              console.log("  - transcript 항목:", transcriptItems.length);
              console.log("  - fullText 길이:", fullText.length);
              break;
            }
          } catch (error: any) {
            // 404 또는 다른 오류 = 아직 변환 중
            if (attempts < maxAttempts) {
              console.log(`  ⏳ 대기 중... (${attempts}/${maxAttempts})`);
              await new Promise((resolve) => setTimeout(resolve, 1000)); // 1초 대기
            } else {
              sttError = "STT 변환 시간이 초과되었습니다.";
              console.error("❌ STT 변환 타임아웃");
            }
          }
        }

        console.log("");
        console.log("🎯 모든 단계 완료 - 템플릿 선택 페이지로 이동");
        console.log("");

        // 템플릿 선택 페이지로 이동
        navigate("/meeting/template-selection", {
          state: {
            transcript: sttCompleted ? transcriptItems : visibleTranscript, // STT 성공 시 실제 데이터, 실패 시 mock 데이터
            transcriptText: sttCompleted ? fullText : transcriptText,
            sessionId: sessionId, // 백엔드에서 받은 실제 sessionId 전달
            sttError: sttError, // STT 오류가 있으면 전달
          },
        });
      } else {
        // 녹음된 오디오가 없는 경우 (에러 처리)
        console.warn("⚠️ 녹음된 오디오가 없습니다.");
        await alert("녹음된 오디오가 없습니다. 다시 시도해주세요.");
        navigate("/dashboard");
      }
    } catch (error: any) {
      console.error("");
      console.error("❌ 녹음 처리 중 오류 발생:", error);
      console.error("");

      // 리소스 정리
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }

      const errorMessage =
        error?.response?.data?.errorMessage ||
        error?.message ||
        "녹음 처리 중 오류가 발생했습니다.";
      await alert(errorMessage + " 다시 시도해주세요.");
      navigate("/dashboard");
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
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

  // 생/시정지 버튼 클릭 시 녹음 시작 표시
  const handlePlayPause = async () => {
    if (!hasStarted) {
      setHasStarted(true);
      // 첫 시작 시 녹음 권한 요청 및 시작
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        streamRef.current = stream;

        // AudioContext 설정
        const audioContext = new AudioContext();
        audioContextRef.current = audioContext;
        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        analyserRef.current = analyser;
        source.connect(analyser);

        // MediaRecorder 설정
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.start();
        setIsRecording(true);
        setIsPaused(false);
      } catch (error) {
        await alert(
          "마이크 권한이 필요합니다. 브라우저 설정에서 마이크 권한을 허용해주세요."
        );
        return;
      }
    } else {
      // 이미 시작된 경우 일시정지/재생
      if (isPaused) {
        // 재개
        if (
          mediaRecorderRef.current &&
          mediaRecorderRef.current.state === "paused"
        ) {
          mediaRecorderRef.current.resume();
        }
        if (
          audioContextRef.current &&
          audioContextRef.current.state === "suspended"
        ) {
          audioContextRef.current.resume();
        }
      } else {
        // 일시정지
        if (
          mediaRecorderRef.current &&
          mediaRecorderRef.current.state === "recording"
        ) {
          mediaRecorderRef.current.pause();
        }
        if (
          audioContextRef.current &&
          audioContextRef.current.state === "running"
        ) {
          audioContextRef.current.suspend();
        }
      }
      setIsPaused(!isPaused);
    }
  };

  // 파형 애니메이션 useEffect
  useEffect(() => {
    if (!analyserRef.current || isPaused || !hasStarted) {
      // 일시정지 상태면 애니메이션 중지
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
      if (!analyserRef.current || isPaused) {
        return;
      }

      analyserRef.current.getByteFrequencyData(dataArray);

      // 50개의 막대로 샘플링
      const newLevels: number[] = [];
      const step = Math.floor(bufferLength / 50);

      for (let i = 0; i < 50; i++) {
        const index = i * step;
        const value = dataArray[index] / 255; // 0-1 사이 값으로 정규화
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
  }, [isPaused, hasStarted]);

  // 컴포넌트 언마운트 시 소스 정리
  useEffect(() => {
    return () => {
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        mediaRecorderRef.current.stop();
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const drawWaveform = () => {
    if (!analyserRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const canvasCtx = canvas.getContext("2d");
    if (!canvasCtx) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationFrameRef.current = requestAnimationFrame(draw);

      analyser.getByteFrequencyData(dataArray);

      canvasCtx.clearRect(0, 0, canvas.width, canvas.height);

      const barCount = 60; // 막대 개수
      const barWidth = canvas.width / barCount;
      const maxBarHeight = canvas.height;

      for (let i = 0; i < barCount; i++) {
        // 주파수 데이터에서 샘플링
        const dataIndex = Math.floor((i / barCount) * bufferLength);
        const value = dataArray[dataIndex];

        // 값을 0-1 범위로 정규화하고, 최소 높이 20% 유지
        const normalizedValue = value / 255;
        const minHeight = 0.2;
        const barHeight =
          maxBarHeight * (minHeight + normalizedValue * (1 - minHeight));

        const x = i * barWidth;
        const y = (maxBarHeight - barHeight) / 2; // 중앙 정렬

        canvasCtx.fillStyle = "#0088FF";
        canvasCtx.fillRect(x, y, barWidth - 2, barHeight);
      }
    };

    draw();
  };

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
                {currentSpeaker ? (
                  <>
                    <p className="font-['Pretendard:SemiBold',sans-serif] leading-[1.2] text-[#111] text-[22px] text-center text-nowrap mb-12">
                      {currentSpeaker} 님이 말하고 있습니다.
                    </p>
                    <div className="max-w-[370px]">
                      <p className="font-['Pretendard:Medium',sans-serif] leading-[1.2] not-italic text-[#111] text-[16px] text-center">
                        {currentText}
                      </p>
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          ) : (
            /* Transcript List View */
            <div className="flex flex-col gap-[12px] py-4 pb-20">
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
                    <p className="font-['Pretendard:Regular',sans-serif] text-[14px] text-[#111] leading-[1.4] whitespace-pre-line">
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}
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
