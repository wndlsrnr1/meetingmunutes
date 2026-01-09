import { useNavigate, useLocation } from "react-router-dom";
import svgPaths from "../../../imports/svg-uubzi7dm85";
import MeetingDocument from "../../../components/MeetingDocument";
import { Meeting } from "../../../api/modules/meetings";

export default function PreviewPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { formData, logoPreview } = location.state || {};

  const handleBack = () => {
    navigate("/meeting/new/template", {
      state: {
        formData,
        logoPreview,
        transcript: location.state?.transcript, // transcript도 함께 전달
      },
    });
  };

  // Parse meetingContent to transcript array
  const parseTranscriptFromContent = (content: string) => {
    if (!content) return [];

    const lines = content.split("\n");
    const transcript: any[] = [];
    let currentItem: any = null;

    lines.forEach((line) => {
      const trimmedLine = line.trim();
      if (!trimmedLine) return;

      // Check if line starts with "참가자 X:" pattern
      const speakerMatch = trimmedLine.match(/^(참가자\s*\d+):\s*(.*)$/);

      if (speakerMatch) {
        // Save previous item if exists
        if (currentItem) {
          transcript.push(currentItem);
        }

        // Create new item
        currentItem = {
          id: `${transcript.length + 1}`,
          speaker: speakerMatch[1],
          text: speakerMatch[2].trim(),
          timestamp: "00:00:00", // Will be set from actual data if available
        };
      } else if (currentItem) {
        // Append to current item's text
        currentItem.text += "\n" + trimmedLine;
      }
    });

    // Add last item
    if (currentItem) {
      transcript.push(currentItem);
    }

    return transcript;
  };

  // Use transcript from location.state if available
  const getTranscriptData = () => {
    // If we have transcript data from recording page, use it directly
    if (
      location.state?.transcript &&
      Array.isArray(location.state.transcript)
    ) {
      return location.state.transcript.map((item: any, index: number) => ({
        id: `${index + 1}`,
        speaker: item.speaker,
        text: item.text,
        timestamp: item.time || item.timestamp || "00:00:00",
      }));
    }

    // Otherwise parse from meetingContent
    if (formData?.meetingContent) {
      return parseTranscriptFromContent(formData.meetingContent);
    }

    // Fallback to default data
    return [
      {
        id: "1",
        speaker: "참가자 1",
        text: "네 준비되었습니다.",
        timestamp: "00:00:10",
      },
      {
        id: "2",
        speaker: "참가자 2",
        text: "먼저 프��� 진행상황에 대해 논의하겠습니다. 현재 개발 진행률 어떻게 되나요?",
        timestamp: "00:00:15",
      },
      {
        id: "3",
        speaker: "참가자 3",
        text: "현재 70% 정도 완료되었습니다. 다음 주 월요일까지 베타 버전을 완성할 예정입니다.",
        timestamp: "00:00:25",
      },
      {
        id: "4",
        speaker: "참가자 1",
        text: "좋습니다. 그럼 다음 주 회의할 오후 2시에 베타 테스트 회의를 진행하도록 하겠습니다.",
        timestamp: "00:00:35",
      },
      {
        id: "5",
        speaker: "참가자 3",
        text: "UI 디자인도 이번 주 금요일까지 완료 예정입니다.",
        timestamp: "00:00:45",
      },
      {
        id: "6",
        speaker: "참가자 2",
        text: "감사합니다. 모두 수고하셨습니다.",
        timestamp: "00:00:55",
      },
    ];
  };

  // Create a mock meeting object for preview
  const mockMeeting: Meeting = {
    id: "preview",
    title: formData?.templateName || "프로젝트 진행 상황 점검",
    date: new Date().toISOString(),
    duration: 3600,
    status: "completed",
    participants: formData?.participants?.filter(
      (p: string) => p.trim() !== ""
    ) || ["참가자 1", "참가자 2", "참가자 3"],
    agenda: formData?.agenda || "프로젝트 진행상황 논의 및 향후 일정 계획",
    transcript: getTranscriptData(),
    summary:
      formData?.meetingContent || "AI로 요약된 내용이 작성될 예정입니다.",
    schedules: [
      {
        id: "1",
        title: "베타 버전 완성",
        date: "2025-12-15",
        assignee: "개발팀",
      },
      {
        id: "2",
        title: "베타 테스트 회의",
        date: "2025-12-16 14:00",
        assignee: "전체",
      },
      {
        id: "3",
        title: "UI디자인 완료",
        date: "2025-12-12",
        assignee: "디자인팀",
      },
    ],
    templateData: formData
      ? {
          templateName: formData.templateName,
          agenda: formData.agenda,
          department: formData.department,
          authorEmail: formData.authorEmail,
          participants: formData.participants,
          additionalEmail: formData.additionalEmail,
          logoPosition: formData.logoPositions?.[0] || "", // 첫 번째 위치를 기본값으로
          logoPositions: formData.logoPositions || [], // 여러 로고 위치
          logoPreview: logoPreview,
          includeItems: formData.includeItems,
        }
      : undefined,
  };

  return (
    <div className="bg-[#f1f3f5] min-h-screen w-full relative overflow-x-hidden">
      <div className="bg-[#f1f3f5] w-full max-w-[768px] mx-auto relative min-h-screen">
        {/* Header - Toolbar */}
        <div className="absolute content-stretch flex gap-[16px] h-[48px] items-start left-0 pb-[10px] pt-0 px-[16px] top-[62px] w-full z-20">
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
              미리보기
            </p>
          </div>
        </div>

        {/* Preview Content */}
        <div className="pt-[120px] px-4 pb-8">
          <div
            className="bg-white rounded-[8px] shadow-lg overflow-auto mx-auto custom-scrollbar"
            style={{ maxWidth: "370px", maxHeight: "calc(100vh - 140px)" }}
          >
            <div className="relative">
              <MeetingDocument meeting={mockMeeting} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
