import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ChevronLeft, FileText, Loader2, LogOut } from "lucide-react";
import { useTemplates } from "../../../hooks/templates/useTemplates";
import { useGenerateMeetingWithAI } from "../../../hooks/meetings/useMeetings";
import { useLogout } from "../../../hooks/auth/useLogout";
import { useCreateMultipleCalendarEvents } from "../../../hooks/calendar/useCalendar";
import { alert } from "../../../utils/alertService";
import svgPaths from "../../../imports/svg-7p9jyejf2l";
import svgPathsProfile from "../../../imports/svg-tmpp8oqopu";
import logoImg from "@/assets/219813deda7d218c030e490612865690a2081f47.png";

interface TranscriptItem {
  speaker: string;
  speakerNumber: number;
  time: string;
  text: string;
}

export default function TemplateSelectionPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { mutate: logout } = useLogout();
  const { data: templates = [], isLoading } = useTemplates();
  const { mutate: generateMeeting, isPending: isGenerating } =
    useGenerateMeetingWithAI();
  const { mutate: createMultipleCalendarEvents } =
    useCreateMultipleCalendarEvents();
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null
  );

  // 녹음 페이지에서 전달받은 데이터
  const { transcript, transcriptText } = (location.state as {
    transcript: TranscriptItem[];
    transcriptText: string;
  }) || { transcript: [], transcriptText: "" };

  const handleGenerateMeeting = () => {
    if (!selectedTemplateId) return;

    const selectedTemplate = templates.find((t) => t.id === selectedTemplateId);
    if (!selectedTemplate) return;

    // AI를 사용해서 회의록 생성
    generateMeeting(
      {
        transcript: transcript,
        template: {
          id: selectedTemplate.id,
          name: selectedTemplate.name,
          description: selectedTemplate.description,
          department: selectedTemplate.department,
          sections: selectedTemplate.sections,
          logoUrl: selectedTemplate.logoUrl,
          logoPosition:
            selectedTemplate.logoPositions?.[0] ||
            selectedTemplate.logoPosition, // ⭐ 수정
          logoPositions: selectedTemplate.logoPositions, // ⭐ 추가 - 다중 로고 위치 전달
          authorEmail: selectedTemplate.authorEmail,
        },
      },
      {
        onSuccess: async (generatedMeeting) => {
          // AI가 추출한 일정이 있으면 캘린더에 자동 등록
          if (
            generatedMeeting.extractedSchedules &&
            generatedMeeting.extractedSchedules.length > 0
          ) {
            try {
              createMultipleCalendarEvents(
                {
                  events: generatedMeeting.extractedSchedules.map(
                    (schedule) => ({
                      title: schedule.title,
                      date: schedule.date,
                      time: schedule.time || null,
                      content: schedule.description || "",
                      source: "meeting" as const,
                      meetingId: generatedMeeting.id,
                    })
                  ),
                  meetingId: generatedMeeting.id,
                },
                {
                  onSuccess: async (createdEvents) => {
                    console.log(
                      `${createdEvents.length}개의 일정이 캘린더에 자동으로 추가되었습니다.`,
                      createdEvents
                    );
                    await alert(
                      `회의록이 성공적으로 생성되었습니다.\\n\\n${createdEvents.length}개의 일정이 캘린더에 자동으로 추가되었습니다.`
                    );
                  },
                  onError: (error) => {
                    console.error("캘린더 일정 추가 실패:", error);
                    // 캘린더 추가 실패해도 회의록은 생성되었으므로 계속 진행
                    alert("회의록이 성공적으로 생성되었습니다.");
                  },
                }
              );
            } catch (error) {
              console.error("캘린더 일정 추가 에러:", error);
              await alert("회의록이 성공적으로 생성되었습니다.");
            }
          } else {
            await alert("회의록이 성공적으로 생성되었습니다.");
          }

          // 생성된 회의록 ���세 페이지로 이동
          navigate(`/meeting/${generatedMeeting.id}`, {
            replace: true,
          });
        },
        onError: async (error) => {
          console.error("회의록 생성 실패:", error);
          await alert("회의록 생성에 실패했습니다. 다시 시도해주세요.");
        },
      }
    );
  };

  if (isLoading) {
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

        {/* AI 생��� 중 오버레이 */}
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
                  회의록 생성에 사용할 양식을 선택해주세요. AI가 자동으로
                  회의록을 생성합니다.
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
                            {template.department}
                          </p>

                          <p className="text-xs text-gray-600 mb-2">
                            {template.description}
                          </p>

                          <div className="flex flex-wrap gap-1.5">
                            {template.sections
                              .slice(0, 4)
                              .map((section, index) => (
                                <span
                                  key={index}
                                  className={`px-2 py-1 rounded text-xs whitespace-nowrap ${
                                    isSelected
                                      ? "bg-blue-100 text-blue-700"
                                      : "bg-gray-100 text-gray-600"
                                  }`}
                                >
                                  {section}
                                </span>
                              ))}
                            {template.sections.length > 4 && (
                              <span
                                className={`px-2 py-1 rounded text-xs whitespace-nowrap ${
                                  isSelected
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-gray-100 text-gray-600"
                                }`}
                              >
                                +{template.sections.length - 4}
                              </span>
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
                      AI 회의록 생성 중...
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
