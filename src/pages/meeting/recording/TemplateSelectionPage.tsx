import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ChevronLeft, FileText, Loader2 } from "lucide-react";

import { useTemplates } from "../../../hooks/templates/useTemplates";
import {
  createMinutes,
  getMinutesList,
  CreateMinutesRequest,
} from "../../../api/modules/minutes";
import { alert } from "../../../utils/alertService";
import { useUploadAudioFile } from "../../../hooks/audio/useAudioUpload";
import { useSTTConvert } from "../../../hooks/stt/useSTTConvert";
import { getSTTStatus } from "../../../api/modules/stt";
import STTProcessMonitor, {
  type STTProcessState,
} from "../../../components/meeting/STTProcessMonitor";

interface TranscriptItem {
  id: string;
  speakerId: string;
  speakerName: string;
  text: string;
  startTime: number;
  endTime: number;
}

/**
 * 녹음 완료 후 회의록 양식을 선택하고 회의록을 생성하는 페이지
 */
export default function TemplateSelectionPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const { data: templates = [], isLoading } = useTemplates();
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null
  );
  const [isGenerating, setIsGenerating] = useState(false);

  // 프로세스 모니터 상태 관리
  const [processState, setProcessState] = useState<STTProcessState>({
    currentStep: null,
    upload: { status: "waiting" },
    convert: { status: "waiting" },
    polling: { status: "waiting" },
    minutes: { status: "waiting" },
  });
  const [showProcessMonitor, setShowProcessMonitor] = useState(false);
  const [uploadedSessionId, setUploadedSessionId] = useState<number | null>(
    null
  );
  const hasUploadStartedRef = useRef(false);
  const pollingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pollingAttemptsRef = useRef(0);
  const consecutive404CountRef = useRef(0);

  // 녹음 페이지에서 전달받은 데이터
  const { transcriptText, sessionId, audioBlob } = (location.state as {
    transcript: TranscriptItem[];
    transcriptText: string;
    sessionId?: string;
    sttError?: string;
    audioBlob?: Blob;
  }) || {
    transcript: [],
    transcriptText: "",
    sessionId: undefined,
    sttError: undefined,
    audioBlob: undefined,
  };

  const { mutateAsync: uploadAudioFile } = useUploadAudioFile();
  const { mutateAsync: sttConvert } = useSTTConvert();

  const pollStatus = async (sessionId: number): Promise<void> => {
    const maxAttempts = 120;

    const poll = async () => {
      try {
        pollingAttemptsRef.current++;

        setProcessState((prev) => ({
          ...prev,
          polling: {
            ...prev.polling,
            status: "processing",
            attempts: pollingAttemptsRef.current,
            maxAttempts: 120,
          },
        }));

        const statusResponse = await getSTTStatus(sessionId);

        consecutive404CountRef.current = 0;

        const isProcessing =
          !statusResponse.body ||
          ((!statusResponse.body.fullText ||
            statusResponse.body.fullText.length === 0) &&
            (!statusResponse.body.segments ||
              statusResponse.body.segments.length === 0));

        if (isProcessing) {
          console.log(
            `⏳ STT 처리 중... 5초 후 재시도 (${pollingAttemptsRef.current}/${maxAttempts})`
          );
          if (pollingAttemptsRef.current < maxAttempts) {
            pollingTimeoutRef.current = setTimeout(poll, 5000);
          } else {
            setProcessState((prev) => ({
              ...prev,
              currentStep: null,
              polling: {
                ...prev.polling,
                status: "error",
              },
              error: "STT 변환 시간이 초과되었습니다.",
            }));
            await alert("STT 변환 시간이 초과되었습니다.");
          }
          return;
        }

        setProcessState((prev) => ({
          ...prev,
          currentStep: null,
          polling: {
            ...prev.polling,
            status: "success",
            sttText: statusResponse.body?.fullText || "",
          },
        }));

        // 모달 자동 닫기
        setTimeout(() => {
          setShowProcessMonitor(false);
        }, 1000);
      } catch (error: any) {
        if (error?.response?.status === 404) {
          consecutive404CountRef.current++;

          if (consecutive404CountRef.current >= 5) {
            setProcessState((prev) => ({
              ...prev,
              currentStep: null,
              polling: {
                ...prev.polling,
                status: "error",
              },
              error: "세션을 찾을 수 없습니다.",
            }));
            return;
          }

          if (pollingAttemptsRef.current < maxAttempts) {
            pollingTimeoutRef.current = setTimeout(poll, 5000);
          }
          return;
        }

        setProcessState((prev) => ({
          ...prev,
          currentStep: null,
          polling: {
            ...prev.polling,
            status: "error",
          },
          error: error.message || "STT 변환 실패",
        }));
      }
    };

    poll();
  };

  const startAutoUpload = async (audioFile: File): Promise<void> => {
    try {
      const uploadResult = await uploadAudioFile({
        file: audioFile,
        sessionId: undefined,
      });

      const sessionId = uploadResult.body?.session?.id;

      if (!sessionId) {
        setProcessState((prev) => ({
          ...prev,
          currentStep: null,
          upload: { ...prev.upload, status: "error" },
          error: "세션 ID를 찾을 수 없습니다.",
        }));
        alert("세션 ID를 찾을 수 없습니다.");
        return;
      }

      setUploadedSessionId(sessionId);
      setUploadedSessionId(sessionId);

      setProcessState((prev) => ({
        ...prev,
        currentStep: "convert",
        upload: {
          ...prev.upload,
          status: "success",
          sessionId: sessionId,
          fileId: uploadResult.body?.file?.id,
        },
        convert: {
          status: "processing",
          message: "STT 변환 요청 중...",
        },
      }));

      await sttConvert(sessionId);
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

      pollingAttemptsRef.current = 0;
      consecutive404CountRef.current = 0;

      pollStatus(sessionId);
    } catch (error: any) {
      setProcessState((prev) => ({
        ...prev,
        currentStep: null,
        upload: { ...prev.upload, status: "error" },
        convert: { ...prev.convert, status: "error" },
        error: error.message || "업로드 또는 변환 실패",
      }));
    }
  };

  useEffect(() => {
    if (audioBlob && !hasUploadStartedRef.current) {
      hasUploadStartedRef.current = true;

      // Blob을 File 객체로 변환
      const audioFile = new File([audioBlob], `recording-${Date.now()}.webm`, {
        type: "audio/webm",
      });

      // 프로세스 모니터 표시 및 초기 상태 설정
      setShowProcessMonitor(true);
      setProcessState({
        currentStep: "upload",
        upload: {
          status: "processing",
          fileName: audioFile.name,
          fileSize: audioFile.size,
        },
        convert: { status: "waiting" },
        polling: { status: "waiting" },
        minutes: { status: "waiting" },
      });

      // 업로드 시작
      startAutoUpload(audioFile);
    }

    return () => {
      if (pollingTimeoutRef.current) {
        clearTimeout(pollingTimeoutRef.current);
      }
    };
  }, [audioBlob]);

  const handleGenerateMeeting = async () => {
    if (!selectedTemplateId) {
      await alert("템플릿을 선택해주세요.");
      return;
    }

    // 업로드에서 얻은 sessionId 우선 사용, 없으면 WebSocket sessionId 사용
    const finalSessionId = uploadedSessionId
      ? String(uploadedSessionId)
      : sessionId;

    // Validate sessionId - Required by backend
    if (!finalSessionId) {
      await alert(
        "세션 ID가 없습니다.\n\n" +
          "실시간 녹음 중 WebSocket 연결에서 세션 ID를 받지 못했고, 오디오 업로드도 완료되지 않았습니다.\n" +
          "녹음을 다시 시작해주세요.\n\n" +
          "문제가 계속되면 관리자에게 문의해주세요."
      );
      navigate("/recording", { replace: true });
      return;
    }

    const selectedTemplate = templates.find((t) => t.id === selectedTemplateId);
    if (!selectedTemplate) {
      await alert("선택한 템플릿을 찾을 수 없습니다.");
      return;
    }

    try {
      setIsGenerating(true);

      const meetingStartTime = new Date().toISOString();
      const templateIdNumber = parseInt(selectedTemplate.id, 10);

      if (isNaN(templateIdNumber)) {
        throw new Error("템플릿 ID가 올바르지 않습니다.");
      }

      const request: CreateMinutesRequest = {
        sessionId: finalSessionId,
        templateId: templateIdNumber,
        meetingStartTime: meetingStartTime,
        transcriptText: transcriptText || "",
      };

      const minutesResponse = await createMinutes(request);
      let minutesId = minutesResponse.body?.id;

      if (!minutesId) {
        const minutesList = await getMinutesList();
        const latestMinutes = minutesList.results.find(
          (m) => m.sessionId === finalSessionId
        );
        if (latestMinutes) {
          minutesId = latestMinutes.id;
        }
      }

      if (!minutesId) {
        throw new Error("회의록 생성에 실패했습니다.");
      }

      if (selectedTemplate.logoFileUrl || selectedTemplate.logoUrl) {
        const logoUrl =
          selectedTemplate.logoFileUrl || selectedTemplate.logoUrl;

        // 템플릿 로고 저장
        const templateStorageKey = `template-logo-${selectedTemplate.id}`;
        try {
          localStorage.setItem(templateStorageKey, logoUrl || "");
          console.log(`💾 템플릿 로고 로컬 저장 완료: ${templateStorageKey}`);
        } catch (error) {
          console.error("Template logo storage failed:", error);
        }

        // 회의록 로고 저장 (상세 페이지 복원용)
        if (minutesId) {
          const meetingLogoKey = `meeting-logo-${minutesId}`;
          try {
            localStorage.setItem(meetingLogoKey, logoUrl || "");
            console.log(`💾 회의록 로고 로컬 저장 완료: ${meetingLogoKey}`);
          } catch (error) {
            console.error("Meeting logo storage failed:", error);
          }
        }
      }

      navigate(`/meeting/detail/${minutesId}`, {
        replace: true,
      });
    } catch (error: any) {
      if (error?.response?.status === 201) {
        const locationHeader =
          error?.response?.headers?.["location"] ||
          error?.response?.headers?.["Location"];
        if (locationHeader) {
          const idMatch = locationHeader.match(/\/(\d+)$/);
          if (idMatch) {
            const extractedId = idMatch[1];
            navigate(`/meeting/detail/${extractedId}`, {
              replace: true,
            });
            return;
          }
        }
      }

      const errorMessage =
        error?.response?.data?.errorMessage ||
        error?.message ||
        "회의록 생성에 실패했습니다. 다시 시도해주세요.";
      await alert(errorMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading && !templates.length) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f1f3f5]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0088FF]"></div>
      </div>
    );
  }

  return (
    <div className="bg-[#f1f3f5] h-screen w-full relative overflow-hidden">
      <div className="bg-[#f1f3f5] w-full max-w-[768px] mx-auto relative h-full flex flex-col">
        {/* Header - Toolbar */}
        <div className="flex items-center justify-between px-4 pt-4 pb-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2"
            disabled={isGenerating}
          >
            <ChevronLeft className="w-6 h-6 text-[#111]" />
          </button>
          <h1 className="text-[#111] text-[17px] font-semibold absolute left-1/2 -translate-x-1/2">
            회의록 양식 선택
          </h1>
          <div className="w-6"></div>
        </div>

        {/* 프로세스 모니터 모달 */}
        <STTProcessMonitor
          processState={processState}
          isVisible={showProcessMonitor}
          onClose={() => {
            // 폴링 완료 후에만 닫기 허용
            if (
              processState.polling.status === "success" ||
              processState.currentStep === null
            ) {
              setShowProcessMonitor(false);
            }
          }}
        />

        {/* AI 생성 중 모달 */}
        {isGenerating && !showProcessMonitor && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <div
              className="bg-white rounded-2xl p-8 max-w-sm mx-4 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex justify-center">
                <Loader2 className="w-16 h-16 text-[#0088FF] animate-spin" />
              </div>
              <h3 className="text-[18px] font-semibold text-gray-900 mb-2">
                AI 회의록 생성 중
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                음성 녹음을 분석하여 회록을 자동으로 생성하고 있습니다.
              </p>
              <div className="flex items-center justify-center gap-1">
                <div
                  className="w-2 h-2 bg-[#0088FF] rounded-full animate-bounce"
                  style={{ animationDelay: "0ms" }}
                ></div>
                <div
                  className="w-2 h-2 bg-[#0088FF] rounded-full animate-bounce"
                  style={{ animationDelay: "150ms" }}
                ></div>
                <div
                  className="w-2 h-2 bg-[#0088FF] rounded-full animate-bounce"
                  style={{ animationDelay: "300ms" }}
                ></div>
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-hidden px-4 pb-4 flex flex-col">
          {templates.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <FileText className="w-16 h-16 text-gray-300 mb-4" />
              <p className="text-gray-500 mb-2">등록된 양식이 없습니다</p>
              <p className="text-sm text-gray-400 mb-6">
                회의록 양식을 먼저 만들어주세요
              </p>
              <button
                onClick={() => navigate("/templates")}
                className="px-6 py-3 bg-[#0088FF] text-white rounded-lg hover:bg-[#0077DD] transition-colors"
              >
                양식 만들러 가기
              </button>
            </div>
          ) : (
            <>
              {/* Info */}
              <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-gray-700">
                  회록 생성에 사용할 양식을 선택해주세요. AI가 자동으로 회의록을
                  생성합니다.
                </p>
              </div>

              {/* Template List */}
              <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3">
                {templates.map((template) => {
                  const isSelected = selectedTemplateId === template.id;

                  return (
                    <div
                      key={template.id}
                      onClick={() =>
                        !isGenerating && setSelectedTemplateId(template.id)
                      }
                      className={`p-5 rounded-lg transition-all cursor-pointer border-2 ${
                        isSelected
                          ? "border-[#0088FF] bg-blue-50 shadow-md"
                          : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
                      } ${isGenerating ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`p-2 rounded-lg flex-shrink-0 ${
                            isSelected ? "bg-[#0088FF]" : "bg-gray-100"
                          }`}
                        >
                          <FileText
                            className={`w-5 h-5 ${
                              isSelected ? "text-white" : "text-gray-600"
                            }`}
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h3
                              className={`font-semibold text-[15px] ${
                                isSelected ? "text-[#0088FF]" : "text-gray-900"
                              }`}
                            >
                              {template.name}
                            </h3>
                            {template.isDefault && (
                              <span className="px-2 py-0.5 bg-indigo-100 text-indigo-600 rounded text-xs whitespace-nowrap">
                                기본
                              </span>
                            )}
                            {isSelected && (
                              <span className="px-2 py-0.5 bg-[#0088FF] text-white rounded text-xs whitespace-nowrap">
                                선택됨
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-gray-500 mb-1">
                            {template.departmentName || "부서 미지정"}
                          </p>

                          <p className="text-xs text-gray-600 mb-2">
                            {template.description}
                          </p>

                          <div className="flex flex-wrap gap-1.5">
                            {/* 고정 섹션들 (use* 플래그 기반) */}
                            {template.useMeetingOverview && (
                              <span
                                className={`px-2 py-1 rounded text-xs whitespace-nowrap ${
                                  isSelected
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-gray-100 text-gray-600"
                                }`}
                              >
                                회의 개요
                              </span>
                            )}
                            {template.useParticipants && (
                              <span
                                className={`px-2 py-1 rounded text-xs whitespace-nowrap ${
                                  isSelected
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-gray-100 text-gray-600"
                                }`}
                              >
                                참석자
                              </span>
                            )}
                            {template.useSummary && (
                              <span
                                className={`px-2 py-1 rounded text-xs whitespace-nowrap ${
                                  isSelected
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-gray-100 text-gray-600"
                                }`}
                              >
                                주요 요약
                              </span>
                            )}
                            {template.useDecisions && (
                              <span
                                className={`px-2 py-1 rounded text-xs whitespace-nowrap ${
                                  isSelected
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-gray-100 text-gray-600"
                                }`}
                              >
                                결정 사항
                              </span>
                            )}
                            {template.useFutureSchedule && (
                              <span
                                className={`px-2 py-1 rounded text-xs whitespace-nowrap ${
                                  isSelected
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-gray-100 text-gray-600"
                                }`}
                              >
                                향후 일정
                              </span>
                            )}

                            {/* 커스텀 섹션들 (fieldsSchemaJson 기반) */}
                            {(template.fieldsSchemaJson || []).map(
                              (field, index) => (
                                <span
                                  key={`custom-${index}`}
                                  className={`px-2 py-1 rounded text-xs whitespace-nowrap ${
                                    isSelected
                                      ? "bg-blue-100 text-blue-700"
                                      : "bg-gray-100 text-gray-600"
                                  }`}
                                >
                                  {field.name}
                                </span>
                              )
                            )}
                          </div>
                        </div>

                        {/* Radio Button */}
                        <div className="flex-shrink-0 flex items-center">
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                              isSelected
                                ? "border-[#0088FF] bg-[#0088FF]"
                                : "border-gray-300 bg-white"
                            }`}
                          >
                            {isSelected && (
                              <div className="w-2.5 h-2.5 rounded-full bg-white" />
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bottom Action Buttons */}
              {!showProcessMonitor && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  {sessionId && (
                    <button
                      onClick={handleGenerateMeeting}
                      disabled={!selectedTemplateId || isGenerating}
                      className={`w-full py-4 rounded-lg font-semibold text-white flex items-center justify-center gap-2 transition-colors ${
                        selectedTemplateId && !isGenerating
                          ? "bg-[#0088FF] hover:bg-[#0077DD]"
                          : "bg-gray-300 cursor-not-allowed"
                      }`}
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          AI 회의록 생성 중...
                        </>
                      ) : (
                        <>AI 회의록 생성</>
                      )}
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
