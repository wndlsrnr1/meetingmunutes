import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronRight, Plus, X, ChevronUp, LogOut } from "lucide-react";
import svgPaths from "../../imports/svg-3abvmwk84l";
import { DynamicCalendar } from "../../components/DynamicCalendar";
import { DatePickerModal } from "../../components/DatePickerModal";
import { TimePickerModal } from "../../components/TimePickerModal";
import { getKoreanDateParts } from "../../utils/dateUtils";
import { useLogout } from "../../hooks/auth/useLogout";
import calendar, {
  Calendar,
  CalendarCreateRequest,
} from "../../api/modules/calendar";
import { alert } from "../../utils/alertService";
import svgPathsProfile from "../../imports/svg-tmpp8oqopu";

export default function CalendarPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { mutate: logout } = useLogout();
  const [isExpanded, setIsExpanded] = useState(true);

  // 한국 시간대로 초기 날짜 설정
  const koreanDate = getKoreanDateParts();
  const [selectedDate, setSelectedDate] = useState(koreanDate.day);
  const [showYearMonthPicker, setShowYearMonthPicker] = useState(false);
  const [selectedYear, setSelectedYear] = useState(koreanDate.year);
  const [selectedMonth, setSelectedMonth] = useState(koreanDate.month);
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Calendar | null>(null);
  const [showDayEventsModal, setShowDayEventsModal] = useState(false);

  // Event form states
  const [eventTitle, setEventTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [eventContent, setEventContent] = useState("");

  // Date/Time picker states
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [pickerYear, setPickerYear] = useState(koreanDate.year);
  const [pickerMonth, setPickerMonth] = useState(koreanDate.month);
  const [pickerDay, setPickerDay] = useState(koreanDate.day);
  const [pickerHour, setPickerHour] = useState(14);
  const [pickerMinute, setPickerMinute] = useState(0);

  // React Query: 캘린더 목록 조회
  const { data: calendars = [], isLoading } = useQuery(calendar.getCalendars());

  // React Query: 캘린더 생성
  const createMutation = useMutation({
    ...calendar.createCalendar(),
    onSuccess: (newCalendar) => {
      console.log("✅ 생성 성공 - 응답 데이터:", newCalendar);

      // 캐시 직접 업데이트 (목록 API가 originText를 반환하지 않으므로 여기서만 업데이트)
      queryClient.setQueryData<Calendar[]>(["calendars"], (oldData) => {
        if (!oldData) return [newCalendar];
        return [...oldData, newCalendar];
      });

      // ⚠️ invalidateQueries 제거 - 목록 API가 originText를 반환하지 않아 캐시가 덮어씌워지는 문제 방지
      // queryClient.invalidateQueries({ queryKey: ['calendars'] });

      alert("일정이 생성되었습니다.");
      setShowEventModal(false);
    },
    onError: (error: any) => {
      alert(error?.response?.data?.errorMessage || "일정 생성에 실패했습니다.");
    },
  });

  // React Query: 캘린더 수정
  const updateMutation = useMutation({
    ...calendar.updateCalendar(),
    onSuccess: (updatedCalendar) => {
      console.log("✅ 수정 성공 - 응답 데이터:", updatedCalendar);

      // 캐시 직접 업데이트 (목록 API가 originText를 반환하지 않으므로 여기서만 업데이트)
      queryClient.setQueryData<Calendar[]>(["calendars"], (oldData) => {
        if (!oldData) return [updatedCalendar];

        return oldData.map((calendar) =>
          calendar.id === updatedCalendar.id ? updatedCalendar : calendar
        );
      });

      // ⚠️ invalidateQueries 제거 - 목록 API가 originText를 반환하지 않아 캐시가 덮어씌워지는 문제 방지
      // queryClient.invalidateQueries({ queryKey: ['calendars'] });

      alert("일정이 수정되었습니다.");
      setShowEventModal(false);
    },
    onError: (error: any) => {
      alert(error?.response?.data?.errorMessage || "일정 수정에 실패했습니다.");
    },
  });

  // React Query: 캘린더 삭제
  const deleteMutation = useMutation({
    ...calendar.deleteCalendar(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendars"] });
      alert("일정이 삭제되었습니다.");
      setShowEventModal(false);
    },
    onError: (error: any) => {
      alert(error?.response?.data?.errorMessage || "일정 삭제에 실패했습니다.");
    },
  });

  const handleDateClick = (day: number) => {
    const hasEvents = calendars.some((event) => {
      const eventDate = new Date(event.dueAt);
      return (
        eventDate.getFullYear() === selectedYear &&
        eventDate.getMonth() + 1 === selectedMonth &&
        eventDate.getDate() === day
      );
    });

    if (hasEvents) {
      setSelectedDate(day);
      setShowDayEventsModal(true);
    }
  };

  const handleYearMonthConfirm = () => {
    setShowYearMonthPicker(false);
  };

  const handleAddEvent = () => {
    const currentKoreanTime = getKoreanDateParts();

    setEditingEvent(null);
    setEventTitle("");

    const formattedDate = `${currentKoreanTime.year}-${String(currentKoreanTime.month).padStart(2, "0")}-${String(currentKoreanTime.day).padStart(2, "0")}`;
    setEventDate(formattedDate);

    const formattedTime = `${String(currentKoreanTime.hour).padStart(2, "0")}:${String(currentKoreanTime.minute).padStart(2, "0")}`;
    setEventTime(formattedTime);

    setPickerYear(currentKoreanTime.year);
    setPickerMonth(currentKoreanTime.month);
    setPickerDay(currentKoreanTime.day);
    setPickerHour(currentKoreanTime.hour);
    setPickerMinute(currentKoreanTime.minute);

    setEventContent("");
    setShowEventModal(true);
  };

  const handleEditEvent = (event: Calendar) => {
    console.log("=== 일정 수정 모달 열기 ===");
    console.log("일정 전체 데이터:", JSON.stringify(event, null, 2));

    setEditingEvent(event);
    setEventTitle(event.name);

    // dueAt ISO 8601 문자열을 로컬 시간으로 파싱
    const dateObj = new Date(event.dueAt);

    // 로컬 시간 기준으로 년월일시분 추출
    const year = dateObj.getFullYear();
    const month = dateObj.getMonth() + 1;
    const day = dateObj.getDate();
    const hours = dateObj.getHours();
    const minutes = dateObj.getMinutes();

    const formattedDate = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const formattedTime = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;

    console.log("원본 dueAt:", event.dueAt);
    console.log("파싱된 로컬 시간:", { year, month, day, hours, minutes });
    console.log("표시할 날짜:", formattedDate);
    console.log("표시할 시간:", formattedTime);
    console.log("원본 originText:", event.originText);

    setEventDate(formattedDate);
    setEventTime(formattedTime);
    setEventContent(event.originText || "");

    // 피커 초기값도 정확하게 설정
    setPickerYear(year);
    setPickerMonth(month);
    setPickerDay(day);
    setPickerHour(hours);
    setPickerMinute(minutes);

    console.log("설정된 내용:", event.originText || "(비어있음)");
    setShowEventModal(true);
  };

  const handleDatePickerOpen = () => {
    if (eventDate) {
      const parts = eventDate.split("-");
      if (parts.length === 3) {
        setPickerYear(parseInt(parts[0]));
        setPickerMonth(parseInt(parts[1]));
        setPickerDay(parseInt(parts[2]));
      }
    }
    setShowDatePicker(true);
  };

  const handleDatePickerConfirm = (
    year: number,
    month: number,
    day: number
  ) => {
    const formattedDate = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    setEventDate(formattedDate);
    setPickerYear(year);
    setPickerMonth(month);
    setPickerDay(day);
  };

  const handleTimePickerOpen = () => {
    if (eventTime) {
      const parts = eventTime.split(":");
      if (parts.length >= 2) {
        setPickerHour(parseInt(parts[0]));
        setPickerMinute(parseInt(parts[1]));
      }
    }
    setShowTimePicker(true);
  };

  const handleTimePickerConfirm = (hour: number, minute: number) => {
    const formattedTime = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    setEventTime(formattedTime);
    setPickerHour(hour);
    setPickerMinute(minute);
  };

  const handleSaveEvent = () => {
    if (!eventTitle || !eventDate) {
      alert("제목과 날짜는 필수 입력 항목입니다.");
      return;
    }

    // 날짜/시간 파싱
    const [year, month, day] = eventDate.split("-").map(Number);
    const [hour = 0, minute = 0] = eventTime
      ? eventTime.split(":").map(Number)
      : [0, 0];

    // 로컬 시간 문자열 생성 (Backend가 UTC가 아닌 로컬 시간을 기대하거나, Z를 무시하는 동작 대응)
    const isoString = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00`;

    console.log("=== 일정 저장 시도 ===");
    console.log("입력값:", {
      eventTitle,
      eventDate,
      eventTime,
      eventContent: eventContent || "(비어있음)",
    });
    console.log("파싱된 값 (로컬):", { year, month, day, hour, minute });
    console.log("전송할 Date String (Local ISO):", isoString);

    if (editingEvent) {
      // 수정 - 모든 필드 명시적으로 포함
      const updateData = {
        name: eventTitle,
        dueAt: isoString,
        originText: eventContent || "", // 항상 포함
      };

      console.log("🔧 수정 요청 데이터:", JSON.stringify(updateData, null, 2));
      console.log("🔧 수정 대상 ID:", editingEvent.id);
      updateMutation.mutate({ id: editingEvent.id, data: updateData });
    } else {
      // 생성 - 모든 필드 명시적으로 포함
      const createData = {
        name: eventTitle,
        dueAt: isoString,
        originText: eventContent || "", // 항상 포함
      };

      console.log("✨ 생성 요청 데이터:", JSON.stringify(createData, null, 2));
      createMutation.mutate(createData);
    }
  };

  const handleDeleteEvent = () => {
    if (editingEvent) {
      if (window.confirm("정말 삭제하시겠습니까?")) {
        deleteMutation.mutate(editingEvent.id);
      }
    }
  };

  // 필터링된 이벤트 목록
  const getFilteredEvents = () => {
    if (isExpanded) {
      // 확장 모드: 현재 월 모든 일정
      return calendars.filter((event) => {
        const eventDate = new Date(event.dueAt);
        return (
          eventDate.getFullYear() === selectedYear &&
          eventDate.getMonth() + 1 === selectedMonth
        );
      });
    } else {
      // 축소 모드: 선택된 날짜가 속한 주의 일정
      const currentDate = new Date(
        selectedYear,
        selectedMonth - 1,
        selectedDate
      );
      const dayOfWeek = currentDate.getDay();

      const weekStart = new Date(currentDate);
      weekStart.setDate(currentDate.getDate() - dayOfWeek);

      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);

      return calendars.filter((event) => {
        const eventDate = new Date(event.dueAt);
        return eventDate >= weekStart && eventDate <= weekEnd;
      });
    }
  };

  const filteredEvents = getFilteredEvents().sort((a, b) => {
    return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
  });

  return (
    <div className="bg-[#f1f3f5] h-screen w-full relative overflow-hidden flex flex-col">
      <div className="bg-[#f1f3f5] w-full max-w-[768px] mx-auto relative h-full flex flex-col">
        {/* Header - Toolbar */}
        <div className="flex items-center justify-between px-4 pt-4 pb-3 flex-shrink-0">
          <button
            type="button"
            onClick={() => navigate("/main")}
            className="flex items-center"
          >
            <img
              src="/coremeetlogo.png"
              alt="Core Meet Logo"
              className="h-[50px] w-auto object-contain"
            />
          </button>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/profile")}
              className="w-6 h-6 flex items-center justify-center"
              aria-label="프필"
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

        {/* Calendar Section */}
        <div
          className={`content-stretch flex flex-col items-start px-4 mt-6 flex-shrink-0 transition-all duration-300 ${
            isExpanded ? "h-auto" : "h-[126px]"
          }`}
        >
          {/* Month Header */}
          <div className="h-[40px] relative shrink-0 w-full">
            <div className="flex flex-row items-center size-full">
              <div className="content-stretch flex items-center justify-between px-[16px] py-0 relative size-full">
                <button
                  type="button"
                  onClick={() => setShowYearMonthPicker(true)}
                  className="content-stretch flex gap-[2px] items-start relative shrink-0"
                >
                  <div
                    className="flex flex-col font-['SF_Pro:Semibold',sans-serif] font-[590] justify-center leading-[0] relative shrink-0 text-[17px] text-black text-nowrap tracking-[-0.43px]"
                    style={{ fontVariationSettings: "'wdth' 100" }}
                  >
                    <p className="leading-[22px]">
                      {selectedYear}년 {selectedMonth}월
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-2">
                  {isExpanded ? (
                    <button
                      type="button"
                      onClick={() => setIsExpanded(false)}
                      className="flex items-center justify-center relative shrink-0 size-[24px]"
                      aria-label="캘린더 축소"
                    >
                      <ChevronUp className="w-6 h-6 text-[#0088FF]" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsExpanded(true)}
                      className="flex items-center justify-center relative shrink-0 size-[24px]"
                      aria-label="캘린더 확장"
                    >
                      <div className="flex-none rotate-[90deg]">
                        <ChevronRight className="w-6 h-6 text-[#0088FF]" />
                      </div>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleAddEvent}
                    className="flex items-center justify-center relative shrink-0 size-[24px]"
                    aria-label="일정 추가"
                  >
                    <Plus className="w-6 h-6 text-[#0088FF]" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="content-stretch flex flex-col gap-[10px] items-start relative shrink-0 w-full">
            {/* Date Header (요일) */}
            <div className="h-[20px] relative shrink-0 w-full">
              <div className="flex flex-row items-center size-full">
                <div className="content-stretch flex font-['SF_Pro:Semibold',sans-serif] font-[590] items-center justify-between leading-[0] px-[16px] py-0 relative size-full text-[13px] text-center uppercase">
                  <div
                    className="flex flex-col h-[18px] justify-center relative shrink-0 text-[rgba(255,56,60,0.5)] w-[32px]"
                    style={{ fontVariationSettings: "'wdth' 100" }}
                  >
                    <p className="leading-[18px]">일</p>
                  </div>
                  <div
                    className="flex flex-col h-[18px] justify-center relative shrink-0 text-[rgba(60,60,67,0.3)] w-[32px]"
                    style={{ fontVariationSettings: "'wdth' 100" }}
                  >
                    <p className="leading-[18px]">월</p>
                  </div>
                  <div
                    className="flex flex-col h-[18px] justify-center relative shrink-0 text-[rgba(60,60,67,0.3)] w-[32px]"
                    style={{ fontVariationSettings: "'wdth' 100" }}
                  >
                    <p className="leading-[18px]">화</p>
                  </div>
                  <div
                    className="flex flex-col h-[18px] justify-center relative shrink-0 text-[rgba(60,60,67,0.3)] w-[32px]"
                    style={{ fontVariationSettings: "'wdth' 100" }}
                  >
                    <p className="leading-[18px]">수</p>
                  </div>
                  <div
                    className="flex flex-col h-[18px] justify-center relative shrink-0 text-[rgba(60,60,67,0.3)] w-[32px]"
                    style={{ fontVariationSettings: "'wdth' 100" }}
                  >
                    <p className="leading-[18px]">목</p>
                  </div>
                  <div
                    className="flex flex-col h-[18px] justify-center relative shrink-0 text-[rgba(60,60,67,0.3)] w-[32px]"
                    style={{ fontVariationSettings: "'wdth' 100" }}
                  >
                    <p className="leading-[18px]">금</p>
                  </div>
                  <div
                    className="flex flex-col h-[18px] justify-center relative shrink-0 text-[rgba(60,60,67,0.3)] w-[32px]"
                    style={{ fontVariationSettings: "'wdth' 100" }}
                  >
                    <p className="leading-[18px]">토</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Calendar Days */}
            <DynamicCalendar
              year={selectedYear}
              month={selectedMonth}
              selectedDate={selectedDate}
              onDateClick={handleDateClick}
              isExpanded={isExpanded}
              events={calendars}
            />
          </div>
        </div>

        {/* Events List - Scrollable Area */}
        <div className="flex-1 overflow-y-auto px-4 pb-4 mt-[20px]">
          {isLoading && calendars.length === 0 ? (
            <div className="text-center py-10 text-gray-500">로딩 중...</div>
          ) : filteredEvents.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              일정이 없습니다.
            </div>
          ) : (
            <div className="flex flex-col gap-[10px] items-start w-full">
              {filteredEvents.map((event) => {
                const eventDate = new Date(event.dueAt);
                const dateStr = `${eventDate.getFullYear()}-${String(eventDate.getMonth() + 1).padStart(2, "0")}-${String(eventDate.getDate()).padStart(2, "0")}`;
                const timeStr = `${String(eventDate.getHours()).padStart(2, "0")}:${String(eventDate.getMinutes()).padStart(2, "0")}`;

                return (
                  <button
                    key={event.id}
                    type="button"
                    onClick={() => handleEditEvent(event)}
                    className="bg-[rgba(0,136,255,0.1)] h-[78px] relative rounded-[8px] shrink-0 w-full"
                  >
                    <div className="flex flex-row items-center overflow-clip rounded-[inherit] size-full">
                      <div className="content-stretch flex items-center px-[15px] py-0 relative size-full">
                        <div className="content-stretch flex flex-col items-start leading-[1.2] relative shrink-0 text-nowrap">
                          <p
                            className="font-['SF_Pro:Medium',sans-serif] font-[510] relative shrink-0 text-[#111] text-[16px]"
                            style={{ fontVariationSettings: "'wdth' 100" }}
                          >
                            {event.name}
                          </p>
                          <div className="flex items-center gap-2">
                            <p
                              className="font-['SF_Pro:Regular',sans-serif] font-normal relative shrink-0 text-[#343a40] text-[11px]"
                              style={{ fontVariationSettings: "'wdth' 100" }}
                            >
                              {dateStr}
                            </p>
                            {timeStr !== "00:00" && (
                              <div className="flex items-center gap-1">
                                <div className="relative shrink-0 size-[11px]">
                                  <svg
                                    className="block size-full"
                                    fill="none"
                                    preserveAspectRatio="none"
                                    viewBox="0 0 11 11"
                                  >
                                    <path
                                      d={svgPaths.p1f658e00}
                                      fill="white"
                                      stroke="#343a40"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="2"
                                    />
                                    <path
                                      d={svgPaths.p105d7900}
                                      stroke="#343a40"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="2"
                                    />
                                  </svg>
                                </div>
                                <p
                                  className="font-['SF_Pro:Regular',sans-serif] font-normal text-[#343a40] text-[11px]"
                                  style={{
                                    fontVariationSettings: "'wdth' 100",
                                  }}
                                >
                                  {timeStr}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Year/Month Picker Modal */}
        {showYearMonthPicker && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
            <div className="bg-white rounded-[16px] w-[340px] p-6">
              <div className="flex items-center justify-between mb-6">
                <h3
                  className="font-['SF_Pro:Semibold',sans-serif] text-[20px] text-[#111]"
                  style={{ fontVariationSettings: "'wdth' 100" }}
                >
                  년/월 선택
                </h3>
                <button
                  type="button"
                  onClick={() => setShowYearMonthPicker(false)}
                  className="text-[#666]"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Year Selector */}
              <div className="mb-4">
                <p
                  className="font-['SF_Pro:Medium',sans-serif] text-[14px] text-[#666] mb-2"
                  style={{ fontVariationSettings: "'wdth' 100" }}
                >
                  년도
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedYear(selectedYear - 1)}
                    className="flex items-center justify-center w-[40px] h-[40px] bg-[#f1f3f5] rounded-[8px]"
                  >
                    <ChevronRight className="w-5 h-5 rotate-180" />
                  </button>
                  <div
                    className="flex-1 text-center font-['SF_Pro:Semibold',sans-serif] text-[18px] text-[#111]"
                    style={{ fontVariationSettings: "'wdth' 100" }}
                  >
                    {selectedYear}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedYear(selectedYear + 1)}
                    className="flex items-center justify-center w-[40px] h-[40px] bg-[#f1f3f5] rounded-[8px]"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Month Selector */}
              <div className="mb-6">
                <p
                  className="font-['SF_Pro:Medium',sans-serif] text-[14px] text-[#666] mb-2"
                  style={{ fontVariationSettings: "'wdth' 100" }}
                >
                  월
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((month) => (
                    <button
                      key={month}
                      type="button"
                      onClick={() => setSelectedMonth(month)}
                      className={`h-[44px] rounded-[8px] font-['SF_Pro:Medium',sans-serif] text-[16px] ${
                        selectedMonth === month
                          ? "bg-[#0088FF] text-white"
                          : "bg-[#f1f3f5] text-[#111]"
                      }`}
                      style={{ fontVariationSettings: "'wdth' 100" }}
                    >
                      {month}월
                    </button>
                  ))}
                </div>
              </div>

              {/* Confirm Button */}
              <button
                type="button"
                onClick={handleYearMonthConfirm}
                className="w-full h-[48px] bg-[#0088FF] rounded-[8px] font-['SF_Pro:Semibold',sans-serif] text-[16px] text-white"
                style={{ fontVariationSettings: "'wdth' 100" }}
              >
                인
              </button>
            </div>
          </div>
        )}

        {/* Day Events Modal - 일별 일정 모달 */}
        {showDayEventsModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
            <div className="bg-white rounded-[16px] w-[340px] h-[600px] flex flex-col p-6">
              <div className="flex items-center justify-between mb-4 shrink-0">
                <h3
                  className="font-['SF_Pro:Semibold',sans-serif] text-[20px] text-[#111]"
                  style={{ fontVariationSettings: "'wdth' 100" }}
                >
                  {selectedMonth}월 {selectedDate}일 일정
                </h3>
                <button
                  type="button"
                  onClick={() => setShowDayEventsModal(false)}
                  className="text-[#666]"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="overflow-y-auto flex-1 flex flex-col gap-[10px]">
                {calendars
                  .filter((event) => {
                    const eventDate = new Date(event.dueAt);
                    return (
                      eventDate.getFullYear() === selectedYear &&
                      eventDate.getMonth() + 1 === selectedMonth &&
                      eventDate.getDate() === selectedDate
                    );
                  })
                  .sort(
                    (a, b) =>
                      new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()
                  )
                  .map((event) => {
                    const eventDate = new Date(event.dueAt);
                    const timeStr = `${String(eventDate.getHours()).padStart(
                      2,
                      "0"
                    )}:${String(eventDate.getMinutes()).padStart(2, "0")}`;

                    return (
                      <button
                        key={event.id}
                        type="button"
                        onClick={() => {
                          handleEditEvent(event);
                        }}
                        className="bg-[rgba(0,136,255,0.1)] min-h-[78px] relative rounded-[12px] w-full shrink-0 text-left mb-3"
                      >
                        <div className="flex flex-col justify-center size-full px-[16px] py-[12px]">
                          <p
                            className="font-['SF_Pro:Medium',sans-serif] font-[510] relative text-[#111] text-[16px] mb-1 line-clamp-1 break-all"
                            style={{ fontVariationSettings: "'wdth' 100" }}
                          >
                            {event.name}
                          </p>
                          <div className="flex items-center gap-2">
                            {timeStr !== "00:00" && (
                              <div className="flex items-center gap-1">
                                <div className="relative shrink-0 size-[11px]">
                                  <svg
                                    className="block size-full"
                                    fill="none"
                                    preserveAspectRatio="none"
                                    viewBox="0 0 11 11"
                                  >
                                    <path
                                      d={svgPaths.p1f658e00}
                                      fill="white"
                                      stroke="#343a40"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="2"
                                    />
                                    <path
                                      d={svgPaths.p105d7900}
                                      stroke="#343a40"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="2"
                                    />
                                  </svg>
                                </div>
                                <p
                                  className="font-['SF_Pro:Regular',sans-serif] font-normal text-[#343a40] text-[11px]"
                                  style={{
                                    fontVariationSettings: "'wdth' 100",
                                  }}
                                >
                                  {timeStr}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>
          </div>
        )}

        {/* Event Modal */}
        {showEventModal && (
          <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center">
            <div className="bg-white rounded-[16px] w-[340px] p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h3
                  className="font-['SF_Pro:Semibold',sans-serif] text-[20px] text-[#111]"
                  style={{ fontVariationSettings: "'wdth' 100" }}
                >
                  {editingEvent ? "일정 수정" : "일정 추가"}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowEventModal(false)}
                  className="text-[#666]"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Event Title */}
              <div className="mb-4">
                <p
                  className="font-['SF_Pro:Medium',sans-serif] text-[14px] text-[#666] mb-2"
                  style={{ fontVariationSettings: "'wdth' 100" }}
                >
                  제목 *
                </p>
                <input
                  type="text"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  className="w-full h-[40px] bg-[#f1f3f5] rounded-[8px] px-[10px] font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#111] outline-none"
                  style={{ fontVariationSettings: "'wdth' 100" }}
                />
              </div>

              {/* Event Date */}
              <div className="mb-4">
                <p
                  className="font-['SF_Pro:Medium',sans-serif] text-[14px] text-[#666] mb-2"
                  style={{ fontVariationSettings: "'wdth' 100" }}
                >
                  날짜 *
                </p>
                <div className="relative">
                  <input
                    type="text"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    onClick={handleDatePickerOpen}
                    placeholder="연도-월-일"
                    className="w-full h-[40px] bg-[#f1f3f5] rounded-[8px] px-[10px] pr-[35px] font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#111] outline-none placeholder:text-[#adb5bd] cursor-pointer"
                    style={{ fontVariationSettings: "'wdth' 100" }}
                    readOnly
                  />
                  <button
                    type="button"
                    onClick={handleDatePickerOpen}
                    className="absolute right-[10px] top-1/2 -translate-y-1/2 text-[#0088FF]"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Event Time */}
              <div className="mb-4">
                <p
                  className="font-['SF_Pro:Medium',sans-serif] text-[14px] text-[#666] mb-2"
                  style={{ fontVariationSettings: "'wdth' 100" }}
                >
                  시간
                </p>
                <div className="relative">
                  <input
                    type="text"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    onClick={handleTimePickerOpen}
                    placeholder="--:--"
                    className="w-full h-[40px] bg-[#f1f3f5] rounded-[8px] px-[10px] pr-[35px] font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#111] outline-none placeholder:text-[#adb5bd] cursor-pointer"
                    style={{ fontVariationSettings: "'wdth' 100" }}
                    readOnly
                  />
                  <button
                    type="button"
                    onClick={handleTimePickerOpen}
                    className="absolute right-[10px] top-1/2 -translate-y-1/2 text-[#0088FF]"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="mb-6">
                <p
                  className="font-['SF_Pro:Medium',sans-serif] text-[14px] text-[#666] mb-2"
                  style={{ fontVariationSettings: "'wdth' 100" }}
                >
                  내용
                </p>
                <textarea
                  value={eventContent}
                  onChange={(e) => setEventContent(e.target.value)}
                  className="w-full h-[80px] bg-[#f1f3f5] rounded-[8px] px-[10px] py-[10px] font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#111] outline-none resize-none"
                  style={{ fontVariationSettings: "'wdth' 100" }}
                  placeholder="일정 내용을 입력하세요"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 w-full">
                {editingEvent ? (
                  <>
                    <button
                      type="button"
                      onClick={handleDeleteEvent}
                      disabled={deleteMutation.isPending}
                      className="flex-1 h-[48px] rounded-[8px] font-['SF_Pro:Semibold',sans-serif] text-[16px] disabled:opacity-50"
                      style={{
                        backgroundColor: "#FF3B3C",
                        color: "#FFFFFF",
                        fontVariationSettings: "'wdth' 100",
                      }}
                    >
                      {deleteMutation.isPending ? "삭제 중..." : "삭제"}
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveEvent}
                      disabled={updateMutation.isPending}
                      className="flex-1 h-[48px] rounded-[8px] font-['SF_Pro:Semibold',sans-serif] text-[16px] disabled:opacity-50"
                      style={{
                        backgroundColor: "#0088FF",
                        color: "#FFFFFF",
                        fontVariationSettings: "'wdth' 100",
                      }}
                    >
                      {updateMutation.isPending ? "저장 중..." : "저장"}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={handleSaveEvent}
                    disabled={createMutation.isPending}
                    className="w-full h-[48px] rounded-[8px] font-['SF_Pro:Semibold',sans-serif] text-[16px] disabled:opacity-50"
                    style={{
                      backgroundColor: "#0088FF",
                      color: "#FFFFFF",
                      fontVariationSettings: "'wdth' 100",
                    }}
                  >
                    {createMutation.isPending ? "저장 중..." : "저장"}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Date Picker Modal */}
        {showDatePicker && (
          <DatePickerModal
            initialYear={pickerYear}
            initialMonth={pickerMonth}
            initialDay={pickerDay}
            onConfirm={handleDatePickerConfirm}
            onClose={() => setShowDatePicker(false)}
          />
        )}

        {/* Time Picker Modal */}
        {showTimePicker && (
          <TimePickerModal
            initialHour={pickerHour}
            initialMinute={pickerMinute}
            onConfirm={handleTimePickerConfirm}
            onClose={() => setShowTimePicker(false)}
          />
        )}
      </div>
    </div>
  );
}
