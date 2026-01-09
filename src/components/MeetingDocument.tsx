import { Meeting } from "../api/modules/meetings";
import svgPaths from "../imports/svg-ftoh6kz18l";
import { getFullImageUrl } from "../utils/imageUrl";

interface MeetingDocumentProps {
  meeting: Meeting;
}

export default function MeetingDocument({ meeting }: MeetingDocumentProps) {
  const template = meeting.templateData;
  const templateSections = template?.sections || [];

  // 디버깅: 템플릿 데이터 확인
  console.log("MeetingDocument - meeting:", meeting);
  console.log("MeetingDocument - template:", template);
  console.log("MeetingDocument - authorEmail:", template?.authorEmail);

  // 로고 URL 변환 (백엔드 도메인 추가)
  const logoUrl = getFullImageUrl(template?.logoPreview);

  console.log("🖼️ MeetingDocument - 로고 정보:", {
    hasLogoPreview: !!template?.logoPreview,
    logoPreview: template?.logoPreview,
    logoUrl,
    logoPosition: template?.logoPosition,
    logoPositions: template?.logoPositions,
  });

  // 섹션이 템플릿에 포함되어 있는지 확인하는 헬퍼 함수
  const hasSection = (sectionName: string): boolean => {
    if (templateSections.length === 0) return true; // 섹션 정보가 없으면 모두 표시
    return templateSections.includes(sectionName);
  };

  // 로고 위치 매핑 (한글 -> 영어, API 형식 -> 영어)
  const mapLogoPosition = (position?: string): string => {
    const mapping: Record<string, string> = {
      // 한글
      "상단 좌": "top-left",
      "상단 중": "top-center",
      "상단 우": "top-right",
      "하단 좌": "bottom-left",
      "하단 중": "bottom-center",
      "하단 우": "bottom-right",
      // API 형식 (대문자 + 언더스코어)
      TOP_LEFT: "top-left",
      TOP_CENTER: "top-center",
      TOP_RIGHT: "top-right",
      BOTTOM_LEFT: "bottom-left",
      BOTTOM_CENTER: "bottom-center",
      BOTTOM_RIGHT: "bottom-right",
    };

    if (!position) return "top-left";

    // 이미 영어로 된 경우 (소문자 + 하이픈) 그대로 반환
    if (position.includes("-")) return position;

    return mapping[position] || "top-left";
  };

  // 여러 로고 위치들 가져오기
  const getLogoPositions = (): string[] => {
    if (!template?.logoPreview) return [];

    // logoPositions 배열이 있으면 사용
    if (template.logoPositions && template.logoPositions.length > 0) {
      return template.logoPositions;
    }

    // 없으면 기존 logoPosition 사용 (하위 호환성)
    if (template.logoPosition) {
      return [mapLogoPosition(template.logoPosition)];
    }

    return [];
  };

  // 로고 위치 스타일 계산
  const getLogoPositionStyle = (position: string): React.CSSProperties => {
    const positions: Record<string, React.CSSProperties> = {
      "top-left": { top: "20px", left: "20px" },
      "top-center": { top: "20px", left: "50%", transform: "translateX(-50%)" },
      "top-right": { top: "20px", right: "20px" },
      "bottom-left": { bottom: "20px", left: "20px" },
      "bottom-center": {
        bottom: "20px",
        left: "50%",
        transform: "translateX(-50%)",
      },
      "bottom-right": { bottom: "20px", right: "20px" },
    };

    return positions[position] || positions["top-left"];
  };

  // 로고 위치에 따른 제목 margin 계산
  const getTitleMarginTop = () => {
    if (!template?.logoPreview) return "0px";

    const logoPositions = getLogoPositions();

    // top-center가 포함되어 있으면 margin 추가
    if (logoPositions.includes("top-center")) {
      return "70px"; // 로고 높이(40px) + 여백(30px)
    }

    return "0px";
  };

  // 날짜 포맷팅
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
  };

  // 기본 섹션들 (특별한 렌더링 로직이 있는 섹션)
  const standardSections = [
    "참석자",
    "회의 개요",
    "주요 요약",
    "���정 사항",
    "향후 일정",
  ];

  // 섹션 렌더링 함수
  const renderSection = (sectionName: string, index: number) => {
    // 참석자 섹션
    if (
      sectionName === "참석자" &&
      meeting.participants &&
      meeting.participants.length > 0
    ) {
      return (
        <div key={index} className="mb-[27px]">
          <p
            className="font-['SF_Pro:Medium',sans-serif] font-[510] leading-[1.2] text-[#111] text-[11px] mb-[6px]"
            style={{ fontVariationSettings: "'wdth' 100" }}
          >
            참석자
          </p>
          <div className="flex flex-wrap gap-[6px]">
            {meeting.participants.map((participant, idx) => (
              <p
                key={idx}
                className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[1.2] text-[#111] text-[8px]"
                style={{ fontVariationSettings: "'wdth' 100" }}
              >
                {participant}
                {idx < meeting.participants.length - 1 ? "," : ""}
              </p>
            ))}
          </div>
        </div>
      );
    }

    // 회의 개요 섹션
    if (sectionName === "회의 개요") {
      return (
        <div key={index} className="mb-[27px]">
          <p
            className="font-['SF_Pro:Medium',sans-serif] font-[510] leading-[1.2] text-[#111] text-[11px] mb-[6px]"
            style={{ fontVariationSettings: "'wdth' 100" }}
          >
            회의 개요
          </p>
          <div className="w-full h-[1px] bg-[#868E96] mb-[8px]"></div>
          <p
            className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[1.2] text-[#111] text-[8px]"
            style={{ fontVariationSettings: "'wdth' 100" }}
          >
            {meeting.summary || template?.summary || "회의 개요가 표시됩니다."}
          </p>
        </div>
      );
    }

    // 주요 요약 섹션
    if (sectionName === "주요 요약") {
      return (
        <div key={index} className="mb-[27px]">
          <p
            className="font-['SF_Pro:Medium',sans-serif] font-[510] leading-[1.2] text-[#111] text-[11px] mb-[6px]"
            style={{ fontVariationSettings: "'wdth' 100" }}
          >
            주요 요약
          </p>
          <div className="w-full h-[1px] bg-[#868E96] mb-[8px]"></div>
          <p
            className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[1.2] text-[#111] text-[8px]"
            style={{ fontVariationSettings: "'wdth' 100" }}
          >
            {meeting.summary ||
              template?.summary ||
              "주요 요약 내용이 표시됩니다."}
          </p>
        </div>
      );
    }

    // 결정 사항 ���션
    if (sectionName === "결정 사항") {
      return (
        <div key={index} className="mb-[27px]">
          <p
            className="font-['SF_Pro:Medium',sans-serif] font-[510] leading-[1.2] text-[#111] text-[11px] mb-[6px]"
            style={{ fontVariationSettings: "'wdth' 100" }}
          >
            결정 사항
          </p>
          <div className="w-full h-[1px] bg-[#868E96] mb-[8px]"></div>
          <p
            className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[1.2] text-[#111] text-[8px] break-words"
            style={{ fontVariationSettings: "'wdth' 100" }}
          >
            {meeting.summary || "회의에서 결정된 사항이 표시됩니다."}
          </p>
        </div>
      );
    }

    // 향후 일정 섹션
    if (sectionName === "향후 일정") {
      const schedules = meeting.schedules || [];

      return (
        <div key={index} className="mb-[27px]">
          <p
            className="font-['SF_Pro:Medium',sans-serif] font-[510] leading-[1.2] text-[#111] text-[11px] mb-[6px]"
            style={{ fontVariationSettings: "'wdth' 100" }}
          >
            향후 일정
          </p>
          <div className="w-full h-[1px] bg-[#868E96] mb-[20px]"></div>

          {schedules.length > 0 ? (
            <div className="flex flex-col gap-[4px]">
              {schedules.map((schedule) => (
                <div
                  key={schedule.id}
                  className="bg-[#f0fdf4] h-[45px] rounded-[3px] px-[15px] flex items-center"
                >
                  <div className="flex gap-[2px] items-center">
                    {/* Calendar Icon */}
                    <div className="shrink-0 size-[20px]">
                      <svg
                        className="block size-full"
                        fill="none"
                        preserveAspectRatio="none"
                        viewBox="0 0 20 20"
                      >
                        <path
                          d={svgPaths.p1da67b80}
                          stroke="#27C840"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                        />
                        <path
                          d="M13.3333 1.66667V5"
                          stroke="#27C840"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                        />
                        <path
                          d="M6.66667 1.66667V5"
                          stroke="#27C840"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                        />
                        <path
                          d="M2.5 8.33333H17.5"
                          stroke="#27C840"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                        />
                      </svg>
                    </div>
                    {/* Schedule Text */}
                    <div className="flex flex-col">
                      <p
                        className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[1.2] text-[#111] text-[9px]"
                        style={{ fontVariationSettings: "'wdth' 100" }}
                      >
                        {schedule.title}
                      </p>
                      <p
                        className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[1.2] text-[#343a40] text-[7px]"
                        style={{ fontVariationSettings: "'wdth' 100" }}
                      >
                        {schedule.date}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p
              className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[1.2] text-[#868E96] text-[8px]"
              style={{ fontVariationSettings: "'wdth' 100" }}
            >
              등록된 일정이 없습니다.
            </p>
          )}
        </div>
      );
    }

    // 커스텀 섹션 (기본 섹션이 아닌 경우)
    if (!standardSections.includes(sectionName)) {
      return (
        <div key={index} className="mb-[27px]">
          <p
            className="font-['SF_Pro:Medium',sans-serif] font-[510] leading-[1.2] text-[#111] text-[11px] mb-[6px]"
            style={{ fontVariationSettings: "'wdth' 100" }}
          >
            {sectionName}
          </p>
          <div className="w-full h-[1px] bg-[#868E96] mb-[8px]"></div>
          <p
            className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[1.2] text-[#111] text-[8px]"
            style={{ fontVariationSettings: "'wdth' 100" }}
          >
            {sectionName} 내용이 표시됩니다.
          </p>
        </div>
      );
    }

    return null;
  };

  return (
    <div
      className="bg-white relative w-[370px] min-h-fit px-[20px] py-[30px]"
      data-name="A4 - 1"
    >
      {/* 로고들 - 선택된 모든 위치에 표시 */}
      {template?.logoPreview &&
        getLogoPositions().map((position, index) => (
          <div
            key={index}
            className="absolute w-[60px] h-[40px] z-10"
            style={getLogoPositionStyle(position)}
          >
            <img
              src={logoUrl}
              alt={`Company Logo ${index + 1}`}
              className="w-full h-full object-contain"
            />
          </div>
        ))}

      {/* 제목 */}
      <p
        className="font-['SF_Pro:Medium',sans-serif] font-[510] leading-[20px] text-[#111] text-[15px] text-center mb-[12px]"
        style={{
          fontVariationSettings: "'wdth' 100",
          marginTop: getTitleMarginTop(),
        }}
      >
        회의록
      </p>

      {/* 회의 제목 */}
      <p
        className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[20px] text-[#111] text-[11px] text-center mb-[19px]"
        style={{ fontVariationSettings: "'wdth' 100" }}
      >
        {template?.templateName || meeting.title}
      </p>

      {/* 구분선 1 */}
      <div className="w-full h-[1px] bg-[#868E96] mb-[11px]"></div>

      {/* 작성일 및 작성자 */}
      <div className="flex justify-between items-start mb-[52px]">
        {/* 회의 진행일 */}
        <div>
          <p
            className="font-['SF_Pro:Medium',sans-serif] font-[510] leading-[1.2] text-[#111] text-[8px]"
            style={{ fontVariationSettings: "'wdth' 100" }}
          >
            {formatDate(meeting.date)}
          </p>
        </div>

        {/* 작성자 */}
        {template?.authorEmail && template.authorEmail.trim() !== "" && (
          <div className="flex flex-col items-end gap-[3px]">
            <p
              className="font-['SF_Pro:Medium',sans-serif] font-[510] leading-[1.2] text-[#111] text-[11px]"
              style={{ fontVariationSettings: "'wdth' 100" }}
            >
              작성자
            </p>
            <p
              className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[1.2] text-[#111] text-[8px]"
              style={{ fontVariationSettings: "'wdth' 100" }}
            >
              {template.authorEmail}
            </p>
          </div>
        )}
      </div>

      {/* 동적 섹션 렌더링 - 템플릿에 정의된 순서대로 */}
      {templateSections.length > 0 ? (
        templateSections.map((sectionName, index) =>
          renderSection(sectionName, index)
        )
      ) : (
        // 템플릿 섹션 정보가 없으면 기본 섹션들만 표시
        <>
          {renderSection("참석자", 0)}
          {renderSection("회의 개요", 1)}
          {renderSection("주요 요약", 2)}
          {renderSection("결정 사항", 3)}
          {renderSection("향후 일정", 4)}
        </>
      )}
    </div>
  );
}
