import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getMinutesDetail } from "../../../api/modules/minutes";
import MeetingDocument from "../../../components/MeetingDocument";

import { useRef, useState } from "react";

import { ZoomIn, ZoomOut } from "lucide-react";

export default function MeetingDetailPage() {
  const navigate = useNavigate();
  const { meetingId } = useParams<{ meetingId: string }>();
  const documentRef = useRef<HTMLDivElement>(null);
  const [zoomLevel, setZoomLevel] = useState(1);

  // 회의록 상세 조회
  const { data: minutesResponse, isLoading } = useQuery({
    queryKey: ["minutes", meetingId],
    queryFn: () => getMinutesDetail(Number(meetingId)),
    enabled: !!meetingId,
  });

  // API 응답에서 body 추출
  const minutesData = minutesResponse?.body;

  // Parse fullContent into transcript segments
  const parseFullContentToTranscript = (fullContent: string) => {
    if (!fullContent) return [];

    // Split by lines and create simple transcript items
    const lines = fullContent.split("\n").filter((line) => line.trim());

    return lines.map((text, index) => ({
      id: String(index),
      speaker: `화자 ${(index % 3) + 1}`, // Fallback speaker names
      timestamp: "", // No timestamp available
      text: text.trim(),
    }));
  };

  // Minutes 데이터를 Meeting 형식으로 변환
  const meeting = minutesData
    ? {
        id: String(minutesData.id),
        title: minutesData.title,
        date: minutesData.meetingAt,
        duration: 0,
        status: "completed" as const,
        participants: minutesData.participants || [],
        agenda: minutesData.meetingOverview || "",
        transcript: parseFullContentToTranscript(minutesData.fullContent || ""),
        summary: minutesData.summary || "",
        decisions: minutesData.decisions || [],
        customFields: minutesData.customFields || {},
        schedules:
          minutesData.schedules?.map((s) => ({
            id: String(s.id),
            title: s.name,
            date: s.dueAt,
            assignee: s.assignee,
          })) || [],
        templateData: {
          templateName: minutesData.templateName || "기본 템플릿",
          agenda: minutesData.meetingOverview || "",
          department: minutesData.departmentName || "",
          authorEmail: minutesData.author || "",
          participants: minutesData.participants || [],
          additionalEmail: "",
          logoPosition: minutesData.logPosition || "TOP_LEFT",
          logoPositions: [minutesData.logPosition || "TOP_LEFT"],
          logoPreview:
            minutesData.logoFileUrl || (minutesData as any).logoUrl || "",
          includeItems: {
            author: true,
            participants: true,
            title: true,
            summary: true,
            fullContent: true,
            schedule: true,
            meetingDate: true,
          },
          sections: [
            ...(minutesData.participants && minutesData.participants.length > 0
              ? ["참석자"]
              : []),
            ...(minutesData.meetingOverview ? ["회의 개요"] : []),
            "주요 요약",
            "결정 사항",
            "향후 일정",
            ...Object.keys(minutesData.customFields || {}),
          ],
        },
      }
    : null;

  const handleBack = () => {
    navigate("/dashboard");
  };

  // Blob 다운로드 헬퍼 함수

  if (isLoading && !minutesResponse) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f1f3f5] w-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0088FF]"></div>
      </div>
    );
  }

  if (!meeting) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#f1f3f5] w-full">
        <p className="font-['SF_Pro:Semibold',sans-serif] text-[16px] text-[#111] mb-4">
          회의를 찾을 수 없습니다.
        </p>
        <button
          type="button"
          onClick={handleBack}
          className="bg-[#0088FF] rounded-[20px] px-6 py-3 hover:bg-[#0077DD] transition-colors"
        >
          <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[14px] text-white leading-[1.2]">
            돌아가기
          </p>
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#f1f3f5] min-h-screen w-full relative overflow-x-hidden">
      <div className="bg-[#f1f3f5] w-full mx-auto relative min-h-screen">
        {/* Header - Toolbar */}
        <div className="absolute content-stretch flex gap-[16px] h-[48px] items-start left-0 pb-[10px] pt-0 px-[16px] top-[62px] w-full z-20 max-w-[1200px] mx-auto right-0">
          {/* Back Button */}
          <div className="content-stretch flex gap-[10px] items-center relative shrink-0">
            <div className="bg-white content-stretch flex gap-[12px] h-[44px] items-center justify-center min-w-[44px] mix-blend-multiply px-[2px] py-0 relative rounded-[296px] shrink-0">
              <button
                type="button"
                onClick={handleBack}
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
              회의록
            </p>
          </div>
        </div>

        {/* Preview Content - A4 사이즈로 중앙 정렬 */}
        <div className="pt-[120px] px-4 pb-8 flex justify-center">
          <div
            className="bg-white shadow-xl overflow-hidden"
            style={{
              width: "210mm",
              maxWidth: "100%",
              borderRadius: "2px",
            }}
          >
            <div
              ref={documentRef}
              className="w-full overflow-auto"
              style={{
                maxHeight: "calc(100vh - 200px)",
                transform: `scale(${zoomLevel})`,
                transformOrigin: "top center",
              }}
            >
              <MeetingDocument meeting={meeting} />
            </div>
          </div>
        </div>

        {/* Zoom Controls */}
        <div className="flex justify-center items-center gap-4 pb-8">
          <button
            type="button"
            onClick={() => setZoomLevel((prev) => Math.max(prev - 0.1, 0.5))}
            disabled={zoomLevel <= 0.5}
            className="flex items-center justify-center w-12 h-12 bg-white text-[#0088FF] rounded-full shadow-md hover:bg-[#f1f3f5] transition-colors disabled:bg-[#e9ecef] disabled:text-[#adb5bd] disabled:cursor-not-allowed"
            aria-label="축소"
          >
            <ZoomOut className="w-5 h-5" />
          </button>

          <div className="bg-white rounded-full px-4 py-2 shadow-sm">
            <span className="font-['SF_Pro:Medium',sans-serif] text-[14px] text-[#111]">
              {Math.round(zoomLevel * 100)}%
            </span>
          </div>

          <button
            type="button"
            onClick={() => setZoomLevel((prev) => Math.min(prev + 0.1, 2))}
            disabled={zoomLevel >= 2}
            className="flex items-center justify-center w-12 h-12 bg-white text-[#0088FF] rounded-full shadow-md hover:bg-[#f1f3f5] transition-colors disabled:bg-[#e9ecef] disabled:text-[#adb5bd] disabled:cursor-not-allowed"
            aria-label="확대"
          >
            <ZoomIn className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
