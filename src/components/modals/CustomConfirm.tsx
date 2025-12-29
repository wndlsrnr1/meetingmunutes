import { useEffect, useCallback } from 'react';

interface CustomConfirmProps {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function CustomConfirm({ message, onConfirm, onCancel }: CustomConfirmProps) {
  // ESC 키로 취소
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      onCancel();
    }
  }, [onCancel]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // 메시지에 "탈퇴"가 포함되어 있으면 탈퇴 모드로 처리
  const isDeleteMode = message.includes('탈퇴');
  const confirmButtonText = isDeleteMode ? '탈퇴' : '확인';
  const confirmButtonColor = isDeleteMode ? 'text-[#ff6b6b]' : 'text-[#0088FF]';

  return (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      onClick={onCancel}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" />
      
      {/* Modal */}
      <div 
        className="relative bg-white rounded-[20px] w-[327px] shadow-[0px_8px_24px_0px_rgba(0,0,0,0.15)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Message */}
        <div className="px-6 pt-6 pb-5">
          <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[16px] text-[#111] text-center leading-[1.5] whitespace-pre-line">
            {message}
          </p>
        </div>

        {/* Buttons */}
        <div className="border-t border-[#e9ecef] flex">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-4 font-['SF_Pro:Medium',sans-serif] font-medium text-[16px] text-[#868e96] hover:bg-[#f8f9fa] transition-colors rounded-bl-[20px] border-r border-[#e9ecef]"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`flex-1 py-4 font-['SF_Pro:Semibold',sans-serif] font-semibold text-[16px] ${confirmButtonColor} hover:bg-[#f8f9fa] transition-colors rounded-br-[20px]`}
          >
            {confirmButtonText}
          </button>
        </div>
      </div>
    </div>
  );
}