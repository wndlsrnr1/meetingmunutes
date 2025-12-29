import { useState } from 'react';
import { X } from 'lucide-react';
import { TimeWheelPicker } from './TimeWheelPicker';

interface TimePickerModalProps {
  initialHour: number;
  initialMinute: number;
  onConfirm: (hour: number, minute: number) => void;
  onClose: () => void;
}

export function TimePickerModal({ initialHour, initialMinute, onConfirm, onClose }: TimePickerModalProps) {
  const [hour, setHour] = useState(initialHour);
  const [minute, setMinute] = useState(initialMinute);

  const handleConfirm = () => {
    onConfirm(hour, minute);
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
            시간 선택
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-[#868e96] hover:text-[#333] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Time Wheel Picker */}
        <div className="mb-6">
          <TimeWheelPicker
            hour={hour}
            minute={minute}
            onHourChange={setHour}
            onMinuteChange={setMinute}
          />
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
