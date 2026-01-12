import { X, FileText, Download } from "lucide-react";

interface DownloadFormatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectFormat: (format: "word" | "pdf") => void;
  minutesTitle: string;
}

export default function DownloadFormatModal({
  isOpen,
  onClose,
  onSelectFormat,
  minutesTitle,
}: DownloadFormatModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-[16px] w-[90%] max-w-[400px] p-6 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center hover:bg-neutral-100 rounded-full transition-colors"
          aria-label="닫기"
        >
          <X className="w-5 h-5 text-[#868e96]" />
        </button>

        {/* Title */}
        <h2 className="font-['SF_Pro:Semibold',sans-serif] font-[590] text-[18px] text-[#111] mb-2 tracking-[-0.43px]">
          다운로드 형식 선택
        </h2>
        <p className="font-['Pretendard:Regular',sans-serif] text-[14px] text-[#868e96] mb-6">
          {minutesTitle}
        </p>

        {/* Format Options */}
        <div className="space-y-3">
          {/* Word Format */}
          <button
            onClick={() => {
              onSelectFormat("word");
              onClose();
            }}
            className="w-full bg-white border-2 border-[#0088FF] rounded-[12px] p-4 flex items-center gap-4 hover:bg-[#f0f9ff] transition-colors"
            style={{ borderColor: "#0088FF" }}
          >
            <div
              className="w-12 h-12 rounded-[8px] flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: "#2b579a" }}
            >
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 text-left min-w-0">
              <p className="font-['SF_Pro:Semibold',sans-serif] font-[590] text-[16px] text-[#111] mb-0.5">
                워드 형식
              </p>
              <p className="font-['Pretendard:Regular',sans-serif] text-[13px] text-[#868e96]">
                .docx 파일로 다운로드
              </p>
            </div>
            <Download className="w-5 h-5 text-[#0088FF] flex-shrink-0" />
          </button>

          {/* PDF Format */}
          <button
            onClick={() => {
              onSelectFormat("pdf");
              onClose();
            }}
            className="w-full bg-white border-2 border-[#ff6b6b] rounded-[12px] p-4 flex items-center gap-4 hover:bg-[#fff5f5] transition-colors"
            style={{ borderColor: "#ff6b6b" }}
          >
            <div
              className="w-12 h-12 rounded-[8px] flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: "#ff6b6b" }}
            >
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 text-left min-w-0">
              <p className="font-['SF_Pro:Semibold',sans-serif] font-[590] text-[16px] text-[#111] mb-0.5">
                PDF 형식
              </p>
              <p className="font-['Pretendard:Regular',sans-serif] text-[13px] text-[#868e96]">
                .pdf 파일로 다운로드
              </p>
            </div>
            <Download className="w-5 h-5 text-[#ff6b6b] flex-shrink-0" />
          </button>
        </div>

        {/* Cancel Button */}
        <button
          onClick={onClose}
          className="w-full mt-4 bg-[#f1f3f5] rounded-[12px] py-3 font-['Pretendard:Medium',sans-serif] text-[14px] text-[#495057] hover:bg-[#e9ecef] transition-colors"
        >
          취소
        </button>
      </div>
    </div>
  );
}
