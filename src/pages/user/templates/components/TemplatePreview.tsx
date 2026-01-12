import { X, Edit2, FileText } from "lucide-react";
import { Template } from "../../../../api/modules/templates";
import svgPaths from "../../../../imports/svg-ftoh6kz18l";
import { getFullImageUrl } from "../../../../utils/imageUrl";

interface TemplatePreviewProps {
  template: Template;
  onClose: () => void;
  onEdit: () => void;
  userEmail?: string; // 로그인한 유저 이메일
}

export default function TemplatePreview({
  template,
  onClose,
  onEdit,
  userEmail,
}: TemplatePreviewProps) {
  // 디버깅: 템플릿 데이터 확인
  console.log("🎯 TemplatePreview 렌더링");
  console.log("  - template 전체:", template);
  console.log("  - template.id:", template?.id);
  console.log("  - template.name:", template?.name);
  console.log("  - template.logoUrl:", template?.logoUrl);
  console.log("  - template.logoFileUrl:", template?.logoFileUrl);
  console.log("  - template.logoPosition:", template?.logoPosition);
  console.log("  - template.logPosition:", template?.logPosition);
  console.log("  - template.authorEmail:", template?.authorEmail);
  console.log("  - 로그인 유저 이메일:", userEmail);

  // 로고 위치 매핑 (한글 -> 영어)
  const mapLogoPosition = (position?: string): string => {
    const mapping: Record<string, string> = {
      "상단 좌": "top-left",
      "상단 중": "top-center",
      "상단 우": "top-right",
      "하단 좌": "bottom-left",
      "하단 중": "bottom-center",
      "하단 우": "bottom-right",
      // 영어 버전도 추가 (백엔드가 ENUM로 반환할 수 있음)
      TOP_LEFT: "top-left",
      TOP_CENTER: "top-center",
      TOP_RIGHT: "top-right",
      BOTTOM_LEFT: "bottom-left",
      BOTTOM_CENTER: "bottom-center",
      BOTTOM_RIGHT: "bottom-right",
    };

    if (!position) return "top-left";

    // 이미 kebab-case로 된 경우 그대로 반환
    if (position.includes("-")) return position;

    // 매핑 테이블에서 찾기
    return mapping[position] || "top-left";
  };

  // use* 필드들을 기반으로 섹션 목록 생성
  const getSectionsFromTemplate = (): string[] => {
    const sections: string[] = [];

    // 백엔드가 sections 배열을 제대로 반환하면 그것을 사용
    if (Array.isArray(template.sections) && template.sections.length > 0) {
      return template.sections;
    }

    // 그렇지 않으면 use* 필드들을 기반으로 생성
    if (template.useMeetingOverview) sections.push("회의 개요");
    if (template.useParticipants) sections.push("참석자");
    if (template.useSummary) sections.push("주요 요약");
    if (template.useDecisions) sections.push("결정 사항");
    if (template.useFutureSchedule) sections.push("향후 일정");

    // 커스텀 섹션 추가 (fieldsSchemaJson 배열 우선, 없으면 fieldsSchemaJsonString 파싱)
    if (Array.isArray(template.fieldsSchemaJson)) {
      // ✅ 백엔드 응답에 배열로 온 경우
      template.fieldsSchemaJson.forEach((field: any) => {
        if (field.name) {
          sections.push(field.name);
        }
      });
    } else if (template.fieldsSchemaJsonString) {
      // 문자열로 온 경우 파싱
      try {
        const customFields = JSON.parse(template.fieldsSchemaJsonString);
        if (Array.isArray(customFields)) {
          customFields.forEach((field: any) => {
            if (field.name) {
              sections.push(field.name);
            }
          });
        }
      } catch (error) {
        console.error("fieldsSchemaJsonString 파싱 실패:", error);
      }
    }

    return sections;
  };

  // 여러 로고 위치들 가져오기
  const getLogoPositions = (): string[] => {
    // ✅ logoFileUrl 우선 사용, 없으면 logoUrl
    const logoUrl = template?.logoFileUrl || template?.logoUrl;

    if (!logoUrl) {
      console.log("TemplatePreview - 로고 URL이 없습니다.");
      return [];
    }

    // logoPositions 배열이 있으면 사용
    if (template.logoPositions && template.logoPositions.length > 0) {
      console.log(
        "TemplatePreview - logoPositions 사용:",
        template.logoPositions
      );
      return template.logoPositions;
    }

    // logPosition (ENUM) 확인
    if (template.logPosition) {
      console.log("TemplatePreview - logPosition 사용:", template.logPosition);
      return [mapLogoPosition(template.logPosition)];
    }

    // 없으면 기존 logoPosition 사용 (하위 호환성)
    if (template.logoPosition) {
      console.log(
        "TemplatePreview - logoPosition 사용:",
        template.logoPosition
      );
      return [mapLogoPosition(template.logoPosition)];
    }

    console.log("TemplatePreview - 로고 위치 정보가 없습니다.");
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
    const logoUrl = template?.logoFileUrl || template?.logoUrl;
    if (!logoUrl) return "0px";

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
    "결정 사항",
    "향후 일정",
  ];

  // 섹션 렌더링 함수
  const renderSection = (sectionName: string, index: number) => {
    // 참석자 섹션
    if (sectionName === "참석자") {
      return (
        <div key={index} className="mb-[27px]">
          <p
            className="font-['SF_Pro:Medium',sans-serif] font-[510] leading-[1.2] text-[#111] text-[11px] mb-[6px]"
            style={{ fontVariationSettings: "'wdth' 100" }}
          >
            참석자
          </p>
          <div className="flex flex-wrap gap-[6px]">
            <p
              className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[1.2] text-[#111] text-[8px]"
              style={{ fontVariationSettings: "'wdth' 100" }}
            >
              회의 참석자 명단과 소속 정보가 표시됩니다.
            </p>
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
            회의 날짜, 시간, 장소, 참석자 등 기본 정보가 표시됩니다.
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
            회의에서 논의된 주요 내용의 핵심 요약이 표시됩니다.
          </p>
        </div>
      );
    }

    // 결정 사항 섹션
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
            회의에서 결정된 사항들이 표시됩니다.
          </p>
        </div>
      );
    }

    // 향후 일정 섹션
    if (sectionName === "향후 일정") {
      return (
        <div key={index} className="mb-[27px]">
          <p
            className="font-['SF_Pro:Medium',sans-serif] font-[510] leading-[1.2] text-[#111] text-[11px] mb-[6px]"
            style={{ fontVariationSettings: "'wdth' 100" }}
          >
            향후 일정
          </p>
          <div className="w-full h-[1px] bg-[#868E96] mb-[20px]"></div>
          <div className="bg-[#f0fdf4] h-[45px] rounded-[3px] px-[15px] flex items-center">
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
                  후속 조치 및 다음 회의 일정
                </p>
                <p
                  className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[1.2] text-[#343a40] text-[7px]"
                  style={{ fontVariationSettings: "'wdth' 100" }}
                >
                  일정 정보가 표시됩니다
                </p>
              </div>
            </div>
          </div>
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
            {sectionName}에 대한 내용이 여기에 표시됩니다.
          </p>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
        <h3 className="text-[18px] font-semibold text-gray-900">
          양식 미리보기
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={onEdit}
            className="flex items-center gap-2 px-3 py-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
            <span className="text-sm">편집</span>
          </button>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Preview Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
        {/* Template Info */}
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start gap-3">
            <FileText className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h4 className="text-[16px] font-semibold text-gray-900">
                  {template.name}
                </h4>
                {template.isDefault && (
                  <span className="px-2 py-1 bg-indigo-100 text-indigo-600 rounded text-xs whitespace-nowrap">
                    기본 양식
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600 mb-1">
                <span className="font-medium">부서:</span>{" "}
                {template.departmentName}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">설명:</span>{" "}
                {template.description}
              </p>
            </div>
          </div>
        </div>

        {/* Preview Document - 실제 회의록 레이아웃 */}
        <div
          className="bg-white rounded-[8px] shadow-lg overflow-hidden mx-auto"
          style={{ maxWidth: "370px" }}
        >
          <div className="bg-white relative w-[370px] min-h-[500px] px-[20px] py-[30px]">
            {/* 로고들 - 선택된 모든 위치에 표시 */}
            {(() => {
              const logoUrl = template?.logoFileUrl || template?.logoUrl;
              console.log("🖼️ TemplatePreview 로고 렌더링");
              console.log("  - template.logoFileUrl:", template?.logoFileUrl);
              console.log("  - template.logoUrl:", template?.logoUrl);
              console.log("  - 최종 logoUrl:", logoUrl);
              console.log("  - 로고 위치:", getLogoPositions());

              if (!logoUrl) {
                console.log("  ❌ 로고 URL이 없습니다!");
                return null;
              }

              return getLogoPositions().map((position, index) => (
                <div
                  key={index}
                  className="absolute w-[60px] h-[40px] z-10"
                  style={getLogoPositionStyle(position)}
                >
                  <img
                    src={getFullImageUrl(logoUrl)}
                    alt={`Company Logo ${index + 1}`}
                    className="w-full h-full object-contain"
                    onLoad={() =>
                      console.log(`✅ 로고 이미지 로드 성공: ${logoUrl}`)
                    }
                    onError={(e) => {
                      console.error(`❌ 로고 이미지 로드 실패: ${logoUrl}`);
                      console.error(
                        "  ⚠️ 404 Not Found - localStorage에서 복원 시도"
                      );

                      // localStorage에서 복원 시도
                      if (template?.id) {
                        const storageKey = `template-logo-${template.id}`;
                        const cachedLogo = localStorage.getItem(storageKey);
                        if (cachedLogo) {
                          console.log(
                            `💾 localStorage에서 로고 복원 성공: ${storageKey}`
                          );
                          e.currentTarget.src = cachedLogo;
                          return;
                        } else {
                          console.warn(
                            `⚠️ localStorage에 로고 없음: ${storageKey}`
                          );
                        }
                      }

                      // 플레이스홀더로 대체
                      console.error("  ⚠️ 플레이스홀더로 대체");
                      const placeholder = e.currentTarget;
                      placeholder.style.backgroundColor = "#f3f4f6";
                      placeholder.style.border = "2px dashed #d1d5db";
                      placeholder.style.display = "flex";
                      placeholder.style.alignItems = "center";
                      placeholder.style.justifyContent = "center";
                      placeholder.style.fontSize = "10px";
                      placeholder.style.color = "#9ca3af";
                      placeholder.style.padding = "4px";
                      placeholder.style.textAlign = "center";
                      placeholder.alt = "로고";
                      placeholder.title =
                        "로고 이미지를 불러올 수 없습니다 (404)";
                    }}
                  />
                </div>
              ));
            })()}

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
              {template.name}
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
                  {formatDate(new Date().toISOString())}
                </p>
              </div>

              {/* 작성자 - 미리보기에서는 항상 표시 */}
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
                  {userEmail || template?.authorEmail || "작자 이메일"}
                </p>
              </div>
            </div>

            {/* 구분선 2 */}
            <div className="w-full h-[1px] bg-[#868E96] mb-[21px]"></div>

            {/* 섹션 렌더링 */}
            <div>
              {getSectionsFromTemplate().map((section, index) =>
                renderSection(section, index)
              )}
            </div>
          </div>
        </div>

        {/* Help Text */}
        <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <p className="text-xs text-gray-600 leading-relaxed">
            💡 이 미리보기는 실제 회의록 생성 시 사용될 양식의 예시입니다. 각
            섹션은 실제 회의 데이터로 자동 채워집니다.
          </p>
        </div>
      </div>
    </div>
  );
}
