import { useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface DatePickerModalProps {
  initialYear: number;
  initialMonth: number;
  initialDay: number;
  onConfirm: (year: number, month: number, day: number) => void;
  onClose: () => void;
}

export function DatePickerModal({ initialYear, initialMonth, initialDay, onConfirm, onClose }: DatePickerModalProps) {
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);
  const [day, setDay] = useState(initialDay);

  // 해당 월의 총 일수 계산
  const daysInMonth = new Date(year, month, 0).getDate();

  // 날짜 그리드 생성 (7x5 = 35칸, 최대 31일)
  const dateGrid = Array.from({ length: 35 }, (_, i) => {
    const dayNum = i + 1;
    return dayNum <= daysInMonth ? dayNum : null;
  });

  const handleConfirm = () => {
    onConfirm(year, month, day);
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-[20px] w-[327px] shadow-[0px_8px_24px_0px_rgba(0,0,0,0.15)] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-['SF_Pro:Semibold',sans-serif] text-[20px] text-[#111]">
            날짜 선택
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-[#868e96] hover:text-[#333] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Year Selector */}
        <div className="mb-4">
          <p className="font-['SF_Pro:Medium',sans-serif] text-[14px] text-[#666] mb-2">
            년도
          </p>
          <div className="flex items-center justify-between bg-[#f8f9fa] rounded-[12px] px-4 py-2">
            <button
              type="button"
              onClick={() => setYear(year - 1)}
              className="text-[#0088FF] hover:opacity-70 transition-opacity"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="font-['SF_Pro:Semibold',sans-serif] text-[18px] text-[#111]">
              {year}
            </span>
            <button
              type="button"
              onClick={() => setYear(year + 1)}
              className="text-[#0088FF] hover:opacity-70 transition-opacity"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Month Grid */}
        <div className="mb-4">
          <p className="font-['SF_Pro:Medium',sans-serif] text-[14px] text-[#666] mb-2">
            월
          </p>
          <div className="grid grid-cols-4 gap-2">
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMonth(m)}
                className={`py-2 rounded-[8px] font-['SF_Pro:Medium',sans-serif] text-[14px] transition-all ${
                  month === m
                    ? 'bg-[#0088FF] text-white'
                    : 'bg-[#f8f9fa] text-[#111] hover:bg-[#e9ecef]'
                }`}
              >
                {m}월
              </button>
            ))}
          </div>
        </div>

        {/* Day Grid */}
        <div className="mb-6">
          <p className="font-['SF_Pro:Medium',sans-serif] text-[14px] text-[#666] mb-2">
            일
          </p>
          <div className="grid grid-cols-7 gap-2">
            {dateGrid.map((d, i) => (
              d !== null ? (
                <button
                  key={i}
                  type="button"
                  onClick={() => setDay(d)}
                  className={`aspect-square flex items-center justify-center rounded-[8px] font-['SF_Pro:Medium',sans-serif] text-[14px] transition-all ${
                    day === d
                      ? 'bg-[#0088FF] text-white'
                      : 'bg-[#f8f9fa] text-[#111] hover:bg-[#e9ecef]'
                  }`}
                >
                  {d}
                </button>
              ) : (
                <div key={i} />
              )
            ))}
          </div>
        </div>

        {/* Confirm Button */}
        <button
          type="button"
          onClick={handleConfirm}
          className="w-full py-3 bg-[#0088FF] text-white rounded-[12px] font-['SF_Pro:Semibold',sans-serif] text-[16px] hover:bg-[#0077dd] transition-colors"
        >
          확인
        </button>
      </div>
    </div>
  );
}
