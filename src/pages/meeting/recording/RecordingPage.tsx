import { useState, useMemo, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Play } from "lucide-react";
import { useAppSelector, useAppDispatch } from "../../../store/hooks";
import { deductMinutes } from "../../../store/slices/userSlice";

// Audio 모듈 import
import { useRecordingSession, formatTime, getSpeakerColor } from "./audio";

/**
 * 실시간 음성 녹음 및 STT 변환을 수행하는 페이지 컴포넌트입니다.
 *
 * 주요 기능:
 * - 녹음 시작/중지/일시정지/재개 제어.
 * - 실시간 STT 결과(Transcript) 시각화.
 * - 오디오 파형 애니메이션 표시.
 * - 현재 발화자 및 발화 내용 실시간 표시.
 * - 터치 제스처를 통한 뷰 전환(화자 보기 <-> 전체 기록 보기).
 * - 녹음 종료 시 템플릿 선택 페이지로 이동.
 */
export default function RecordingPage() {
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.user.currentUser);
  const dispatch = useAppDispatch();
  const [currentView, setCurrentView] = useState<"speaker" | "transcript">(
    "speaker"
  );

  // 터치 제스처용 Ref
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  // WebSocket STT 엔드포인트 설정
  const wsEndpoint = useMemo(() => "wss://dev.weble.or.kr/ws", []);

  // 녹음 세션 통합 훅 사용
  const {
    isPaused,
    recordingTime,
    wsStatus,
    partialText,
    audioLevels,
    transcriptData,
    wsSessionId,
    startSession,
    stopSession,
    pauseSession,
    resumeSession,
  } = useRecordingSession(wsEndpoint);

  // Transcript 데이터 구조 분해 할당
  const { visibleTranscript, currentSpeaker, currentText } = transcriptData;

  // 녹음 시작 여부 확인 (wsStatus가 idle/connecting이 아니면 시작된 것으로 간주)
  // 또는 visibleTranscript 길이가 0보다 크거나 recordingTime이 0보다 크면 시작된 것
  const hasStarted =
    wsStatus === "streaming" ||
    wsStatus === "error" ||
    recordingTime > 0 ||
    isPaused;

  // 새로고침 방지 (녹음 중일 때)
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      // 녹음이 시작된 상태(진행 중이거나 일시정지 중)일 때만 경고
      if (hasStarted && wsStatus !== "idle") {
        e.preventDefault();
        e.returnValue = ""; // 브라우저 권장 방식
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [hasStarted, wsStatus]);

  /**
   * 녹음을 종료하고 다음 단계(템플릿 선택)로 이동합니다.
   *
   * 1. 사용자 크레딧(분 단위)을 차감합니다.
   * 2. 녹음 세션을 중지하고 오디오 Blob을 생성합니다.
   * 3. 템플릿 선택 페이지로 이동하며 녹음 데이터(transcript, audioBlob, sessionId)를 전달합니다.
   */
  const handleStopRecording = async () => {
    // 사용자 크레딧 차감
    const elapsedMinutes = Math.ceil(recordingTime / 60);
    if (elapsedMinutes > 0 && user) {
      dispatch(deductMinutes(elapsedMinutes));
    }

    // 세션 중지 및 페이지 이동
    await stopSession((audioBlob) => {
      const transcriptText = visibleTranscript
        .map((item) => `${item.speaker}: ${item.text}`)
        .join("\n\n");

      setTimeout(() => {
        navigate("/meeting/template-selection", {
          state: {
            transcript: visibleTranscript,
            transcriptText,
            sessionId: wsSessionId || undefined,
            audioBlob: audioBlob || undefined,
          },
        });
      }, 300);
    });
  };

  /**
   * 터치 시작 지점을 기록합니다.
   */
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches[0]) {
      touchStartX.current = e.touches[0].clientX;
    }
  };

  /**
   * 터치 이동 지점을 기록합니다.
   */
  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches[0]) {
      touchEndX.current = e.touches[0].clientX;
    }
  };

  /**
   * 터치 종료 시 제스처 방향을 판단하여 뷰를 전환합니다.
   * - 왼쪽으로 스와이프: 전체 기록 보기 (transcript)
   * - 오른쪽으로 스와이프: 화자 보기 (speaker)
   */
  const handleTouchEnd = () => {
    if (touchStartX.current - touchEndX.current > 50) {
      setCurrentView("transcript");
    }
    if (touchEndX.current - touchStartX.current > 50) {
      setCurrentView("speaker");
    }
  };

  /**
   * 재생/일시정지 버튼 클릭 핸들러.
   *
   * - 시작 전: 녹음 시작 (startSession).
   * - 녹음 중: 일시정지 (pauseSession).
   * - 일시정지 중: 재개 (resumeSession).
   */
  const handlePlayPause = async () => {
    if (!hasStarted) {
      // 처음 시작
      await startSession();
    } else {
      if (isPaused) {
        // 일시정지 상태 -> 재개
        await resumeSession();
      } else {
        // 녹음 중 -> 일시정지
        pauseSession();
      }
    }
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
                onClick={() => {
                  if (hasStarted && wsStatus !== "idle") {
                    if (
                      window.confirm(
                        "녹음이 진행 중입니다. 페이지를 벗어나면 녹음 데이터가 저장되지 않습니다. 정말 나가시겠습니까?"
                      )
                    ) {
                      navigate("/dashboard");
                    }
                  } else {
                    navigate("/dashboard");
                  }
                }}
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
            <div className="flex items-center justify-center min-h-full">
              <p className="font-['Pretendard:Medium',sans-serif] text-[16px] text-[#868E96] text-center">
                실행버튼을 눌러 녹음을 시작해주세요
              </p>
            </div>
          ) : currentView === "speaker" ? (
            <div className="flex flex-col items-center justify-center min-h-full">
              <div className="flex flex-col items-center justify-center text-center mb-[120px]">
                {currentSpeaker || partialText ? (
                  <>
                    {currentSpeaker && (
                      <p className="font-['Pretendard:SemiBold',sans-serif] leading-[1.2] text-[#111] text-[22px] text-center text-nowrap mb-12">
                        {currentSpeaker} 님이 말하고 있습니다.
                      </p>
                    )}
                    <div className="max-w-[370px]">
                      {currentText && (
                        <p className="font-['Pretendard:Medium',sans-serif] leading-[1.2] not-italic text-[#111] text-[16px] text-center mb-2">
                          {currentText}
                        </p>
                      )}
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
                    <p
                      className="font-['Pretendard:Regular',sans-serif] text-[14px] text-[#111] leading-[1.4] whitespace-pre-line"
                      style={{
                        backgroundColor: item.isFlush
                          ? "#ffffcc"
                          : "transparent",
                        padding: item.isFlush ? "4px 8px" : "0",
                        borderRadius: item.isFlush ? "4px" : "0",
                      }}
                    >
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}

              {partialText && (
                <div className="flex gap-[8px] mt-2">
                  <div
                    className="w-[4px] rounded-full flex-shrink-0 self-stretch"
                    style={{ backgroundColor: "#868E96" }}
                  />
                  <div className="flex-1">
                    <p
                      className="font-['SF_Pro:Regular',sans-serif] font-normal text-[9px] leading-[1.2] tracking-[-0.08px] mb-[4px] text-[#868E96]"
                      style={{ fontVariationSettings: "'wdth' 100" }}
                    >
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
              const minHeight = 4;
              const maxHeight = 58;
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
              aria-label={!hasStarted || isPaused ? "재생" : "일시정지"}
            >
              {!hasStarted || isPaused ? (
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
