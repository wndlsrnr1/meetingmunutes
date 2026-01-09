import { useState, useEffect } from "react";
import { X, Save } from "lucide-react";
import { MinutesListItem } from "../../api/modules/minutes";

interface EditMinutesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedData: any) => void;
  minutesData: MinutesListItem | null;
  isSaving?: boolean;
}

export default function EditMinutesModal({
  isOpen,
  onClose,
  onSave,
  minutesData,
  isSaving = false,
}: EditMinutesModalProps) {
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [departmentName, setDepartmentName] = useState("");
  const [author, setAuthor] = useState("");

  useEffect(() => {
    if (minutesData) {
      setTitle(minutesData.title || "");
      setSummary(minutesData.summary || "");
      setDepartmentName(minutesData.departmentName || "");
      setAuthor(minutesData.author || "");
    }
  }, [minutesData]);

  const handleSave = () => {
    const updatedData = {
      title,
      summary,
      departmentName,
      author,
    };
    onSave(updatedData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-[16px] w-full max-w-[500px] max-h-[90vh] overflow-y-auto p-6 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center hover:bg-neutral-100 rounded-full transition-colors"
          aria-label="닫기"
          disabled={isSaving}
        >
          <X className="w-5 h-5 text-[#868e96]" />
        </button>

        {/* Title */}
        <h2 className="font-['SF_Pro:Semibold',sans-serif] font-[590] text-[20px] text-[#111] mb-6 tracking-[-0.43px]">
          회의록 수정
        </h2>

        {/* Form */}
        <div className="space-y-4">
          {/* Title Input */}
          <div>
            <label className="block font-['Pretendard:Medium',sans-serif] text-[14px] text-[#111] mb-2">
              제목 <span className="text-[#ff6b6b]">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="회의록 제목을 입력하세요"
              className="w-full h-[44px] px-4 py-2 bg-white rounded-[8px] border border-[#e9ecef] font-['Pretendard:Regular',sans-serif] text-[14px] text-[#111] placeholder:text-[#adb5bd] focus:outline-none focus:border-[#0088FF]"
              disabled={isSaving}
            />
          </div>

          {/* Department Input */}
          <div>
            <label className="block font-['Pretendard:Medium',sans-serif] text-[14px] text-[#111] mb-2">
              부서
            </label>
            <input
              type="text"
              value={departmentName}
              onChange={(e) => setDepartmentName(e.target.value)}
              placeholder="부서명을 입력하세요"
              className="w-full h-[44px] px-4 py-2 bg-white rounded-[8px] border border-[#e9ecef] font-['Pretendard:Regular',sans-serif] text-[14px] text-[#111] placeholder:text-[#adb5bd] focus:outline-none focus:border-[#0088FF]"
              disabled={isSaving}
            />
          </div>

          {/* Author Input */}
          <div>
            <label className="block font-['Pretendard:Medium',sans-serif] text-[14px] text-[#111] mb-2">
              작성자
            </label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="작성자명을 입력하세요"
              className="w-full h-[44px] px-4 py-2 bg-white rounded-[8px] border border-[#e9ecef] font-['Pretendard:Regular',sans-serif] text-[14px] text-[#111] placeholder:text-[#adb5bd] focus:outline-none focus:border-[#0088FF]"
              disabled={isSaving}
            />
          </div>

          {/* Summary Textarea */}
          <div>
            <label className="block font-['Pretendard:Medium',sans-serif] text-[14px] text-[#111] mb-2">
              요약
            </label>
            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="회의 요약을 입력하세요"
              rows={5}
              className="w-full px-4 py-3 bg-white rounded-[8px] border border-[#e9ecef] font-['Pretendard:Regular',sans-serif] text-[14px] text-[#111] placeholder:text-[#adb5bd] focus:outline-none focus:border-[#0088FF] resize-none"
              disabled={isSaving}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 h-[44px] bg-[#f1f3f5] rounded-[8px] font-['Pretendard:Medium',sans-serif] text-[14px] text-[#495057] hover:bg-[#e9ecef] transition-colors"
            disabled={isSaving}
          >
            취소
          </button>
          <button
            onClick={handleSave}
            disabled={!title.trim() || isSaving}
            className="flex-1 h-[44px] bg-[#0088FF] rounded-[8px] font-['Pretendard:Medium',sans-serif] text-[14px] text-white hover:bg-[#0077ee] transition-colors disabled:bg-[#adb5bd] disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                저장 중...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                저장
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
