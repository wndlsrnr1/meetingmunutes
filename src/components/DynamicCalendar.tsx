import { getKoreanDateParts } from "../utils/dateUtils";
import { Calendar } from "../api/modules/calendar";

interface DynamicCalendarProps {
  year: number;
  month: number;
  selectedDate: number;
  onDateClick: (day: number) => void;
  isExpanded: boolean;
  events?: Calendar[];
}

type DayType = {
  day: number;
  isCurrentMonth: boolean;
};

export function DynamicCalendar({
  year,
  month,
  selectedDate,
  onDateClick,
  isExpanded,
  events = [],
}: DynamicCalendarProps) {
  // 한국 시간대 기준 오늘 날짜
  const today = getKoreanDateParts();
  const isCurrentMonth = year === today.year && month === today.month;
  const todayDate = today.day;

  // 해당 월의 첫 날이 무슨 요일인지 계산 (0 = 일요일, 1 = 월요일, ...)
  const firstDayOfMonth = new Date(year, month - 1, 1).getDay();

  // 해당 월의 총 일수 계산
  const daysInMonth = new Date(year, month, 0).getDate();

  // 이전 달의 총 일수 계산
  const prevMonthDays = new Date(year, month - 1, 0).getDate();

  // 선택된 날짜가 몇 주차인지 계산
  const selectedWeekIndex = Math.floor(
    (firstDayOfMonth + selectedDate - 1) / 7
  );

  // 모든 날짜를 주차별로 그룹화
  const weeks: DayType[][] = [];
  let currentWeek: DayType[] = [];

  // 첫 주의 빈 칸 - 이전 달의 날짜로 채우기
  for (let i = 0; i < firstDayOfMonth; i++) {
    const prevDay = prevMonthDays - firstDayOfMonth + i + 1;
    currentWeek.push({ day: prevDay, isCurrentMonth: false });
  }

  // 현재 달의 모든 날짜 추가
  for (let day = 1; day <= daysInMonth; day++) {
    currentWeek.push({ day, isCurrentMonth: true });

    // 토요일(6)이 되면 또는 마지막 날이면 주를 완성
    if (currentWeek.length === 7 || day === daysInMonth) {
      // 마지막 주의 빈 칸 - 다음 달의 날짜로 채우기
      let nextDay = 1;
      while (currentWeek.length < 7) {
        currentWeek.push({ day: nextDay, isCurrentMonth: false });
        nextDay++;
      }
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  const renderDay = (dayObj: DayType, dayIndex: number) => {
    const { day, isCurrentMonth: isDayInCurrentMonth } = dayObj;

    const isSunday = dayIndex === 0;
    const isSelected = isDayInCurrentMonth && day === selectedDate;
    const isToday = isCurrentMonth && isDayInCurrentMonth && day === todayDate;

    // 해당 날짜에 일정이 있는지 확인
    const hasEvents =
      isDayInCurrentMonth &&
      events.some((event) => {
        const eventDate = new Date(event.dueAt);
        return (
          eventDate.getFullYear() === year &&
          eventDate.getMonth() + 1 === month &&
          eventDate.getDate() === day
        );
      });

    return (
      <button
        key={`${isDayInCurrentMonth ? "current" : "other"}-${day}-${dayIndex}`}
        type="button"
        onClick={() => isDayInCurrentMonth && onDateClick(day)}
        className={`relative shrink-0 size-[44px] ${isSelected ? "bg-[#08f] rounded-[100px]" : ""} ${!isDayInCurrentMonth ? "cursor-default" : ""}`}
        disabled={!isDayInCurrentMonth}
      >
        <div
          className={`absolute flex flex-col font-['SF_Pro:Regular',sans-serif] font-normal justify-center leading-[0] left-1/2 size-[44px] text-[20px] text-center top-1/2 tracking-[-0.45px] translate-x-[-50%] translate-y-[-50%] ${
            isSelected
              ? "text-white"
              : !isDayInCurrentMonth
                ? isSunday
                  ? "text-[#ff383c] opacity-30"
                  : "text-black opacity-30"
                : isSunday
                  ? "text-[#ff383c]"
                  : isToday
                    ? "text-[#08f]"
                    : "text-black"
          }`}
          style={{ fontVariationSettings: "'wdth' 100" }}
        >
          <p className="leading-[25px]">{day}</p>
        </div>

        {/* Event Indicator (Red Dot) */}
        {hasEvents && (
          <div
            className="absolute w-[4px] h-[4px] bg-[#ff3b30] rounded-full"
            style={{ top: "calc(50% - 15px)", left: "calc(50% + 13px)" }}
          ></div>
        )}
      </button>
    );
  };

  return (
    <>
      {isExpanded ? (
        // Full Month View - 모든 주 표시
        <div className="content-stretch flex flex-col gap-[10px] items-start relative shrink-0 w-full">
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="h-[44px] relative shrink-0 w-full">
              <div className="content-stretch flex items-start justify-between px-[11px] py-0 relative size-full">
                {week.map((dayObj, dayIndex) => renderDay(dayObj, dayIndex))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        // Collapsed View - 선택된 날짜가 ��는 주만 표시
        <div className="h-[44px] relative shrink-0 w-full">
          <div className="content-stretch flex items-start justify-between px-[11px] py-0 relative size-full">
            {weeks[selectedWeekIndex]?.map((dayObj, dayIndex) =>
              renderDay(dayObj, dayIndex)
            ) ||
              // fallback
              Array.from({ length: 7 }, (_, i) => (
                <div key={i} className="relative shrink-0 size-[44px]" />
              ))}
          </div>
        </div>
      )}
    </>
  );
}
