import { useEffect, useRef, useState } from 'react';

interface TimeWheelPickerProps {
  hour: number;
  minute: number;
  onHourChange: (value: number) => void;
  onMinuteChange: (value: number) => void;
}

export function TimeWheelPicker({ hour, minute, onHourChange, onMinuteChange }: TimeWheelPickerProps) {
  return (
    <div className="flex items-center justify-center gap-4">
      {/* Hour Picker */}
      <WheelColumn value={hour} onChange={onHourChange} min={0} max={23} />
      
      {/* Separator */}
      <div className="font-['SF_Pro:Semibold',sans-serif] text-[24px] text-[#111]">:</div>
      
      {/* Minute Picker */}
      <WheelColumn value={minute} onChange={onMinuteChange} min={0} max={59} />
    </div>
  );
}

interface WheelColumnProps {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
}

function WheelColumn({ value, onChange, min, max }: WheelColumnProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const ITEM_HEIGHT = 40;
  const numbers = Array.from({ length: max - min + 1 }, (_, i) => i + min);

  useEffect(() => {
    if (scrollRef.current && !isDragging) {
      const index = value - min;
      const scrollTop = index * ITEM_HEIGHT;
      scrollRef.current.scrollTop = scrollTop;
    }
  }, [value, min, isDragging]);

  const handleScroll = () => {
    if (scrollRef.current) {
      const scrollTop = scrollRef.current.scrollTop;
      const index = Math.round(scrollTop / ITEM_HEIGHT);
      const newValue = min + index;
      if (newValue >= min && newValue <= max && newValue !== value) {
        onChange(newValue);
      }
    }
  };

  const handleScrollEnd = () => {
    setIsDragging(false);
    if (scrollRef.current) {
      const scrollTop = scrollRef.current.scrollTop;
      const index = Math.round(scrollTop / ITEM_HEIGHT);
      const targetScroll = index * ITEM_HEIGHT;
      scrollRef.current.scrollTo({
        top: targetScroll,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="flex-1 relative">
      {/* Selection highlight - behind the numbers */}
      <div className="absolute top-1/2 left-0 right-0 h-[40px] -translate-y-1/2 bg-[#f1f3f5] rounded-[8px] pointer-events-none z-0" />
      
      <div
        ref={scrollRef}
        className="h-[200px] overflow-y-scroll scrollbar-hide relative z-10"
        onScroll={handleScroll}
        onMouseDown={() => setIsDragging(true)}
        onMouseUp={handleScrollEnd}
        onTouchStart={() => setIsDragging(true)}
        onTouchEnd={handleScrollEnd}
      >
        <div className="py-[80px]">
          {numbers.map((num) => {
            const isSelected = value === num;
            const offset = Math.abs(value - num);
            const opacity = Math.max(0.3, 1 - offset * 0.3);
            const scale = Math.max(0.8, 1 - offset * 0.1);

            return (
              <button
                key={num}
                type="button"
                onClick={() => {
                  onChange(num);
                  if (scrollRef.current) {
                    const index = num - min;
                    scrollRef.current.scrollTo({
                      top: index * ITEM_HEIGHT,
                      behavior: 'smooth'
                    });
                  }
                }}
                className="w-full h-[40px] flex items-center justify-center font-['SF_Pro:Semibold',sans-serif] text-[24px] transition-all"
                style={{
                  fontVariationSettings: "'wdth' 100",
                  color: isSelected ? '#111' : '#adb5bd',
                  opacity,
                  transform: `scale(${scale})`
                }}
              >
                {String(num).padStart(2, '0')}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}