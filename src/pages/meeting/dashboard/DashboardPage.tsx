import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronRight,
  Plus,
  Menu,
  Mic,
  Upload,
  FileText,
  Calendar,
  CreditCard,
  LogOut,
  X,
} from "lucide-react";

import STTProcessMonitor from "../../../components/meeting/STTProcessMonitor";
import type { STTProcessState } from "../../../components/meeting/STTProcessMonitor";
import { useTemplates } from "../../../hooks/templates/useTemplates";
import { useLogout } from "../../../hooks/auth/useLogout";
import { useUploadAudioFile } from "../../../hooks/audio/useAudioUpload";
import { useSTTConvert } from "../../../hooks/stt/useSTTConvert";
import { getSTTStatus } from "../../../api/modules/stt";
import { useAppSelector, useAppDispatch } from "../../../store/hooks";
import { useWallet } from "../../../hooks/wallet/useWallet";
import { Template } from "../../../api/modules/templates";
import { alert, confirm } from "../../../utils/alertService";
import { deductMinutes } from "../../../store/slices/userSlice";

import svgPaths from "../../../imports/svg-tmpp8oqopu";

export default function DashboardPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.user.currentUser);

  // 백엔드 지갑 API 호출
  const { data: wallet, isLoading: isLoadingWallet } = useWallet();

  const { data: templates = [], isLoading, isError, error } = useTemplates();
  // useMeetings()는 DashboardPage에서 사용하지 않으므로 제거

  const { mutate: logout } = useLogout();
  const { mutate: uploadAudioFile } = useUploadAudioFile();
  const { mutate: sttConvert } = useSTTConvert();
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(
    null
  );
  const [isPlusFabOpen, setIsPlusFabOpen] = useState(false);
  const [isMenuFabOpen, setIsMenuFabOpen] = useState(false);
  const [showStorageAlert, setShowStorageAlert] = useState(false);
  const [isProcessingAudio, setIsProcessingAudio] = useState(false);
  const [sttPollingAttempts, setSttPollingAttempts] = useState(0);
  const [sttPollingStartTime, setSttPollingStartTime] = useState<number>(0);
  const [cancelPolling, setCancelPolling] = useState(false);

  // STT 프로세스 모니터링 상태
  const [processState, setProcessState] = useState<STTProcessState>({
    currentStep: null,
    upload: { status: "waiting" },
    convert: { status: "waiting" },
    polling: { status: "waiting" },
    minutes: { status: "waiting" },
  });
  const [showProcessMonitor, setShowProcessMonitor] = useState(false);

  // 새로고침 방지 (파일 업로드/STT 변환 중일 때)
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isProcessingAudio) {
        e.preventDefault();
        e.returnValue = "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isProcessingAudio]);

  /**
   * 진행 중인 작업이 있을 때 페이지 이동을 확인하는 유틸리티 함수입니다.
   */
  const handleProtectedNavigate = (path: string | (() => void)) => {
    if (isProcessingAudio) {
      if (
        window.confirm(
          "현재 파일 업로드 또는 STT 변환이 진행 중입니다. 페이지를 벗어나면 작업이 중단될 수 있습니다. 정말 이동하시겠습니까?"
        )
      ) {
        if (typeof path === "string") {
          navigate(path);
        } else {
          path();
        }
      }
    } else {
      if (typeof path === "string") {
        navigate(path);
      } else {
        path();
      }
    }
  };

  // 디버깅: templates 로딩 상태 확인
  console.log("DashboardPage - templates loading:", isLoading);
  console.log("DashboardPage - templates error:", isError, error);
  console.log("DashboardPage - templates data:", templates);

  // 디버깅: user 정보 확인
  console.log("DashboardPage - user:", user);
  console.log("DashboardPage - wallet:", wallet);

  // 남은 이용시간 계산 (백엔드 wallet API 우선 사용)
  const creditBalance = wallet?.creditBalance ?? user?.totalMinutes ?? 0;
  const remainingHours = Math.floor(creditBalance / 60);
  const remainingMinutes = creditBalance % 60;

  const usedPercentage = 45;

  // 스토리지 활성화 여부 (만료일이 있고 현재 시간보다 미래면 활성화)
  const isStorageActive = wallet?.storageExpiresAt
    ? new Date(wallet.storageExpiresAt) > new Date()
    : false;

  // 녹음/회의 시작 전 크레딧 체크 함수
  const checkRemainingTime = (): boolean => {
    if (creditBalance === 0) {
      alert("크레딧을 충전해주세요.");
      return false;
    }
    return true;
  };

  // 새 회의 생성 핸들러
  const handleNewMeeting = () => {
    if (!checkRemainingTime()) {
      return;
    }
    navigate("/recording");
  };

  // 기본 템플릿 선택
  useEffect(() => {
    const defaultTemplate =
      templates.find((t) => t.isDefault) || templates[0] || null;
    if (defaultTemplate && !selectedTemplate) {
      setSelectedTemplate(defaultTemplate);
    }
  }, [templates, selectedTemplate]);

  // 회의록 데이터 - DashboardPage에서는 표시하지 않음 (RecordsPage에서만 표시)
  const recentMeetings: any[] = [];

  if (isLoading && !templates.length) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f1f3f5] w-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0088FF]"></div>
      </div>
    );
  }

  return (
    <div className="bg-[#f1f3f5] min-h-screen w-full relative overflow-x-hidden">
      <div className="bg-[#f1f3f5] w-full max-w-[768px] mx-auto relative pb-20">
        {/* Header - Toolbar */}
        <div className="flex items-center justify-between px-4 pt-4 pb-3">
          <button
            type="button"
            onClick={() => handleProtectedNavigate("/main")}
            className="flex items-center"
          >
            <img
              src="/coremeetlogo.png"
              alt="Core Meet Logo"
              className="h-[50px] w-auto object-contain"
            />
          </button>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleProtectedNavigate("/profile")}
              className="w-6 h-6 flex items-center justify-center"
              aria-label="프로필"
            >
              <div className="w-6 h-6">
                <svg
                  className="block size-full"
                  fill="none"
                  preserveAspectRatio="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    d={svgPaths.p82039c0}
                    stroke="#111111"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                  <path
                    d={svgPaths.p2c19cb00}
                    stroke="#111111"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                </svg>
              </div>
            </button>
            <button
              type="button"
              onClick={() => handleProtectedNavigate(() => logout())}
              className="w-6 h-6 flex items-center justify-center"
              aria-label="로그아웃"
            >
              <LogOut className="w-5 h-5 text-[#111]" />
            </button>
          </div>
        </div>

        {/* Usage Stats Cards */}
        <div className="px-4 mt-6">
          <div className="w-full">
            {/* Time Usage Card */}
            <div
              onClick={() => handleProtectedNavigate("/credit/purchase")}
              className="bg-white rounded-[13px] p-4 cursor-pointer h-[177px] flex flex-col"
            >
              <div className="flex items-center justify-between mb-6">
                <p
                  className="font-['SF_Pro:Medium',sans-serif] font-[510] text-[16px] text-[#111] leading-[22px]"
                  style={{ fontVariationSettings: "'wdth' 100" }}
                >
                  남은 이용시간
                </p>
                <p className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#868e96] leading-[1.2]">
                  최초 회원가입 시 3시간 무료 제공
                </p>
              </div>
              <p
                className="font-['SF_Pro:Semibold',sans-serif] font-[590] text-[22px] text-[#111] leading-[1.2] mb-6"
                style={{ fontVariationSettings: "'wdth' 100" }}
              >
                {remainingHours}시간 {remainingMinutes}분
              </p>
              <div className="mt-auto w-full h-[4px] bg-[#e9ecef] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0088FF] rounded-full transition-all duration-300"
                  style={{ width: `${usedPercentage}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Meetings Section */}
        <div className="px-4 mt-6">
          <button
            type="button"
            onClick={() => handleProtectedNavigate("/records")}
            className="w-full bg-white rounded-[13px] px-4 py-3 flex items-center justify-between hover:bg-neutral-50 transition-colors"
          >
            <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[14px] text-[#111] leading-[1.2]">
              최근 회의
            </p>
            <ChevronRight className="w-5 h-5 text-[#868e96]" />
          </button>
        </div>

        {/* Meeting Cards - Empty state */}
        <div className="px-4 mt-4 pb-8">
          {recentMeetings.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <button
                type="button"
                onClick={() => handleNewMeeting()}
                className="bg-[#0088FF] rounded-[20px] px-12 py-4 hover:bg-[#0077DD] transition-colors min-w-[200px]"
              >
                <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[14px] text-white leading-[1.2]">
                  새 회의 시작하기
                </p>
              </button>
              <button
                type="button"
                onClick={() => handleProtectedNavigate("/templates")}
                className="bg-white rounded-[20px] px-12 py-4 hover:bg-neutral-50 transition-colors border border-[#dee2e6] min-w-[200px]"
              >
                <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[14px] text-[#111] leading-[1.2]">
                  보고서 양식
                </p>
              </button>
            </div>
          )}
        </div>

        {/* Floating Action Menu - Plus FAB (녹음, 파일 업로드) */}
        {isPlusFabOpen && (
          <div className="fixed bottom-[80px] right-[20px] bg-white rounded-[15px] p-5 shadow-[0px_4px_12px_0px_rgba(0,0,0,0.25)] z-40">
            <div className="flex flex-col gap-5">
              {/* 녹음 */}
              <button
                type="button"
                onClick={() => handleNewMeeting()}
                className="flex items-center gap-[15px] hover:opacity-70 transition-opacity"
              >
                <Mic className="w-[22px] h-[22px] text-[#111]" />
                <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.43px]">
                  녹음
                </p>
              </button>

              {/* 파일 업로드 */}
              <button
                type="button"
                onClick={() => {
                  // 크레딧 체크
                  if (!checkRemainingTime()) {
                    return;
                  }

                  // File upload functionality
                  const fileInput = document.createElement("input");
                  fileInput.type = "file";
                  fileInput.accept = "audio/*";
                  fileInput.onchange = async (event) => {
                    const target = event.target as HTMLInputElement;
                    if (target.files && target.files.length > 0) {
                      const file = target.files[0];

                      console.log("📁 파일 선택됨:", file?.name);

                      setIsProcessingAudio(true);
                      setSttPollingAttempts(0);
                      setSttPollingStartTime(Date.now());
                      setCancelPolling(false);
                      setIsPlusFabOpen(false);

                      // 프로세스 모니터 초기화 및 표시
                      setProcessState({
                        currentStep: "upload",
                        upload: {
                          status: "processing",
                          fileName: file?.name,
                          fileSize: file?.size,
                        },
                        convert: { status: "waiting" },
                        polling: { status: "waiting" },
                        minutes: { status: "waiting" },
                      });
                      setShowProcessMonitor(true);

                      // 1단계: 오디오 파일 업로드
                      uploadAudioFile(
                        { file: file as File, sessionId: undefined },
                        {
                          onSuccess: (uploadResponse) => {
                            console.log("");
                            console.log("✅".repeat(30));
                            console.log(
                              "✅ 1단계 완료: 오디오 파일 업로드 성공"
                            );
                            console.log("✅".repeat(30));
                            console.log(
                              "📦 전체 응답:",
                              JSON.stringify(uploadResponse, null, 2)
                            );
                            console.log(
                              "📦 errorCode:",
                              uploadResponse?.errorCode
                            );
                            console.log(
                              "📦 body 존재:",
                              !!uploadResponse?.body
                            );
                            console.log(
                              "📦 body.session.id (sessionId):",
                              uploadResponse?.body?.session?.id
                            );
                            console.log(
                              "📦 body.session.status:",
                              uploadResponse?.body?.session?.status
                            );
                            console.log(
                              "📦 body.file.id:",
                              uploadResponse?.body?.file?.id
                            );
                            console.log(
                              "📦 body.file.filePath:",
                              uploadResponse?.body?.file?.filePath
                            );
                            console.log(
                              "📦 body.file.durationSec:",
                              uploadResponse?.body?.file?.durationSec
                            );

                            // sessionId 추출 (타입: number)
                            // ✅ 실제 백엔드 응답: body.session.id가 sessionId
                            const sessionId = uploadResponse.body?.session?.id;

                            console.log("");
                            console.log(
                              "🔑 sessionId 추출 결과:",
                              sessionId,
                              "(타입:",
                              typeof sessionId,
                              ")"
                            );

                            if (!sessionId) {
                              console.error("");
                              console.error("❌".repeat(30));
                              console.error("❌ sessionId를 찾을 수 없습니다!");
                              console.error("❌".repeat(30));
                              console.error(
                                "📦 uploadResponse.body:",
                                uploadResponse.body
                              );
                              setIsProcessingAudio(false);
                              setSttPollingAttempts(0);
                              setProcessState((prev) => ({
                                ...prev,
                                currentStep: null,
                                upload: { ...prev.upload, status: "error" },
                                error: "세션 ID를 찾을 수 없습니다.",
                              }));
                              alert("세션 ID를 찾을 수 없습니다.");
                              return;
                            }

                            // 오디오 파일 길이에 따른 크레딧 차감
                            const durationSec =
                              uploadResponse.body?.file?.durationSec;
                            if (durationSec && durationSec > 0) {
                              // 초 단위를 올림하여 분으로 변환 (1초라도 있으면 1분으로 계산)
                              const durationMinutes = Math.ceil(
                                durationSec / 60
                              );
                              console.log(
                                `💳 크레딧 차감: ${durationSec}초 → ${durationMinutes}분`
                              );
                              dispatch(deductMinutes(durationMinutes));
                            }

                            // 1단계 성공 상태 업데이트
                            setProcessState((prev) => ({
                              ...prev,
                              currentStep: "convert",
                              upload: {
                                ...prev.upload,
                                status: "success",
                                sessionId: sessionId,
                                fileId: uploadResponse.body?.file?.id,
                              },
                              convert: {
                                status: "processing",
                                message: "STT 변환 요청 중...",
                              },
                            }));

                            // 2단계: STT 변환 시작 (POST /stt/sessions/{sessionId}/convert)
                            console.log(
                              "🚀 2단계 시작: STT 변환 요청 - sessionId:",
                              sessionId
                            );
                            console.log("📋 sessionId 확인:");
                            console.log("  - 값:", sessionId);
                            console.log("  - 타입:", typeof sessionId);
                            console.log(
                              "  - isNumber:",
                              typeof sessionId === "number"
                            );
                            console.log("  - isValid:", sessionId > 0);

                            sttConvert(sessionId, {
                              onSuccess: async (convertResponse) => {
                                console.log("");
                                console.log("✅".repeat(25));
                                console.log("✅ 2단계 완료: STT 변환 시작됨");
                                console.log("✅".repeat(25));
                                console.log(
                                  "📦 변환 응답:",
                                  JSON.stringify(convertResponse, null, 2)
                                );

                                // 2단계 성공 상태 업데이트
                                setProcessState((prev) => ({
                                  ...prev,
                                  currentStep: "polling",
                                  convert: {
                                    status: "success",
                                    message: "STT 변환이 시작되었습니다",
                                  },
                                  polling: {
                                    status: "processing",
                                    attempts: 0,
                                    maxAttempts: 40,
                                  },
                                }));

                                // 3단계: 폴링으로 STT 상태 확인 (GET /stt/sessions/{sessionId})
                                console.log("🔄 3단계 시작: STT 상태 폴링");
                                const maxAttempts = 120; // 최대 10분 (120회 × 5초 = 600초)
                                let attempts = 0;
                                let consecutive404Count = 0; // 연속 404 카운터

                                const pollStatus = async () => {
                                  // 취소 확인
                                  if (cancelPolling) {
                                    console.log("⛔ STT 변환 취소됨");
                                    setIsProcessingAudio(false);
                                    setSttPollingAttempts(0);
                                    return;
                                  }

                                  try {
                                    attempts++;
                                    setSttPollingAttempts(attempts);

                                    // 폴링 시도 횟수 업데이트
                                    setProcessState((prev) => ({
                                      ...prev,
                                      polling: {
                                        ...prev.polling,
                                        status: "processing",
                                        attempts,
                                        maxAttempts: 120,
                                      },
                                    }));

                                    console.log("");
                                    console.log(
                                      `🔍 [시도 ${attempts}/${maxAttempts}] STT 상태 확인`
                                    );
                                    console.log("🔍 sessionId:", sessionId);
                                    console.log(
                                      "🔍 요청 시각:",
                                      new Date().toLocaleTimeString()
                                    );

                                    const statusResponse =
                                      await getSTTStatus(sessionId);

                                    console.log("");
                                    console.log("📦 STT 상태 응답:");
                                    console.log(
                                      "  - body 존재:",
                                      !!statusResponse.body
                                    );
                                    console.log(
                                      "  - segments 개수:",
                                      statusResponse.body?.segments?.length || 0
                                    );
                                    console.log(
                                      "  - fullText 길이:",
                                      statusResponse.body?.fullText?.length || 0
                                    );
                                    console.log(
                                      "  - speakers 개수:",
                                      statusResponse.speakers?.length || 0
                                    );
                                    console.log(
                                      "  - language:",
                                      statusResponse.language
                                    );
                                    console.log(
                                      "  - duration:",
                                      statusResponse.duration
                                    );
                                    console.log(
                                      "📦 전체 응답:",
                                      JSON.stringify(statusResponse, null, 2)
                                    );

                                    // 성공 시 404 카운터 리셋
                                    consecutive404Count = 0;

                                    // body 상태로 처리 중 여부 확인
                                    // 수정: body.fullText 또는 body.segments 중 하나라도 있으면 완료로 판단
                                    const isProcessing =
                                      !statusResponse.body ||
                                      ((!statusResponse.body.fullText ||
                                        statusResponse.body.fullText.length ===
                                          0) &&
                                        (!statusResponse.body.segments ||
                                          statusResponse.body.segments
                                            .length === 0));

                                    console.log("🔍 완료 여부 판단:");
                                    console.log(
                                      "  - body 존재:",
                                      !!statusResponse.body
                                    );
                                    console.log(
                                      "  - fullText 존재:",
                                      !!statusResponse.body?.fullText
                                    );
                                    console.log(
                                      "  - segments 존재:",
                                      !!statusResponse.body?.segments &&
                                        statusResponse.body.segments.length > 0
                                    );
                                    console.log(
                                      "  - isProcessing:",
                                      isProcessing
                                    );
                                    console.log(
                                      "  - 최종:",
                                      isProcessing
                                        ? "⏳ 처리 중 - 계속 폴링"
                                        : "✅ 완료 - 템플릿 페이지 이동"
                                    );

                                    if (isProcessing) {
                                      console.log(
                                        `⏳ STT 처리 중... 5초 후 재시도 (${attempts}/${maxAttempts})`
                                      );
                                      if (attempts < maxAttempts) {
                                        setTimeout(pollStatus, 5000);
                                      } else {
                                        console.error(
                                          "⏰ 타임아웃: 최대 시도 횟수 초과"
                                        );
                                        setIsProcessingAudio(false);
                                        setSttPollingAttempts(0);
                                        setProcessState((prev) => ({
                                          ...prev,
                                          currentStep: null,
                                          polling: {
                                            ...prev.polling,
                                            status: "error",
                                          },
                                          error:
                                            "STT 변환 시간이 초과되었습니다.",
                                        }));
                                        await alert(
                                          "STT 변환 시간이 초과되었습니다."
                                        );
                                      }
                                      return;
                                    }

                                    // STT 완료!
                                    console.log(
                                      "✅ 3단계 완료: STT 변환 성공!"
                                    );
                                    console.log(
                                      "📦 최종 결과:",
                                      statusResponse
                                    );

                                    // 3단계 성공 상태 업데이트
                                    setProcessState((prev) => ({
                                      ...prev,
                                      currentStep: null,
                                      polling: {
                                        ...prev.polling,
                                        status: "success",
                                        sttText:
                                          statusResponse.body?.fullText || "",
                                      },
                                    }));

                                    setIsProcessingAudio(false);
                                    setSttPollingAttempts(0);

                                    const transcriptItems =
                                      statusResponse.body?.segments?.map(
                                        (segment, index) => {
                                          // Swagger 스키마에는 speaker 필드가 segments에 없음
                                          // speakers 배열에서 시간대 매칭으로 찾아야 함
                                          const matchedSpeaker =
                                            statusResponse.speakers?.find(
                                              (spk) =>
                                                spk.start <= segment.start &&
                                                spk.end >= segment.end
                                            );
                                          return {
                                            speaker:
                                              matchedSpeaker?.speaker ||
                                              `Speaker ${index + 1}`,
                                            speakerNumber: index + 1,
                                            time: `${Math.floor(segment.start / 60)}:${(segment.start % 60).toString().padStart(2, "0")}`,
                                            text: segment.text,
                                          };
                                        }
                                      ) || [];

                                    console.log("");
                                    console.log("SUCCESS".repeat(15));
                                    console.log(
                                      "STT SUCCESS - Navigate to template selection"
                                    );
                                    console.log("sessionId:", sessionId);
                                    console.log(
                                      "transcript count:",
                                      transcriptItems.length
                                    );
                                    console.log(
                                      "text length:",
                                      statusResponse.body?.fullText?.length || 0
                                    );
                                    console.log("SUCCESS".repeat(15));

                                    navigate("/meeting/template-selection", {
                                      state: {
                                        transcript: transcriptItems,
                                        transcriptText:
                                          statusResponse.body?.fullText || "",
                                        sessionId: sessionId,
                                      },
                                    });
                                  } catch (error: any) {
                                    console.error(
                                      "❌ STT 상태 확인 에러:",
                                      error
                                    );

                                    ("회의록 자동 생성에 실패했습니다. 수동으로 생성해주세요.");

                                    // DELETE_ABOVE
                                    console.error(
                                      "❌ STT 상태 확인 에러:",
                                      error
                                    );
                                    console.error(
                                      "📛 에러 응답:",
                                      error?.response?.data
                                    );
                                    console.error(
                                      "📛 HTTP 상태:",
                                      error?.response?.status
                                    );
                                    console.error(
                                      "📛 현재 시도:",
                                      attempts,
                                      "/",
                                      maxAttempts
                                    );

                                    const httpStatus2 = error?.response?.status;
                                    const is404_2 = httpStatus2 === 404;

                                    if (is404_2) {
                                      consecutive404Count++;
                                      console.log(
                                        `⚠️ 404 에러 발생 (연속 ${consecutive404Count}회)`
                                      );

                                      // 30회 이상 연속 404면 백엔드 미구현으로 판단 (약 2분 30초)
                                      if (consecutive404Count >= 30) {
                                        console.error("");
                                        console.error("⛔".repeat(25));
                                        console.error(
                                          "⛔ 30회 이상 404 에러 - 백엔드 STT GET 엔드포인트 미구현 가능성"
                                        );
                                        console.error(
                                          "⛔ sessionId:",
                                          sessionId
                                        );
                                        console.error(
                                          "⛔ 요청 URL: GET /stt/sessions/" +
                                            sessionId
                                        );
                                        console.error("⛔".repeat(25));

                                        setIsProcessingAudio(false);
                                        setSttPollingAttempts(0);
                                        setProcessState((prev) => ({
                                          ...prev,
                                          currentStep: null,
                                          polling: {
                                            ...prev.polling,
                                            status: "error",
                                          },
                                          error:
                                            "STT 변환 기능이 백엔드에서 아직 구현되지 않았습니다.",
                                        }));

                                        const continueWithoutSTT =
                                          await confirm(
                                            "STT 변환 기능이 백엔드에서 아직 구현되지 않았습니다.\n\n" +
                                              "GET /stt/sessions/{sessionId} 엔드포인트가 404 에러를 반환합니다.\n\n" +
                                              "STT 텍스트 없이 회의록 생성 페이지로 이동하시겠습니까?"
                                          );

                                        if (continueWithoutSTT) {
                                          console.log("");
                                          console.log("✅".repeat(30));
                                          console.log(
                                            "✅ 사용자가 STT 없이 계속 진행 선택"
                                          );
                                          console.log(
                                            "✅ 회의록 선택 페이지로 이동합니다"
                                          );
                                          console.log(
                                            "✅ sessionId:",
                                            sessionId
                                          );
                                          console.log("✅".repeat(30));

                                          navigate(
                                            "/meeting/template-selection",
                                            {
                                              state: {
                                                transcript: [],
                                                transcriptText: "",
                                                sessionId: sessionId,
                                                sttError:
                                                  "STT 엔드포인트 미구현 (404)",
                                              },
                                            }
                                          );
                                        }
                                      } else {
                                        // 15회 미만 연속 404 - 재시도
                                        console.log(
                                          "⚠️ 404 에러 - 5초 후 재시도 (연속 " +
                                            consecutive404Count +
                                            "회, 시도 " +
                                            attempts +
                                            "/" +
                                            maxAttempts +
                                            ")"
                                        );
                                        if (attempts < maxAttempts) {
                                          setTimeout(pollStatus, 5000); // 404 발생 시 5초 대기
                                        } else {
                                          setIsProcessingAudio(false);
                                          setSttPollingAttempts(0);
                                          setProcessState((prev) => ({
                                            ...prev,
                                            currentStep: null,
                                            polling: {
                                              ...prev.polling,
                                              status: "error",
                                            },
                                            error:
                                              "STT 변환 시간이 초과되었습니다.",
                                          }));
                                          await alert(
                                            "STT 변환 시간이 초과되었습니다."
                                          );
                                        }
                                      }
                                    } else {
                                      // 404가 아닌 다른 에러 → 즉시 중단
                                      console.error(
                                        "⛔ 404가 아닌 에러 → 중단"
                                      );
                                      setIsProcessingAudio(false);
                                      setSttPollingAttempts(0);
                                      setProcessState((prev) => ({
                                        ...prev,
                                        currentStep: null,
                                        polling: {
                                          ...prev.polling,
                                          status: "error",
                                        },
                                        error:
                                          "STT 상태 확인에 실패했습니다 (HTTP " +
                                          (httpStatus2 || "알 수 없음") +
                                          ")",
                                      }));
                                      await alert(
                                        "STT 상태 확인에 실패했습니다.\nHTTP 상태: " +
                                          (httpStatus2 || "알 수 없음") +
                                          "\n백엔드 개발자에게 문의하세요."
                                      );
                                    }
                                  }
                                };

                                // 폴링 즉시 시작 (첫 시도는 10초 후 - 백엔드가 STT 데이터를 생성할 시간 확보)
                                console.log(
                                  "⏰ 10초 후 첫 번째 상태 확인 시작..."
                                );
                                setTimeout(pollStatus, 10000);
                              },
                              onError: (error: any) => {
                                console.log("");
                                console.error("❌".repeat(25));
                                console.error("❌ 2단계: STT 변환 요청 에러");
                                console.error("❌".repeat(25));
                                console.error("📛 에러 객체:", error);
                                console.error(
                                  "📛 에러 메시지:",
                                  error?.message
                                );
                                console.error("📛 에러 코드:", error?.code);
                                console.error(
                                  "📛 HTTP 상태:",
                                  error?.response?.status
                                );
                                console.error(
                                  "📛 응답 데이터:",
                                  JSON.stringify(error?.response?.data, null, 2)
                                );
                                console.error(
                                  "📛 요청 URL:",
                                  error?.config?.url
                                );
                                console.error("❌".repeat(25));

                                const status = error?.response?.status;
                                const isTimeoutError =
                                  error?.code === "ECONNABORTED" ||
                                  error?.message?.includes("timeout");

                                // 403/401 에러는 즉시 실패 (권한 문제)
                                if (status === 403 || status === 401) {
                                  console.error("");
                                  console.error("⛔".repeat(25));
                                  console.error("⛔ 403/401 에러 - 권한 문제");
                                  console.error("⛔ sessionId:", sessionId);
                                  console.error(
                                    "⛔ 원인: 토큰이 만료되었거나 세션이 다른 사용자 소유일 수 있습니다"
                                  );
                                  console.error("⛔".repeat(25));

                                  setIsProcessingAudio(false);
                                  setSttPollingAttempts(0);
                                  setProcessState((prev) => ({
                                    ...prev,
                                    currentStep: null,
                                    convert: {
                                      status: "error",
                                      message: "권한이 없습니다",
                                    },
                                    error:
                                      status === 403
                                        ? "세션에 대한 권한이 없습니다."
                                        : "인증이 만료되었습니다.",
                                  }));

                                  alert(
                                    status === 403
                                      ? "⛔ 권한 에러 (403 Forbidden)\n\nSessionId: " +
                                          sessionId +
                                          "\n\n원인:\n1. 세션이 다른 사용자 소유\n2. 토큰이 만료됨\n3. 백엔드 권한 설정 오류\n\n백엔드 개발자에게 문의하세요."
                                      : "인증이 만료되었습니다. 다시 로그인하세요."
                                  );

                                  if (status === 401) {
                                    localStorage.removeItem("accessToken");
                                    localStorage.removeItem("refreshToken");
                                    window.location.href = "/login";
                                  }

                                  return;
                                }

                                // timeout 에러는 백엔드가 응답을 늦게 주는 것 → 폴링으로 확인
                                if (isTimeoutError) {
                                  console.log("");
                                  console.log("⚠️".repeat(25));
                                  console.log(
                                    "⚠️ Timeout 감지: 백엔드가 30초 내에 응답 안 함"
                                  );
                                  console.log(
                                    "⚠️ 변환은 진행 중일 수 있으므로 폴링으로 확인"
                                  );
                                  console.log("⚠️".repeat(25));

                                  // convert를 성공으로 간주하고 바로 폴링 시작
                                  alert(
                                    "STT 변환이 시작되었습니다. 상태를 확인 중입니다..."
                                  );

                                  // 2단계를 성공으로 처리하고 수동으로 onSuccess 로직 실행
                                  const manualOnSuccess = async () => {
                                    console.log("");
                                    console.log("✅".repeat(25));
                                    console.log(
                                      "✅ 2단계: Timeout 발생 → 폴링으로 전환"
                                    );
                                    console.log("✅".repeat(25));

                                    // 2단계 성공 상태 업데이트
                                    setProcessState((prev) => ({
                                      ...prev,
                                      currentStep: "polling",
                                      convert: {
                                        status: "success",
                                        message: "STT 변환이 시작되었습니다",
                                      },
                                      polling: {
                                        status: "processing",
                                        attempts: 0,
                                        maxAttempts: 40,
                                      },
                                    }));

                                    // 폴링 시작 (기존 onSuccess의 폴링 로직과 동일)

                                    console.log("🔄 3단계 시작: STT 상태 폴링");

                                    const maxAttempts = 120; // 최대 10분 (120회 × 5초 = 600초)
                                    let attempts = 0;
                                    let consecutive404Count = 0; // 연속 404 카운터

                                    const pollStatus = async () => {
                                      if (cancelPolling) {
                                        console.log("⛔ STT 변환 취소됨");
                                        setIsProcessingAudio(false);
                                        setSttPollingAttempts(0);
                                        return;
                                      }

                                      try {
                                        attempts++;
                                        setSttPollingAttempts(attempts);

                                        setProcessState((prev) => ({
                                          ...prev,
                                          polling: {
                                            ...prev.polling,
                                            status: "processing",
                                            attempts,
                                            maxAttempts: 120,
                                          },
                                        }));

                                        console.log("");
                                        console.log(
                                          `🔍 [시도 ${attempts}/${maxAttempts}] STT 상태 확인`
                                        );
                                        console.log("🔍 sessionId:", sessionId);
                                        console.log(
                                          "🔍 요청 시각:",
                                          new Date().toLocaleTimeString()
                                        );

                                        const statusResponse =
                                          await getSTTStatus(sessionId);

                                        console.log("");
                                        console.log("📦 STT 상태 응답:");

                                        console.log(
                                          "  - body 존재:",
                                          !!statusResponse.body
                                        );
                                        console.log(
                                          "  - segments 개수:",
                                          statusResponse.body?.segments
                                            ?.length || 0
                                        );
                                        console.log(
                                          "  - fullText 길이:",
                                          statusResponse.body?.fullText
                                            ?.length || 0
                                        );

                                        // 성공 시 404 카운터 리셋
                                        consecutive404Count = 0;

                                        const isProcessing =
                                          !statusResponse.body ||
                                          ((!statusResponse.body.fullText ||
                                            statusResponse.body.fullText
                                              .length === 0) &&
                                            (!statusResponse.body.segments ||
                                              statusResponse.body.segments
                                                .length === 0));

                                        if (isProcessing) {
                                          console.log(
                                            `⏳ STT 처리 중... 5초 후 재시도 (${attempts}/${maxAttempts})`
                                          );
                                          if (attempts < maxAttempts) {
                                            setTimeout(pollStatus, 5000);
                                          } else {
                                            console.error(
                                              "⏰ 타임아웃: 최대 시도 횟수 초과"
                                            );
                                            setIsProcessingAudio(false);
                                            setSttPollingAttempts(0);
                                            setProcessState((prev) => ({
                                              ...prev,
                                              currentStep: null,
                                              polling: {
                                                ...prev.polling,
                                                status: "error",
                                              },
                                              error:
                                                "STT 변환 시간이 초과되었습니다.",
                                            }));
                                            await alert(
                                              "STT 변환 시간이 초과되었습니다."
                                            );
                                          }
                                        } else {
                                          // STT 완료 - 템플릿 선택 페이지로 이동
                                          console.log("");
                                          console.log("✅".repeat(25));
                                          console.log(
                                            "✅ 3단계 완료: STT 변환 완료"
                                          );
                                          console.log("✅".repeat(25));
                                          console.log(
                                            "📦 segments:",
                                            statusResponse.body.segments
                                          );
                                          console.log(
                                            "📦 speakers:",
                                            statusResponse.speakers
                                          );
                                          console.log(
                                            "📦 fullText 길이:",
                                            statusResponse.body.fullText
                                              ?.length || 0
                                          );
                                          console.log(
                                            "📦 duration:",
                                            statusResponse.duration
                                          );

                                          setProcessState((prev) => ({
                                            ...prev,
                                            currentStep: null,
                                            polling: {
                                              ...prev.polling,
                                              status: "success",
                                              sttText:
                                                statusResponse.body?.fullText ||
                                                "",
                                            },
                                          }));

                                          setIsProcessingAudio(false);
                                          setSttPollingAttempts(0);

                                          const transcriptItems =
                                            statusResponse.body?.segments?.map(
                                              (segment, index) => {
                                                const matchedSpeaker =
                                                  statusResponse.speakers?.find(
                                                    (spk) =>
                                                      spk.start <=
                                                        segment.start &&
                                                      spk.end >= segment.end
                                                  );
                                                return {
                                                  speaker:
                                                    matchedSpeaker?.speaker ||
                                                    `Speaker ${index + 1}`,
                                                  speakerNumber: index + 1,
                                                  time: `${Math.floor(segment.start / 60)}:${(segment.start % 60).toString().padStart(2, "0")}`,
                                                  text: segment.text,
                                                };
                                              }
                                            ) || [];

                                          console.log("");
                                          console.log("SUCCESS".repeat(15));
                                          console.log(
                                            "STT SUCCESS - Navigate to template selection"
                                          );
                                          console.log("sessionId:", sessionId);
                                          console.log(
                                            "transcript count:",
                                            transcriptItems.length
                                          );
                                          console.log(
                                            "fullText length:",
                                            statusResponse.body?.fullText
                                              ?.length || 0
                                          );
                                          console.log("SUCCESS".repeat(15));

                                          navigate(
                                            "/meeting/template-selection",
                                            {
                                              state: {
                                                transcript: transcriptItems,
                                                transcriptText:
                                                  statusResponse.body
                                                    ?.fullText || "",
                                                sessionId: sessionId,
                                              },
                                            }
                                          );
                                        }
                                      } catch (pollError: any) {
                                        console.error("");
                                        console.error("❌ 폴링 중 에러 발생");
                                        console.error(
                                          "📛 에러 메시지:",
                                          pollError?.message
                                        );
                                        console.error(
                                          "📛 HTTP 상태:",
                                          pollError?.response?.status
                                        );
                                        console.error(
                                          "📛 응답 데이터:",
                                          pollError?.response?.data
                                        );
                                        console.error(
                                          "📛 현재 시도:",
                                          attempts,
                                          "/",
                                          maxAttempts
                                        );

                                        // HTTP 상태 코드로 404 체크
                                        const httpStatus =
                                          pollError?.response?.status;
                                        const is404 = httpStatus === 404;

                                        if (is404) {
                                          consecutive404Count++;
                                          console.log(
                                            `⚠️ 404 에러 - STT 엔드포인트가 아직 준비되지 않았거나 변환 중 (연속 ${consecutive404Count}회)`
                                          );

                                          // 30회 연속 404면 백엔드 미구현으로 판단 (약 2분 30초)
                                          if (consecutive404Count >= 30) {
                                            console.error("");
                                            console.error("⛔".repeat(25));
                                            console.error(
                                              "⛔ 30회 이상 404 에러 - 백엔드 STT GET 엔드포인트 미구현 가능성"
                                            );
                                            console.error(
                                              "⛔ sessionId:",
                                              sessionId
                                            );
                                            console.error(
                                              "⛔ 요청 URL: GET /stt/sessions/" +
                                                sessionId
                                            );
                                            console.error("⛔".repeat(25));

                                            setIsProcessingAudio(false);
                                            setSttPollingAttempts(0);
                                            setProcessState((prev) => ({
                                              ...prev,
                                              currentStep: null,
                                              polling: {
                                                ...prev.polling,
                                                status: "error",
                                              },
                                              error:
                                                "STT 변환 기능이 백엔드에서 아직 구현되지 않았습니다.",
                                            }));

                                            const continueWithoutSTT =
                                              await confirm(
                                                "STT 변환 기능이 백엔드에서 아직 구현되지 않았습니다.\n\n" +
                                                  "GET /stt/sessions/{sessionId} 엔드포인트가 404 에러를 반환합니다.\n\n" +
                                                  "STT 텍스트 없이 회의록 생성 페이지로 이동하시겠습니까?"
                                              );

                                            if (continueWithoutSTT) {
                                              console.log("");
                                              console.log("✅".repeat(30));
                                              console.log(
                                                "✅ 사용자가 STT 없이 계속 진행 선택"
                                              );
                                              console.log(
                                                "✅ 회의록 선택 페이지로 이동합니다"
                                              );
                                              console.log(
                                                "✅ sessionId:",
                                                sessionId
                                              );
                                              console.log("✅".repeat(30));

                                              navigate(
                                                "/meeting/template-selection",
                                                {
                                                  state: {
                                                    transcript: [],
                                                    transcriptText: "",
                                                    sessionId: sessionId,
                                                    sttError:
                                                      "STT 엔드포인트 미구현 (404)",
                                                  },
                                                }
                                              );
                                            }
                                          } else {
                                            // 15회 미만 연속 404 - 재시도
                                            console.log(
                                              "⚠️ 5초 후 재시도 (연속 " +
                                                consecutive404Count +
                                                "회, 시도 " +
                                                attempts +
                                                "/" +
                                                maxAttempts +
                                                ")"
                                            );
                                            if (attempts < maxAttempts) {
                                              setTimeout(pollStatus, 5000); // 404 발생 시 5초 대기
                                            } else {
                                              setIsProcessingAudio(false);
                                              setSttPollingAttempts(0);
                                              setProcessState((prev) => ({
                                                ...prev,
                                                currentStep: null,
                                                polling: {
                                                  ...prev.polling,
                                                  status: "error",
                                                },
                                                error:
                                                  "STT 변환 시간이 초과되었습니다.",
                                              }));
                                              await alert(
                                                "STT 변환 시간이 초과되었습니다."
                                              );
                                            }
                                          }
                                        } else {
                                          // 404가 아닌 다른 에러 → 즉시 중단
                                          console.error(
                                            "⛔ 404가 아닌 에러 → 중단"
                                          );
                                          setIsProcessingAudio(false);
                                          setSttPollingAttempts(0);
                                          setProcessState((prev) => ({
                                            ...prev,
                                            currentStep: null,
                                            polling: {
                                              ...prev.polling,
                                              status: "error",
                                            },
                                            error:
                                              "STT 상태 확인에 실패했습니다 (HTTP " +
                                              (httpStatus || "알 수 없음") +
                                              ")",
                                          }));
                                          await alert(
                                            "STT 상태 확인에 실패했습니다.\nHTTP 상태: " +
                                              (httpStatus || "알 수 없음") +
                                              "\n백엔드 개발자에게 문의하세요."
                                          );
                                        }
                                      }
                                    };

                                    console.log(
                                      "⏰ 10초 후 첫 번째 상태 확인 시작..."
                                    );
                                    setTimeout(pollStatus, 10000);
                                  };

                                  manualOnSuccess();
                                  return;
                                }

                                // 500 에러 처리 추가
                                if (status === 500) {
                                  console.error("");
                                  console.error("⛔".repeat(25));
                                  console.error("⛔ 500 INTERNAL SERVER ERROR");
                                  console.error(
                                    "⛔ 이것은 백엔드 서버 내부 오류입니다!"
                                  );
                                  console.error("⛔".repeat(25));
                                  console.error(
                                    "⛔ 백엔드 개발자에게 다음을 요청하세요:"
                                  );
                                  console.error(
                                    "⛔ 1. 서버 로그에서 정확한 에러 원인 확인"
                                  );
                                  console.error(
                                    "⛔ 2. /stt/sessions/{sessionId}/convert 엔드포인트 확인"
                                  );
                                  console.error("⛔ 3. STT 엔진 상태 확인");
                                  console.error(
                                    "⛔ 4. 세션 상태 및 파일 업로드 완료 여부 확인"
                                  );
                                  console.error("⛔".repeat(25));
                                  console.error("");
                                  console.error(
                                    "📋 백엔드 개발자에게 전달할 정보:"
                                  );
                                  console.error("  - sessionId:", sessionId);
                                  console.error(
                                    "  - 에러 발생 시각:",
                                    new Date().toISOString()
                                  );
                                  console.error(
                                    "  - 요청 URL:",
                                    error?.config?.url
                                  );
                                  console.error("  - 응답 상태:", status);
                                  console.error(
                                    "  - 응답 본문:",
                                    error?.response?.data
                                  );

                                  setIsProcessingAudio(false);
                                  setSttPollingAttempts(0);
                                  setProcessState((prev) => ({
                                    ...prev,
                                    currentStep: null,
                                    convert: {
                                      status: "error",
                                      message: "서버 내부 오류",
                                    },
                                    error: "백엔드 서버 내부 오류 (500)",
                                  }));

                                  alert(
                                    "⛔ 백엔드 서버 오류 (500 Internal Server Error)\n\n" +
                                      "STT 변환 중 백엔드 서버에서 오류가 발생했습니다.\n\n" +
                                      "백엔드 개발자에게 다음을 전달하세요:\n" +
                                      "• SessionId: " +
                                      sessionId +
                                      "\n" +
                                      "• 시각: " +
                                      new Date().toLocaleString() +
                                      "\n" +
                                      "• 엔드포인트: POST /stt/sessions/" +
                                      sessionId +
                                      "/convert\n\n" +
                                      "서버 로그를 확인하여 정확한 원인을 파악해주세요."
                                  );

                                  return;
                                }

                                // timeout이 아닌 실제 에러 → 중단
                                setIsProcessingAudio(false);
                                setSttPollingAttempts(0);
                                const errorMessage =
                                  error?.response?.data?.errorMessage ||
                                  error?.message ||
                                  "STT 변환에 실패했습니다.";
                                setProcessState((prev) => ({
                                  ...prev,
                                  currentStep: null,
                                  convert: { ...prev.convert, status: "error" },
                                  error: errorMessage,
                                }));
                                alert(
                                  "STT 변환에 실패했습니다.\n\n" +
                                    "HTTP 상태: " +
                                    (status || "알 수 없음") +
                                    "\n" +
                                    "에러 메시지: " +
                                    errorMessage +
                                    "\n\n" +
                                    "백엔드 개발자에게 문의하세요."
                                );
                              },
                            });
                          },
                          onError: (error: any) => {
                            console.error(
                              "❌ 1단계 실패: 파일 업로드 실패",
                              error
                            );
                            console.error(
                              "📛 에러 상태:",
                              error?.response?.status
                            );
                            console.error(
                              "📛 에러 데이터:",
                              error?.response?.data
                            );
                            setIsProcessingAudio(false);
                            setSttPollingAttempts(0);
                            const errorMessage =
                              error?.response?.data?.errorMessage ||
                              error?.message ||
                              "파일 업로드에 실패했습니다.";
                            setProcessState((prev) => ({
                              ...prev,
                              currentStep: null,
                              upload: { ...prev.upload, status: "error" },
                              error: errorMessage,
                            }));
                            alert(errorMessage);
                          },
                        }
                      );
                    }
                  };
                  fileInput.click();
                  setIsPlusFabOpen(false);
                }}
                className="flex items-center gap-[15px] hover:opacity-70 transition-opacity"
              >
                <Upload className="w-[22px] h-[22px] text-[#111]" />
                <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.43px]">
                  파일 업로드
                </p>
              </button>
            </div>
          </div>
        )}

        {/* Floating Action Menu - Menu FAB (캘린더, 크레딧) */}
        {isMenuFabOpen && (
          <div className="fixed bottom-[80px] right-[24px] bg-white rounded-[15px] p-5 shadow-[0px_4px_12px_0px_rgba(0,0,0,0.25)] z-40">
            <div className="flex flex-col gap-5">
              {/* 캘린더 */}
              <button
                type="button"
                onClick={() => {
                  navigate("/calendar");
                  setIsMenuFabOpen(false);
                }}
                className="flex items-center gap-[15px] hover:opacity-70 transition-opacity"
              >
                <Calendar className="w-6 h-6 text-[#111]" />
                <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.43px]">
                  캘린더
                </p>
              </button>

              {/* 데이터 보관 */}
              <button
                type="button"
                onClick={() => {
                  if (!isStorageActive) {
                    setShowStorageAlert(true);
                    setIsMenuFabOpen(false);
                  } else {
                    navigate("/storage");
                    setIsMenuFabOpen(false);
                  }
                }}
                className="flex items-center gap-[15px] hover:opacity-70 transition-opacity"
              >
                <svg
                  className="w-[22px] h-[22px]"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M21 16V8C20.9996 7.64927 20.9071 7.30481 20.7315 7.00116C20.556 6.69751 20.3037 6.44536 20 6.27L13 2.27C12.696 2.09446 12.3511 2.00205 12 2.00205C11.6489 2.00205 11.304 2.09446 11 2.27L4 6.27C3.69626 6.44536 3.44398 6.69751 3.26846 7.00116C3.09294 7.30481 3.00036 7.64927 3 8V16C3.00036 16.3507 3.09294 16.6952 3.26846 16.9988C3.44398 17.3025 3.69626 17.5546 4 17.73L11 21.73C11.304 21.9055 11.6489 21.9979 12 21.9979C12.3511 21.9979 12.696 21.9055 13 21.73L20 17.73C20.3037 17.5546 20.556 17.3025 20.7315 16.9988C20.9071 16.6952 20.9996 16.3507 21 16Z"
                    stroke="#111111"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                  <path
                    d="M3.27002 6.96001L12 12.01L20.73 6.96001"
                    stroke="#111111"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                  <path
                    d="M12 22.08V12"
                    stroke="#111111"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                </svg>
                <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.43px]">
                  데이터 보관
                </p>
              </button>

              {/* 크레딧 */}
              <button
                type="button"
                onClick={() => {
                  navigate("/credit");
                  setIsMenuFabOpen(false);
                }}
                className="flex items-center gap-[15px] hover:opacity-70 transition-opacity"
              >
                <CreditCard className="w-[22px] h-[22px] text-[#111]" />
                <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.43px]">
                  크레딧
                </p>
              </button>

              {/* 프롬포트 관리 */}
              <button
                type="button"
                onClick={() => {
                  navigate("/prompts");
                  setIsMenuFabOpen(false);
                }}
                className="flex items-center gap-[15px] hover:opacity-70 transition-opacity"
              >
                <FileText className="w-[22px] h-[22px] text-[#111]" />
                <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.43px]">
                  프롬포트 관리
                </p>
              </button>

              {/* 로그아웃 */}
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate("/login");
                  setIsMenuFabOpen(false);
                }}
                className="flex items-center gap-[15px] hover:opacity-70 transition-opacity"
              >
                <LogOut className="w-[22px] h-[22px] text-[#111]" />
                <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.43px]">
                  로그아웃
                </p>
              </button>
            </div>
          </div>
        )}

        {/* Floating Action Buttons */}
        <div className="fixed bottom-6 right-6 flex items-center gap-3 z-50">
          {/* Plus FAB (Blue) */}
          <button
            type="button"
            onClick={() => {
              setIsPlusFabOpen(!isPlusFabOpen);
              if (isMenuFabOpen) setIsMenuFabOpen(false);
            }}
            className="w-[50px] h-[50px] bg-[#0088FF] rounded-full flex items-center justify-center shadow-[0px_4px_12px_0px_rgba(0,0,0,0.25)] hover:bg-[#0077DD] transition-colors"
            aria-label={isPlusFabOpen ? "닫기" : "녹음/업로드 메뉴"}
          >
            {isPlusFabOpen ? (
              <X className="w-6 h-6 text-white" />
            ) : (
              <Plus className="w-6 h-6 text-white" />
            )}
          </button>

          {/* Menu FAB (Gray) */}
          <button
            type="button"
            onClick={() => {
              setIsMenuFabOpen(!isMenuFabOpen);
              if (isPlusFabOpen) setIsPlusFabOpen(false);
            }}
            className="w-[50px] h-[50px] bg-[#dee2e6] rounded-full flex items-center justify-center shadow-[0px_4px_12px_0px_rgba(0,0,0,0.25)] hover:bg-[#ced4da] transition-colors"
            aria-label={isMenuFabOpen ? "닫기" : "설정 메뉴"}
          >
            {isMenuFabOpen ? (
              <X className="w-6 h-6 text-white" />
            ) : (
              <Menu className="w-6 h-6 text-white" />
            )}
          </button>
        </div>
      </div>

      {/* 데이터 보관 활성화 알림 모달 */}
      {showStorageAlert && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] px-4">
          <div className="bg-white rounded-[14px] w-full max-w-[270px] overflow-hidden">
            {/* 제목 */}
            <div className="px-4 pt-5 pb-2 text-center">
              <p className="font-['SF_Pro:Semibold',sans-serif] font-semibold text-[17px] text-[#111] leading-[22px]">
                데이터 보관
              </p>
            </div>

            {/* 메시지 */}
            <div className="px-4 pb-5 text-center">
              <p className="font-['SF_Pro:Regular',sans-serif] text-[13px] text-[#111] leading-[16px]">
                데이터 보관 플랜 구매해주세요
              </p>
            </div>

            {/* 구분선 */}
            <div className="h-[0.5px] bg-[#c6c6c8]" />

            {/* 버튼들 */}
            <div className="flex">
              {/* 취소 버튼 */}
              <button
                type="button"
                onClick={() => setShowStorageAlert(false)}
                className="flex-1 h-[44px] font-['SF_Pro:Regular',sans-serif] text-[17px] text-[#0088FF] hover:bg-neutral-50 transition-colors border-r border-[#c6c6c8]"
              >
                취소
              </button>

              {/* 확인 버튼 */}
              <button
                type="button"
                onClick={() => {
                  setShowStorageAlert(false);
                  navigate("/credit/purchase");
                }}
                className="flex-1 h-[44px] font-['SF_Pro:Semibold',sans-serif] font-semibold text-[17px] text-[#0088FF] hover:bg-neutral-50 transition-colors"
              >
                충전하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STT 프로세스 모니터 */}
      <STTProcessMonitor
        processState={processState}
        isVisible={showProcessMonitor}
        onClose={() => setShowProcessMonitor(false)}
      />
    </div>
  );
}
