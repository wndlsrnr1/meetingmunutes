import { Meeting } from "../api/modules/meetings";
import svgPaths from "../imports/svg-ftoh6kz18l";
import { getFullImageUrl } from "../utils/imageUrl";

interface MeetingDocumentProps {
  meeting: Meeting;
}

export default function MeetingDocument({ meeting }: MeetingDocumentProps) {
  const template = meeting.templateData;
  const templateSections = template?.sections || [];

  // 로고 URL 변환 (백엔드 도메인 추가)
  let logoUrl = getFullImageUrl(template?.logoPreview);

  // 로컬 스토리지에서 복원 시도 (URL이 없거나 로드에 실패할 경우를 대비)
  if (!logoUrl && meeting?.id) {
    const meetingLogoKey = `meeting-logo-${meeting.id}`;
    const cachedLogo = localStorage.getItem(meetingLogoKey);
    if (cachedLogo) {
      console.log(
        `💾 MeetingDocument: 로컬 스토리지에서 로고 복원 (${meetingLogoKey})`
      );
      // getFullImageUrl을 다시 호출하여 절대 경로 보장
      logoUrl = getFullImageUrl(cachedLogo);
    }
  }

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
    // logoPositions 배열이 있으면 사용
    if (template?.logoPositions && template.logoPositions.length > 0) {
      return template.logoPositions.map((pos) => mapLogoPosition(pos));
    }

    // 없으면 기존 logoPosition 사용 (하위 호환성)
    if (template?.logoPosition) {
      return [mapLogoPosition(template.logoPosition)];
    }

    // 로고 미리보기가 있다면 기본 위치 반환
    if (template?.logoPreview) {
      return ["top-left"];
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

    return positions[position] || positions["top-left"] || {};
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
    if (!dateStr) {
      // 날짜가 없으면 현재 날짜 사용
      const now = new Date();
      return `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일`;
    }

    const date = new Date(dateStr);

    // Invalid Date 체크
    if (isNaN(date.getTime())) {
      const now = new Date();
      return `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일`;
    }

    return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
  };

  // 기본 섹션들 (특별한 렌더링 로직이 있는 섹션)
  const standardSections = [
    "참석자",
    "회의 개요",
    "주요 요약",
    "결정 사항",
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
        <div key={index} className="mb-[20px]">
          <p
            style={{
              fontFamily: "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
              fontSize: "13px",
              fontWeight: "600",
              lineHeight: "1.4",
              color: "#212529",
              marginBottom: "8px",
            }}
          >
            참석자
          </p>
          <p
            style={{
              fontFamily: "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
              fontSize: "12px",
              fontWeight: "400",
              lineHeight: "1.6",
              color: "#495057",
            }}
          >
            {meeting.participants.join(", ")}
          </p>
        </div>
      );
    }

    // 회의 개요 섹션
    if (sectionName === "회의 개요") {
      return (
        <div key={index} className="mb-[20px]">
          <p
            style={{
              fontFamily: "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
              fontSize: "13px",
              fontWeight: "600",
              lineHeight: "1.4",
              color: "#212529",
              marginBottom: "8px",
            }}
          >
            회의 개요
          </p>
          <div className="w-full h-[1px] bg-[#dee2e6] mb-[10px]"></div>
          <p
            style={{
              fontFamily: "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
              fontSize: "12px",
              fontWeight: "400",
              lineHeight: "1.6",
              color: "#495057",
              whiteSpace: "pre-wrap",
            }}
          >
            {template?.agenda || "회의 개요가 표시됩니다."}
          </p>
        </div>
      );
    }

    // 주요 요약 섹션
    if (sectionName === "주요 요약") {
      return (
        <div key={index} className="mb-[20px]">
          <p
            style={{
              fontFamily: "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
              fontSize: "13px",
              fontWeight: "600",
              lineHeight: "1.4",
              color: "#212529",
              marginBottom: "8px",
            }}
          >
            주요 요약
          </p>
          <div className="w-full h-[1px] bg-[#dee2e6] mb-[10px]"></div>
          <p
            style={{
              fontFamily: "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
              fontSize: "12px",
              fontWeight: "400",
              lineHeight: "1.6",
              color: "#495057",
              whiteSpace: "pre-wrap",
            }}
          >
            {meeting.summary || "주요 요약 내용이 표시됩니다."}
          </p>
        </div>
      );
    }

    // 결정 사항 섹션
    if (sectionName === "결정 사항") {
      const decisions = meeting.decisions || [];
      return (
        <div key={index} className="mb-[20px]">
          <p
            style={{
              fontFamily: "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
              fontSize: "13px",
              fontWeight: "600",
              lineHeight: "1.4",
              color: "#212529",
              marginBottom: "8px",
            }}
          >
            결정 사항
          </p>
          <div className="w-full h-[1px] bg-[#dee2e6] mb-[10px]"></div>
          {decisions.length > 0 ? (
            <ul
              style={{
                fontFamily:
                  "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
                fontSize: "12px",
                fontWeight: "400",
                lineHeight: "1.6",
                color: "#495057",
                paddingLeft: "20px",
                listStyleType: "disc",
              }}
            >
              {decisions.map((decision, idx) => (
                <li key={idx} style={{ marginBottom: "8px" }}>
                  {decision}
                </li>
              ))}
            </ul>
          ) : (
            <p
              style={{
                fontFamily:
                  "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
                fontSize: "12px",
                fontWeight: "400",
                lineHeight: "1.6",
                color: "#adb5bd",
              }}
            >
              회의에서 결정된 사항이 없습니다.
            </p>
          )}
        </div>
      );
    }

    // 향후 일정 섹션
    if (sectionName === "향후 일정") {
      const schedules = meeting.schedules || [];

      return (
        <div key={index} className="mb-[20px]">
          <p
            style={{
              fontFamily: "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
              fontSize: "13px",
              fontWeight: "600",
              lineHeight: "1.4",
              color: "#212529",
              marginBottom: "8px",
            }}
          >
            향후 일정
          </p>
          <div className="w-full h-[1px] bg-[#dee2e6] mb-[12px]"></div>

          {schedules.length > 0 ? (
            <div className="flex flex-col gap-[8px]">
              {schedules.map((schedule) => (
                <div
                  key={schedule.id}
                  className="bg-[#f8f9fa] rounded-[4px] px-[16px] py-[12px] flex items-center gap-[10px]"
                >
                  <div className="shrink-0 w-[18px] h-[18px]">
                    <svg
                      className="block w-full h-full"
                      fill="none"
                      viewBox="0 0 20 20"
                    >
                      <path
                        d={svgPaths.p1da67b80}
                        stroke="#0088FF"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M13.3333 1.66667V5"
                        stroke="#0088FF"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M6.66667 1.66667V5"
                        stroke="#0088FF"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M2.5 8.33333H17.5"
                        stroke="#0088FF"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </div>
                  <div className="flex flex-col gap-[2px]">
                    <p
                      style={{
                        fontFamily:
                          "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
                        fontSize: "12px",
                        fontWeight: "500",
                        lineHeight: "1.4",
                        color: "#212529",
                      }}
                    >
                      {schedule.title}
                    </p>
                    <p
                      style={{
                        fontFamily:
                          "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
                        fontSize: "11px",
                        fontWeight: "400",
                        lineHeight: "1.4",
                        color: "#6c757d",
                      }}
                    >
                      {schedule.date}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p
              style={{
                fontFamily:
                  "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
                fontSize: "12px",
                fontWeight: "400",
                lineHeight: "1.4",
                color: "#adb5bd",
              }}
            >
              등록된 일정이 없습니다.
            </p>
          )}
        </div>
      );
    }

    // 커스텀 섹션 (기본 섹션이 아닌 경우)
    if (!standardSections.includes(sectionName)) {
      const customValue = meeting.customFields?.[sectionName];

      return (
        <div key={index} className="mb-[20px]">
          <p
            style={{
              fontFamily: "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
              fontSize: "13px",
              fontWeight: "600",
              lineHeight: "1.4",
              color: "#212529",
              marginBottom: "8px",
            }}
          >
            {sectionName}
          </p>
          <div className="w-full h-[1px] bg-[#dee2e6] mb-[10px]"></div>
          <p
            style={{
              fontFamily: "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
              fontSize: "12px",
              fontWeight: "400",
              lineHeight: "1.6",
              color: customValue ? "#495057" : "#adb5bd",
              whiteSpace: "pre-wrap",
            }}
          >
            {customValue || `${sectionName} 내용이 없습니다.`}
          </p>
        </div>
      );
    }

    return null;
  };

  return (
    <div
      className="bg-white relative w-full"
      style={{
        width: "210mm",
        minHeight: "297mm",
        padding: "15mm 20mm",
        margin: "0 auto",
        fontFamily:
          "'Malgun Gothic', 'Apple SD Gothic Neo', -apple-system, BlinkMacSystemFont, sans-serif",
        boxSizing: "border-box",
      }}
      data-name="A4 - 1"
    >
      {/* 로고들 - 선택된 모든 위치에 표시 */}
      {(template?.logoPreview ||
        logoUrl ||
        template?.logoPosition ||
        (template?.logoPositions && template.logoPositions.length > 0)) &&
        getLogoPositions().map((position, index) => {
          return (
            <div
              key={index}
              className="absolute w-[50px] h-[35px] z-10"
              style={getLogoPositionStyle(position)}
            >
              <img
                src={logoUrl || ""}
                alt={`Company Logo ${index + 1}`}
                className="w-full h-full object-contain"
                onLoad={(e) => {
                  // 성공적으로 로드되면 style 초기화
                  const img = e.currentTarget;
                  img.style.backgroundColor = "transparent";
                  img.style.border = "none";
                }}
                onError={(e) => {
                  console.log("🖼️ 로고 로드 실패, 복원 시도 중...");
                  const imgElement = e.currentTarget;

                  // 1. 회의록 ID 기반 복원
                  const meetingId = meeting?.id;
                  if (meetingId) {
                    const meetingLogoKey = `meeting-logo-${meetingId}`;
                    const cachedMeetingLogo =
                      localStorage.getItem(meetingLogoKey);
                    if (cachedMeetingLogo) {
                      const absoluteCachedUrl =
                        getFullImageUrl(cachedMeetingLogo);
                      if (imgElement.src !== absoluteCachedUrl) {
                        console.log(
                          `✅ 회의록 로고 복원 성공 (meetingId: ${meetingId})`
                        );
                        imgElement.src = absoluteCachedUrl;
                        return;
                      }
                    }
                  }

                  // 2. 템플릿 ID 추출 기반 복원 (URL 패턴 분석)
                  const templateIdMatch =
                    template?.logoPreview?.match(/templates\/(\d+)\//);
                  if (templateIdMatch) {
                    const templateId = templateIdMatch[1];
                    const templateStorageKey = `template-logo-${templateId}`;
                    const cachedTemplateLogo =
                      localStorage.getItem(templateStorageKey);
                    if (cachedTemplateLogo) {
                      const absoluteCachedUrl =
                        getFullImageUrl(cachedTemplateLogo);
                      if (imgElement.src !== absoluteCachedUrl) {
                        console.log(
                          `✅ 템플릿 로고 복원 성공 (templateId: ${templateId})`
                        );
                        imgElement.src = absoluteCachedUrl;
                        return;
                      }
                    }
                  }

                  // 플레이스홀더로 대체 (복원 실패 시)
                  // 깨진 이미지 아이콘을 숨기기 위해 투명한 픽셀로 src 변경
                  imgElement.src =
                    "data:image/svg+xml;charset=utf-8,%3Csvg xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg' width%3D'50' height%3D'35'%2F%3E";
                  imgElement.style.backgroundColor = "#f3f4f6";
                  imgElement.style.border = "1px dashed #d1d5db";
                  imgElement.style.display = "flex";
                  imgElement.style.alignItems = "center";
                  imgElement.style.justifyContent = "center";
                  imgElement.style.fontSize = "10px";
                  imgElement.style.color = "#9ca3af";
                  imgElement.alt = "로고";
                  imgElement.title = "로고 이미지를 불러올 수 없습니다";
                }}
              />
            </div>
          );
        })}

      {/* 제목 */}
      <p
        className="text-center mb-[8px]"
        style={{
          fontFamily: "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
          fontSize: "18px",
          fontWeight: "600",
          lineHeight: "1.4",
          color: "#111",
          marginTop: getTitleMarginTop(),
        }}
      >
        회의록
      </p>

      {/* 회의 제목 */}
      <p
        className="text-center mb-[16px]"
        style={{
          fontFamily: "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
          fontSize: "13px",
          fontWeight: "400",
          lineHeight: "1.4",
          color: "#495057",
        }}
      >
        {meeting.title || "회의록"}
      </p>

      {/* 구분선 1 */}
      <div className="w-full h-[1.5px] bg-[#868E96] mb-[12px]"></div>

      {/* 작성일 및 작성자 */}
      <div className="flex justify-between items-start mb-[24px]">
        {/* 회의 진행일 */}
        <div>
          <p
            style={{
              fontFamily: "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
              fontSize: "11px",
              fontWeight: "500",
              lineHeight: "1.4",
              color: "#495057",
            }}
          >
            {formatDate(meeting.date)}
          </p>
        </div>

        {/* 작성자 */}
        {template?.authorEmail && template.authorEmail.trim() !== "" && (
          <div className="flex flex-col items-end gap-[4px]">
            <p
              style={{
                fontFamily:
                  "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
                fontSize: "11px",
                fontWeight: "600",
                lineHeight: "1.4",
                color: "#212529",
              }}
            >
              작성자
            </p>
            <p
              style={{
                fontFamily:
                  "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
                fontSize: "10px",
                fontWeight: "400",
                lineHeight: "1.4",
                color: "#495057",
              }}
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
