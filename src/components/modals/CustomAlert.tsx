import { useEffect, useCallback } from 'react';

interface CustomAlertProps {
  message: string;
  onClose: () => void;
}

export function CustomAlert({ message, onClose }: CustomAlertProps) {
  // ESC 키로 닫기
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  }, [onClose]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      onClick={onClose}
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

        {/* Button */}
        <div className="border-t border-[#e9ecef]">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-4 font-['SF_Pro:Semibold',sans-serif] font-semibold text-[16px] text-[#0088FF] hover:bg-[#f8f9fa] transition-colors rounded-b-[20px]"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
}