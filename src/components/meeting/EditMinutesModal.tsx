import { useState, useEffect } from "react";
import { X, Save, Plus, Trash2 } from "lucide-react";
import { MinutesListItem, MinutesSchedule } from "../../api/modules/minutes";

interface EditMinutesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedData: any) => void;
  minutesData: MinutesListItem | null;
  isSaving?: boolean;
  // 회의록 상세 정보 (schedules, decisions 등 추가 정보)
  fullMinutesData?: {
    meetingOverview?: string;
    decisions?: string[];
    schedules?: MinutesSchedule[];
    participants?: string[];
    customFields?: Record<string, string>;
  };
}

export default function EditMinutesModal({
  isOpen,
  onClose,
  onSave,
  minutesData,
  isSaving = false,
  fullMinutesData,
}: EditMinutesModalProps) {
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [departmentName, setDepartmentName] = useState("");
  const [author, setAuthor] = useState("");
  const [meetingOverview, setMeetingOverview] = useState("");
  const [decisions, setDecisions] = useState<string[]>([]);
  const [participants, setParticipants] = useState<string[]>([]);
  const [customFields, setCustomFields] = useState<Record<string, string>>({});

  useEffect(() => {
    if (minutesData) {
      setTitle(minutesData.title || "");
      setSummary(minutesData.summary || "");
      setDepartmentName(minutesData.departmentName || "");
      setAuthor(minutesData.author || "");
    }

    if (fullMinutesData) {
      setMeetingOverview(fullMinutesData.meetingOverview || "");
      setDecisions(fullMinutesData.decisions || []);
      setParticipants(fullMinutesData.participants || []);
      setCustomFields(fullMinutesData.customFields || {});
    }
  }, [minutesData, fullMinutesData]);

  const handleSave = () => {
    const updatedData = {
      title,
      summary,
      departmentName,
      author,
      meetingOverview,
      decisions,
      participants,
      customFields,
    };
    onSave(updatedData);
  };

  // 커스텀 필드 수정
  const handleUpdateCustomField = (key: string, value: string) => {
    setCustomFields((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // 결정사항 추가
  const handleAddDecision = () => {
    setDecisions([...decisions, ""]);
  };

  // 결정사항 수정
  const handleUpdateDecision = (index: number, value: string) => {
    const updated = [...decisions];
    updated[index] = value;
    setDecisions(updated);
  };

  // 결정사항 삭제
  const handleRemoveDecision = (index: number) => {
    const updated = decisions.filter((_, i) => i !== index);
    setDecisions(updated);
  };

  // 참가자 추가
  const handleAddParticipant = () => {
    setParticipants([...participants, ""]);
  };

  // 참가자 수정
  const handleUpdateParticipant = (index: number, value: string) => {
    const updated = [...participants];
    updated[index] = value;
    setParticipants(updated);
  };

  // 참가자 삭제
  const handleRemoveParticipant = (index: number) => {
    const updated = participants.filter((_, i) => i !== index);
    setParticipants(updated);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div
        className="bg-white rounded-[12px] w-full shadow-xl max-h-[80vh] flex flex-col relative"
        style={{ maxWidth: "700px", height: "800px" }}
      >
        {/* Header - Fixed */}
        <div className="flex-shrink-0 px-5 pt-4 pb-3 border-b border-[#e9ecef]">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center hover:bg-neutral-100 rounded-full transition-colors"
            aria-label="닫기"
            disabled={isSaving}
          >
            <X className="w-4 h-4 text-[#868e96]" />
          </button>

          <h2 className="font-['SF_Pro:Semibold',sans-serif] font-[590] text-[18px] text-[#111] tracking-[-0.43px]">
            회의록 수정
          </h2>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto px-5 py-3">
          <div className="space-y-3">
            {/* Title Input */}
            <div>
              <label className="block font-['Pretendard:Medium',sans-serif] text-[12px] text-[#495057] mb-1">
                제목 <span className="text-[#ff6b6b]">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="회의록 제목을 입력하세요"
                className="w-full h-[38px] px-3 py-2 bg-white rounded-[6px] border border-[#e9ecef] font-['Pretendard:Regular',sans-serif] text-[13px] text-[#111] placeholder:text-[#adb5bd] focus:outline-none focus:border-[#0088FF]"
                disabled={isSaving}
              />
            </div>

            {/* Department and Author - Side by side */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-['Pretendard:Medium',sans-serif] text-[12px] text-[#495057] mb-1">
                  부서
                </label>
                <input
                  type="text"
                  value={departmentName}
                  onChange={(e) => setDepartmentName(e.target.value)}
                  placeholder="부서명"
                  className="w-full h-[38px] px-3 py-2 bg-white rounded-[6px] border border-[#e9ecef] font-['Pretendard:Regular',sans-serif] text-[13px] text-[#111] placeholder:text-[#adb5bd] focus:outline-none focus:border-[#0088FF]"
                  disabled={isSaving}
                />
              </div>

              <div>
                <label className="block font-['Pretendard:Medium',sans-serif] text-[12px] text-[#495057] mb-1">
                  작성자
                </label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="작성자명"
                  className="w-full h-[38px] px-3 py-2 bg-white rounded-[6px] border border-[#e9ecef] font-['Pretendard:Regular',sans-serif] text-[13px] text-[#111] placeholder:text-[#adb5bd] focus:outline-none focus:border-[#0088FF]"
                  disabled={isSaving}
                />
              </div>
            </div>

            {/* Participants */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block font-['Pretendard:Medium',sans-serif] text-[12px] text-[#495057]">
                  참석자
                </label>
                <button
                  onClick={handleAddParticipant}
                  className="h-[24px] px-2 bg-[#0088FF] rounded-[5px] font-['Pretendard:Medium',sans-serif] text-[11px] text-white hover:bg-[#0077ee] transition-colors disabled:bg-[#adb5bd] disabled:cursor-not-allowed flex items-center gap-1"
                  disabled={isSaving}
                >
                  <Plus className="w-3 h-3" />
                  추가
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {participants.map((participant, index) => (
                  <div key={index} className="flex items-center gap-1.5 mb-1">
                    <input
                      type="text"
                      value={participant}
                      onChange={(e) =>
                        handleUpdateParticipant(index, e.target.value)
                      }
                      placeholder="참석자명"
                      className="w-[170px] h-[34px] px-2.5 py-1.5 bg-white rounded-[5px] border border-[#e9ecef] font-['Pretendard:Regular',sans-serif] text-[13px] text-[#111] placeholder:text-[#adb5bd] focus:outline-none focus:border-[#0088FF]"
                      disabled={isSaving}
                    />
                    <button
                      onClick={() => handleRemoveParticipant(index)}
                      className="w-[34px] h-[34px] flex items-center justify-center hover:bg-[#fee] rounded-[5px] transition-colors flex-shrink-0"
                      aria-label="삭제"
                      disabled={isSaving}
                    >
                      <Trash2 className="w-3.5 h-3.5 text-[#ff6b6b]" />
                    </button>
                  </div>
                ))}
                {participants.length === 0 && (
                  <div className="w-full text-center py-2 text-[#adb5bd] text-[11px] bg-[#f8f9fa] rounded-[5px]">
                    참석자 정보가 없습니다
                  </div>
                )}
              </div>
            </div>

            {/* Meeting Overview Textarea */}
            <div>
              <label className="block font-['Pretendard:Medium',sans-serif] text-[12px] text-[#495057] mb-1">
                회의 개요
              </label>
              <textarea
                value={meetingOverview}
                onChange={(e) => setMeetingOverview(e.target.value)}
                placeholder="회의 개요를 입력하세요"
                rows={5}
                className="w-full px-3 py-2 bg-white rounded-[6px] border border-[#e9ecef] font-['Pretendard:Regular',sans-serif] text-[13px] text-[#111] placeholder:text-[#adb5bd] focus:outline-none focus:border-[#0088FF] resize-none"
                disabled={isSaving}
              />
            </div>

            {/* Summary Textarea */}
            <div>
              <label className="block font-['Pretendard:Medium',sans-serif] text-[12px] text-[#495057] mb-1">
                주요 요약
              </label>
              <textarea
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="주요 요약을 입력하세요"
                rows={5}
                className="w-full px-3 py-2 bg-white rounded-[6px] border border-[#e9ecef] font-['Pretendard:Regular',sans-serif] text-[13px] text-[#111] placeholder:text-[#adb5bd] focus:outline-none focus:border-[#0088FF] resize-none"
                disabled={isSaving}
              />
            </div>

            {/* Decisions */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block font-['Pretendard:Medium',sans-serif] text-[12px] text-[#495057]">
                  결정사항
                </label>
                <button
                  onClick={handleAddDecision}
                  className="h-[24px] px-2 bg-[#0088FF] rounded-[5px] font-['Pretendard:Medium',sans-serif] text-[11px] text-white hover:bg-[#0077ee] transition-colors disabled:bg-[#adb5bd] disabled:cursor-not-allowed flex items-center gap-1"
                  disabled={isSaving}
                >
                  <Plus className="w-3 h-3" />
                  추가
                </button>
              </div>
              <div className="space-y-1.5">
                {decisions.map((decision, index) => (
                  <div key={index} className="flex gap-1.5">
                    <input
                      type="text"
                      value={decision}
                      onChange={(e) =>
                        handleUpdateDecision(index, e.target.value)
                      }
                      placeholder="결정사항을 입력하세요"
                      className="flex-1 h-[34px] px-2.5 py-1.5 bg-white rounded-[5px] border border-[#e9ecef] font-['Pretendard:Regular',sans-serif] text-[13px] text-[#111] placeholder:text-[#adb5bd] focus:outline-none focus:border-[#0088FF]"
                      disabled={isSaving}
                    />
                    <button
                      onClick={() => handleRemoveDecision(index)}
                      className="w-[34px] h-[34px] flex items-center justify-center hover:bg-[#fee] rounded-[5px] transition-colors flex-shrink-0"
                      aria-label="삭제"
                      disabled={isSaving}
                    >
                      <Trash2 className="w-3.5 h-3.5 text-[#ff6b6b]" />
                    </button>
                  </div>
                ))}
                {decisions.length === 0 && (
                  <div className="text-center py-2 text-[#adb5bd] text-[11px] bg-[#f8f9fa] rounded-[5px]">
                    결정사항이 없습니다
                  </div>
                )}
              </div>
            </div>

            {/* Custom Fields */}
            {Object.keys(customFields).map((key) => (
              <div key={key}>
                <label className="block font-['Pretendard:Medium',sans-serif] text-[12px] text-[#495057] mb-1">
                  {key}
                </label>
                <textarea
                  value={customFields[key] || ""}
                  onChange={(e) => handleUpdateCustomField(key, e.target.value)}
                  placeholder={`${key} 내용을 입력하세요`}
                  rows={5}
                  className="w-full px-3 py-2 bg-white rounded-[6px] border border-[#e9ecef] font-['Pretendard:Regular',sans-serif] text-[13px] text-[#111] placeholder:text-[#adb5bd] focus:outline-none focus:border-[#0088FF] resize-none"
                  disabled={isSaving}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Actions - Fixed Bottom */}
        <div className="flex-shrink-0 flex gap-2 px-5 py-3 border-t border-[#e9ecef]">
          <button
            onClick={onClose}
            className="flex-1 h-[40px] bg-[#f1f3f5] rounded-[6px] font-['Pretendard:Medium',sans-serif] text-[13px] text-[#495057] hover:bg-[#e9ecef] transition-colors"
            disabled={isSaving}
          >
            취소
          </button>
          <button
            onClick={handleSave}
            disabled={!title.trim() || isSaving}
            className="flex-1 h-[40px] bg-[#0088FF] rounded-[6px] font-['Pretendard:Medium',sans-serif] text-[13px] text-white hover:bg-[#0077ee] transition-colors disabled:bg-[#adb5bd] disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSaving ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                저장 중...
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                저장
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
