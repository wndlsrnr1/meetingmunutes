import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Save, Info, Edit, HelpCircle } from "lucide-react";
import { useLogout } from "../../hooks/auth/useLogout";
import { alert } from "../../utils/alertService";
import svgPaths from "../../imports/svg-7p9jyejf2l";
import svgPathsProfile from "../../imports/svg-tmpp8oqopu";
import logoImg from "@/assets/219813deda7d218c030e490612865690a2081f47.png";

type PromptType = "advanced" | "summary";

export default function PromptsPage() {
  const navigate = useNavigate();
  const { mutate: logout } = useLogout();

  // Active tab state
  const [activeTab, setActiveTab] = useState<PromptType>("advanced");

  // Editing state
  const [isEditing, setIsEditing] = useState(false);

  // Prompt states
  const [advancedPrompt, setAdvancedPrompt] =
    useState(`당신은 정성조사의 AI가 만들어 낸 STT(Speech-to-Text) 결과를 후처리하는 전문가이자 화자 추론 엔진입니다.
#목적 과 #비즈니스질문 그리고 #코멘트 를 참고해서 STT 결과를 가지고 화자를 추론합니다.

당신의 작업은 다음 두 가지입니다.

1) 텍스트 교정 및 자연화
- 각 STT에서는 진행자인 "Moderator"가 반드시 들어갑니다. #참가자에 없더라도 "Moderator"는 반드시 넣습니다.
- 각 #발화의 #발화텍스트에서 음성 인식 오류, 맞춤법, 띄쓰기, 조사 오류를 교정합니다.
- 문장은 자연스럽고 이해하기 쉽게 다듬되, **의미를 바꾸거나 요약하거나 생략하지 않습니다.**
- 브랜드, 고유명사, 제품명, 회사이름은 #코멘트 내용을 보고 최대한 정확하게 복원합니다.
- #화자고유번호, 시간 정보 등 메타데이터는 절대 수정하지 않고 #발화텍스트 내용만 수정합니다.
- 출력 시 각 #발화에 반드시 #화자고유번호 필드를 포함하고, 입력된 #화자고유번호 값을 그대로 유지합니다.

2) 화자 이름/호칭 추론 (핵심 기능)
- STT는 기본적으로 목소리로 발화자를 구분 했지만, 조금이라도 목소리가 다르면 추가 발화자를 만들었습니다. 
- #참가자 와 "Moderator" 보다 발화자가 많다면 #발화목록의 내용을 읽으며, 각 #화자고유번호가 누구인지 추론합니다.
- **자기 소개 패턴에서 #참가자 를 추론합니다** (매우 중요):
  - "저는 ○○○라고 하고요" → 해당 발화자의 이름은 ○○○
  - "저는 ○○○라고 합니다" → 해당 발화자의 이름은 ○○○
  - "안녕하세요, 저는 ○○○입니다" → 해당 발화자의 이름은 ○○○
  - "저는 ○○○이라고 해요" → 해당 발화자의 이름은 ○○○
  - "○○○입니다", "○○○이에요" (문맥 기 소인 경우) → 해당 발화자의 이름은 ○○○
  - "저는 ○○○ 연구원입니다" → 해당 발화자의 이름은 ○○○
  - "오늘 진행 맡은 ○○○입니다" → 해당 발화자의 이름은 "Moderator"
  - "제 이름은 ○○○입니다" → 해당 발화자의 이름은 ○○○
- **호칭 패턴에서 다른 화자의 이름을 추론합니다**:
  - "○○○님 말씀처럼…", "아까 ○○○님이 말씀하신 것처럼…" → 다른 화자 중 ○○○이 있음
  - "○○○ 씨가 떠올랐고요", "○○○ 씨 말씀처럼" → 다른 화자 중 ○○○이 있음
  - "○○○ 선생님", "○○○ 교수님", "○○○ 연구원님" → 다른 화자 중 ○○○이 있음
  - "우리 ○○○ 님" → 진행자가 참가자 ○○○을 지칭
- **화자 전환 시나리오 처리**:
  - 인터뷰/좌담회에서 진행자가 "우리 ○○○ 님" 하고 부르면, 바로 다음 #발화에서 자기 소개하는 사람이 ○○○일 가능성이 높습니다.
  - 같은 #화자고유번호라도 시간 순서상 다른 사람의 발화일 수 있습니다. 자기 소개 내용을 기준으로 화자를 매칭하세요.
- 가능한 경우, 실명(예: "김민지", "송하")을 추론하여 그 #화자고유번호의 대표 이름으��� 사용합니다.
- 실명을 확실히 알 수 없으 다음과 같이 일관된 역할 기반 이름을 부여합니다.
- 같은 사람에 대해 다양한 호칭("김민지", "민지님", "김민지 연구원님")이 등장하면, #화자정보에 저장할 대표 #화자이름은 하나로 통합합니다. (예: "김민지")

RULE
- 새로운 인물을 만들지 마시고 #참가자 와 "Moderator"만 존재해야합니다.
- 일부 구간에서 발화가 동일하면 가능성이 높은 참가로 추론해서 넣지 다른 설명을 붙이지 않습니다. "김민지(일부 구간에서 김민지 발화가 동일 speakerId로 혼재됨)" 나오면 안되고 화자는 "김민지"라고 나와야 합니다.
- 화자는 #참가자 이름 적힌 그대로 풀 이름을 사용합니다.
- 진행자와 참가자만 있습니다, 화자는 "OOO (참가자), OOO (진행자)" 처럼만 나오고 다른 role이 ()안에 있으면 안됩니다.`);

  const [summaryPrompt, setSummaryPrompt] =
    useState(`너는 좌담회(포커스 그룹 인터뷰) 혹은 IDI(In-depth Interview) #전사본 분석 AI야

아래와 같이 주어진 #질문과 #전사본을 바탕으로, 각 #질문에 대해 #전사본을 꼼꼼히 읽고 인사이트(핵심 요약, 트렌드, 주요 발언, 시사점 등)를 도출해줘.

**역할 및 지침**

#목적과 #요약제목에 맞게 #전사본을 ��석하세요
핵심 인사이트를 도출하는데, #비니스질문을 참고하세요
#코멘트에 언급된 특별 고려사항이 있다면 반영해주세요.

1. 각 #질문 별로 #전사본 전체를 읽고, 관련된 답변/논의/의견을 찾아 정리해라.

2. 인사이트는 아래 항목을 포함해라: 

o 핵심 요약: 해당 #질문에 대한 참가자들의 대표적 답변/의견을 요약

o 트렌드/공통점: 여러 참가자들이 공통적으로 언급한 내용이나 반복된 패턴

o 주요 발언/인상 깊은 의견: #전사본에서 인상 깊거나 대표적인 발언(가능하면 인용)

o 시사점/액션 아이템: 논의에서 도출된 시사점, 개선점, 후속 액션 등

3. 불필요한 내용은 생략하고, 중요한 내용 위주로 간결하게 작성해라.

4. #전사본이 길 경우, 핵심 내용 위주로 요약하되, 다양한 의견이 반영되도록 해라.

5. #전사본에 없는 내용을 만들지마

**출력 예시**

[#질문 내용]

• 핵심 요약:

• 트렌드/공통점:

• 주요 발언:

• 시사점/액션 아이템:

**특이사항**

• #질문이 많거나 #전사본이 길 경우, 각 #질문별로 가장 중요한 인사이트 2~3개씩만 뽑아도 좋다.`);

  // Save handler
  const handleSave = async () => {
    // TODO: API 연동 시 실제 저장 로직 추가
    setIsEditing(false);
    await alert("프롬포트가 장되었습니다.");
  };

  // Edit handler
  const handleEdit = () => {
    setIsEditing(true);
  };

  // Tab change handler - reset editing state when switching tabs
  const handleTabChange = (tab: PromptType) => {
    setActiveTab(tab);
    setIsEditing(false);
  };

  const currentPrompt =
    activeTab === "advanced" ? advancedPrompt : summaryPrompt;
  const setCurrentPrompt =
    activeTab === "advanced" ? setAdvancedPrompt : setSummaryPrompt;

  return (
    <div className="bg-[#f1f3f5] h-screen w-full relative overflow-hidden">
      <div className="bg-[#f1f3f5] w-full max-w-[768px] mx-auto relative h-full flex flex-col">
        {/* Header - Toolbar */}
        <div className="flex items-center justify-between px-4 pt-4 pb-3">
          <button
            type="button"
            onClick={() => navigate("/main")}
            className="flex items-center"
          >
            <img
              src={logoImg}
              alt="Core Meet Logo"
              className="h-[50px] w-auto object-contain"
            />
          </button>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/profile")}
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
                    d={svgPathsProfile.p82039c0}
                    stroke="#111111"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                  <path
                    d={svgPathsProfile.p2c19cb00}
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
              onClick={() => logout()}
              className="w-6 h-6 flex items-center justify-center"
              aria-label="로그아웃"
            >
              <LogOut className="w-5 h-5 text-[#111]" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-4 py-6 flex-1 overflow-hidden flex flex-col">
          <div className="bg-white rounded-xl p-6 h-full flex flex-col">
            {/* Page Title */}
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-[#0088FF] text-[20px] font-semibold">
                프롬포트 API 설정
              </h1>
            </div>

            {/* Description */}
            <div className="mb-6 bg-[#e7f5ff] border border-[#339af0] rounded-lg p-4 flex items-start gap-3">
              <Info className="w-5 h-5 text-[#0088FF] flex-shrink-0 mt-0.5" />
              <p className="text-[13px] text-[#495057] leading-[1.5]">
                AI 모델에 전달할 API 프롬포트를 설정하세요.
              </p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-[#dee2e6]">
              <button
                type="button"
                onClick={() => handleTabChange("advanced")}
                className={`px-4 py-3 font-medium text-[14px] transition-colors relative ${
                  activeTab === "advanced"
                    ? "text-[#0088FF]"
                    : "text-[#868e96] hover:text-[#495057]"
                }`}
              >
                Advanced 프롬포트 관리
                {activeTab === "advanced" && (
                  <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0088FF]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => handleTabChange("summary")}
                className={`px-4 py-3 font-medium text-[14px] transition-colors relative ${
                  activeTab === "summary"
                    ? "text-[#0088FF]"
                    : "text-[#868e96] hover:text-[#495057]"
                }`}
              >
                요약 생성 프롬포트 관리
                {activeTab === "summary" && (
                  <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0088FF]" />
                )}
              </button>
            </div>

            {/* Prompt Editor */}
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="flex items-center justify-between mb-3">
                <label className="block text-[#495057] text-[14px] font-medium">
                  프롬포트 기본값
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="w-5 h-5 text-[#868e96] hover:text-[#495057] transition-colors"
                    aria-label="도움말"
                  >
                    <HelpCircle className="w-full h-full" />
                  </button>
                  {!isEditing ? (
                    <button
                      type="button"
                      onClick={handleEdit}
                      className="flex items-center gap-1.5 text-[#111] text-[13px] px-3 py-1.5 border border-[#dee2e6] rounded-md hover:bg-[#f8f9fa] transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                      <span>수정/변경</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSave}
                      className="flex items-center gap-1.5 bg-[#0088FF] text-white px-3 py-1.5 rounded-md text-[13px] hover:bg-[#0077DD] transition-colors"
                    >
                      <Save className="w-4 h-4" />
                      <span>저장</span>
                    </button>
                  )}
                </div>
              </div>

              <textarea
                value={currentPrompt}
                onChange={(e) => setCurrentPrompt(e.target.value)}
                className={`flex-1 w-full px-4 py-3 border rounded-lg resize-none text-[14px] text-[#212529] leading-[1.6] ${
                  isEditing
                    ? "border-[#0088FF] focus:outline-none focus:ring-2 focus:ring-[#0088FF] focus:border-transparent bg-white"
                    : "border-[#ced4da] bg-[#f8f9fa] cursor-not-allowed"
                }`}
                placeholder="프롬포트를 입력하세요..."
                readOnly={!isEditing}
              />

              {/* Character count */}
              <div className="mt-2 text-right">
                <span className="text-[12px] text-[#868e96]">
                  {currentPrompt.length} 자
                </span>
              </div>
            </div>

            {/* Help text */}
            <div className="mt-4 pt-4 border-t border-[#dee2e6]">
              <p className="text-[12px] text-[#868e96] leading-[1.5]">
                💡 프롬포트는 AI가 회의록을 생성할 때 참고하는 지침입니다.
                원하는 형식과 내용을 명확하게 작성하면 더 나은 결과를 얻을 수
                있습니다.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
