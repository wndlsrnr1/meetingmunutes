import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ChevronLeft, FileText, Loader2 } from "lucide-react";


import { useTemplates } from "../../../hooks/templates/useTemplates";
import { createMinutes, getMinutesList } from "../../../api/modules/minutes";
import { alert } from "../../../utils/alertService";


interface TranscriptItem {
  id: string;
  speakerId: string;
  speakerName: string;
  text: string;
  startTime: number;
  endTime: number;
}

interface CreateMinutesRequest {
  sessionId: number;
  templateId: number;
  meetingStartTime: string; // Swagger 스키마명
}

export default function TemplateSelectionPage() {

  const navigate = useNavigate();
  const location = useLocation();

  const { data: templates = [], isLoading } = useTemplates();
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null
  );
  const [isGenerating, setIsGenerating] = useState(false);

  // 녹음 페이지에서 전달받은 데이터
  const { transcript, transcriptText, sessionId, sttError } =
    (location.state as {
      transcript: TranscriptItem[];
      transcriptText: string;
      sessionId?: number;
      sttError?: string;
    }) || {
      transcript: [],
      transcriptText: "",
      sessionId: undefined,
      sttError: undefined,
    };

  console.log("📋 TemplateSelectionPage - 전달받은 데이터:");
  console.log("  - transcript:", transcript);
  console.log("  - transcriptText:", transcriptText);
  console.log("  - sessionId:", sessionId);
  console.log("  - sttError:", sttError);

  const handleGenerateMeeting = async () => {
    if (!selectedTemplateId) {
      await alert("템플릿을 선택해주세요.");
      return;
    }

    // Real-time STT: sessionId might be null if WebSocket didn't return it
    // In that case, we can't create minutes via the current API
    if (!sessionId) {
      await alert(
        "세션 ID가 없습니다. WebSocket 연결에서 세션을 받지 못했습니다.\n\n" +
        "다시 녹음을 시작해주세요."
      );
      return;
    }

    const selectedTemplate = templates.find((t) => t.id === selectedTemplateId);
    if (!selectedTemplate) {
      await alert("선택한 템플릿을 찾을 수 없습니다.");
      return;
    }

    try {
      setIsGenerating(true);

      console.log("");
      console.log("📝".repeat(30));
      console.log("📝 회의록 생성 시작");
      console.log("📝".repeat(30));
      console.log("  - sessionId:", sessionId);
      console.log("  - templateId (string):", selectedTemplate.id);
      console.log("  - templateName:", selectedTemplate.name);

      // ��재 시간을 ISO 8601 형식으로 생성
      const meetingStartTime = new Date().toISOString();
      console.log("  - meetingStartTime:", meetingStartTime);

      // templateId를 숫자로 변환 (백엔드가 숫자 ID를 기대함)
      const templateIdNumber = parseInt(selectedTemplate.id, 10);

      // 변환 실패 체크
      if (isNaN(templateIdNumber)) {
        console.error("❌ templateId 변환 실패:", {
          originalId: selectedTemplate.id,
          convertedId: templateIdNumber,
        });
        throw new Error(
          `템플릿 ID가 올바르지 않습니다: ${selectedTemplate.id}`
        );
      }

      console.log("  - templateId (number):", templateIdNumber);

      // POST /api/v1/minutes 호출 (Swagger 스펙에 맞게)
      const request: CreateMinutesRequest = {
        sessionId: sessionId,
        templateId: templateIdNumber,
        meetingStartTime: meetingStartTime,
      };

      const minutesResponse = await createMinutes(request);

      console.log("");
      console.log("✅".repeat(30));
      console.log("✅ 회의록 생성 성공");
      console.log("✅".repeat(30));
      console.log("  - 전체 응답:", minutesResponse);
      console.log("  - body 존재:", !!minutesResponse.body);
      console.log("  - minutesId:", minutesResponse.body?.id);
      console.log("  - title:", minutesResponse.body?.title);
      console.log("  - summary:", minutesResponse.body?.summary);
      console.log(
        "  - fullContent 길이:",
        minutesResponse.body?.fullContent?.length || 0
      );

      // 201 Created 응답에서 body가 null일 수 있음 - 세션 ID로 조회 필요
      let minutesId = minutesResponse.body?.id;
      
      if (!minutesId) {
        console.warn("⚠️ 회의록 ID가 응답에 없습니다. 세션 ID로 최신 회의록 조회 시도...");
        console.warn("  - 응답 구조:", minutesResponse);
        console.warn("  - sessionId:", sessionId);
        
        // 세션 ID로 최신 회의록 조회 시도 (폴백)
        try {
          const minutesList = await getMinutesList();
          const latestMinutes = minutesList.results.find(
            (m) => m.sessionId === sessionId
          );
          
          if (latestMinutes) {
            console.log("✅ 세션 ID로 최신 회의록 찾음:", latestMinutes.id);
            minutesId = latestMinutes.id;
          } else {
            throw new Error("최신 회의록을 찾을 수 없습니다.");
          }
        } catch (fallbackError) {
          console.error("❌ 폴백 조회 실패:", fallbackError);
          throw new Error("회의록이 생성되었지만 ID를 받지 못했습니다. 잠시 후 대시보드에서 확인해주세요.");
        }
      }

      // 💾 템플릿 로고를 localStorage에 백업 (404 대비)
      if (selectedTemplate.logoFileUrl || selectedTemplate.logoUrl) {
        const templateId = selectedTemplate.id;
        const logoUrl =
          selectedTemplate.logoFileUrl || selectedTemplate.logoUrl;

        // 템플릿 로고 저장
        const templateStorageKey = `template-logo-${templateId}`;
        try {
          // 이미 base64 데이터면 그대로 저장, 니 URL만 저장 (나중에 fetch 시도 가능)
          if (logoUrl?.startsWith("data:")) {
            localStorage.setItem(templateStorageKey, logoUrl);
            console.log(
              `💾 템플릿 로고 localStorage에 저장: ${templateStorageKey}`
            );
          } else {
            console.log(`ℹ️ 로고 URL만 저장: ${logoUrl}`);
          }
        } catch (error) {
          console.warn("⚠️ localStorage 저장 실패:", error);
        }
      }

      try {
        await alert("회의록이 성공적으로 생성되었습니다.");

        // 생성된 회의록 상세 페이지로 이동 (올바른 경로 사용)
        navigate(`/meeting/detail/${minutesId}`, {
          replace: true,
        });
      } catch (navError) {
        console.error("❌ 네비게이션 오류:", navError);
        // 네비게이션 실패해도 에러로 처리하지 않음 (이미 성공했으므로)
        navigate(`/meeting/detail/${minutesId}`, {
          replace: true,
        });
      }
    } catch (error: any) {
      console.error("");
      console.error("❌".repeat(30));
      console.error("❌ 회의록 생성 실패");
      console.error("❌".repeat(30));
      console.error("  - error 객체:", error);
      console.error("  - error 타입:", typeof error);
      console.error("  - error 메시지:", error?.message);
      console.error("  - error 응답:", error?.response);
      console.error("  - error 응답 데이터:", error?.response?.data);
      console.error("  - errorMessage:", error?.response?.data?.errorMessage);
      console.error("  - errorCode:", error?.response?.data?.errorCode);
      console.error("  - HTTP status:", error?.response?.status);
      console.error("  - HTTP statusText:", error?.response?.statusText);
      console.error("  - 요청 URL:", error?.config?.url);
      console.error("  - 요청 데이터:", error?.config?.data);

      // 201 응답이지만 body가 null인 경우 특별 처리
      if (error?.response?.status === 201) {
        console.warn("⚠️ 201 Created 응답이지만 에러로 처리됨");
        console.warn("  - 응답 데이터:", error?.response?.data);
        
        // Location 헤더에서 ID 추출 시도
        const locationHeader = error?.response?.headers?.["location"] || 
                              error?.response?.headers?.["Location"];
        if (locationHeader) {
          const idMatch = locationHeader.match(/\/(\d+)$/);
          if (idMatch) {
            const extractedId = idMatch[1];
            console.log("✅ Location 헤더에서 ID 추출 성공:", extractedId);
            await alert("회의록이 생성되었습니다. AI 요약 생성 중입니다...");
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

        {/* AI 생성 중 오버레이 */}
        {isGenerating && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
            <div className="bg-white rounded-2xl p-8 max-w-sm mx-4 text-center">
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
                            {template.departmentName ||
                             
                              "부서 미지정"}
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

              {/* Bottom Action Button */}
              <div className="mt-4 pt-4 border-t border-gray-200">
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
                      AI 회록 생성 중...
                    </>
                  ) : (
                    <>AI 회의록 생성</>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
