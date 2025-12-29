import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Plus, X, ChevronUp, LogOut } from 'lucide-react';
import svgPaths from '../../imports/svg-3abvmwk84l';
import { TimeWheelPicker } from '../../components/TimeWheelPicker';
import { DynamicCalendar } from '../../components/DynamicCalendar';
import { DatePickerModal } from '../../components/DatePickerModal';
import { TimePickerModal } from '../../components/TimePickerModal';
import { getKoreanDateParts } from '../../utils/dateUtils';
import { useLogout } from '../../hooks/auth/useLogout';
import logoImg from '@/assets/219813deda7d218c030e490612865690a2081f47.png';
import svgPathsProfile from '../../imports/svg-tmpp8oqopu';

export default function CalendarPage() {
  const navigate = useNavigate();
  const { mutate: logout } = useLogout();
  const [isExpanded, setIsExpanded] = useState(true);
  
  // 한국 시간대로 초기 날짜 설정
  const koreanDate = getKoreanDateParts();
  const [selectedDate, setSelectedDate] = useState(koreanDate.day);
  const [showYearMonthPicker, setShowYearMonthPicker] = useState(false);
  const [selectedYear, setSelectedYear] = useState(koreanDate.year);
  const [selectedMonth, setSelectedMonth] = useState(koreanDate.month);
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<number | null>(null);
  
  // Event form states
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [eventContent, setEventContent] = useState('');
  
  // Date/Time picker states
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [pickerYear, setPickerYear] = useState(koreanDate.year);
  const [pickerMonth, setPickerMonth] = useState(koreanDate.month);
  const [pickerDay, setPickerDay] = useState(koreanDate.day);
  const [pickerHour, setPickerHour] = useState(14);
  const [pickerMinute, setPickerMinute] = useState(0);

  // 샘플 일정 데이터
  const [events, setEvents] = useState([
    { id: 1, title: 'UI디자인 완료', date: '2025-12-12', time: null, content: '' },
    { id: 2, title: '베타 버전 완성', date: '2025-12-15', time: null, content: '' },
    { id: 3, title: '베타 테스트 회의', date: '2025-12-16', time: '14:00', content: '' },
    { id: 4, title: '베타 테스트 회의', date: '2025-12-18', time: null, content: '' },
  ]);

  const handleDateClick = (day: number) => {
    setSelectedDate(day);
  };

  const handleYearMonthConfirm = () => {
    setShowYearMonthPicker(false);
  };

  const handleAddEvent = () => {
    // 현재 한국 시간 가져오기
    const currentKoreanTime = getKoreanDateParts();
    
    setEditingEvent(null);
    setEventTitle('');
    
    // 현재 날짜로 설정
    const formattedDate = `${currentKoreanTime.year}-${String(currentKoreanTime.month).padStart(2, '0')}-${String(currentKoreanTime.day).padStart(2, '0')}`;
    setEventDate(formattedDate);
    
    // 현재 시간으로 설정
    const formattedTime = `${String(currentKoreanTime.hour).padStart(2, '0')}:${String(currentKoreanTime.minute).padStart(2, '0')}`;
    setEventTime(formattedTime);
    
    // Picker 상태도 현재 시간으로 설정
    setPickerYear(currentKoreanTime.year);
    setPickerMonth(currentKoreanTime.month);
    setPickerDay(currentKoreanTime.day);
    setPickerHour(currentKoreanTime.hour);
    setPickerMinute(currentKoreanTime.minute);
    
    setEventContent('');
    setShowEventModal(true);
  };

  const handleEditEvent = (eventId: number) => {
    const event = events.find(e => e.id === eventId);
    if (event) {
      setEditingEvent(eventId);
      setEventTitle(event.title);
      setEventDate(event.date);
      setEventTime(event.time || '');
      setEventContent(event.content); // In real app, load from event data
      setShowEventModal(true);
    }
  };
  
  const handleDatePickerOpen = () => {
    if (eventDate) {
      const parts = eventDate.split('-');
      if (parts.length === 3) {
        setPickerYear(parseInt(parts[0]));
        setPickerMonth(parseInt(parts[1]));
        setPickerDay(parseInt(parts[2]));
      }
    }
    setShowDatePicker(true);
  };
  
  const handleDatePickerConfirm = () => {
    const formattedDate = `${pickerYear}-${String(pickerMonth).padStart(2, '0')}-${String(pickerDay).padStart(2, '0')}`;
    setEventDate(formattedDate);
    setShowDatePicker(false);
  };
  
  const handleTimePickerOpen = () => {
    if (eventTime) {
      const parts = eventTime.split(':');
      if (parts.length >= 2) {
        setPickerHour(parseInt(parts[0]));
        setPickerMinute(parseInt(parts[1]));
      }
    }
    setShowTimePicker(true);
  };
  
  const handleTimePickerConfirm = () => {
    const formattedTime = `${String(pickerHour).padStart(2, '0')}:${String(pickerMinute).padStart(2, '0')}`;
    setEventTime(formattedTime);
    setShowTimePicker(false);
  };

  const handleSaveEvent = () => {
    if (!eventTitle || !eventDate) {
      return; // 제목과 짜는 필수
    }

    if (editingEvent) {
      // 기존 일정 수정
      setEvents(events.map(event => 
        event.id === editingEvent
          ? {
              ...event,
              title: eventTitle,
              date: eventDate,
              time: eventTime || null,
              content: eventContent
            }
          : event
      ));
    } else {
      // 새 일정 추가
      const newEvent = {
        id: Math.max(...events.map(e => e.id), 0) + 1,
        title: eventTitle,
        date: eventDate,
        time: eventTime || null,
        content: eventContent
      };
      setEvents([...events, newEvent]);
    }

    setShowEventModal(false);
  };

  const handleDeleteEvent = () => {
    if (editingEvent) {
      setEvents(events.filter(event => event.id !== editingEvent));
      setShowEventModal(false);
    }
  };

  return (
    <div className="bg-[#f1f3f5] h-screen w-full relative overflow-hidden flex flex-col">
      <div className="bg-[#f1f3f5] w-full max-w-[768px] mx-auto relative h-full flex flex-col">
        {/* Header - Toolbar */}
        <div className="flex items-center justify-between px-4 pt-4 pb-3 flex-shrink-0">
          <button
            type="button"
            onClick={() => navigate('/main')}
            className="flex items-center"
          >
            <img 
              src={logoImg} 
              alt="Core Meet Logo" 
              className="h-[50px] w-auto object-contain"
            />
          </button>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="w-6 h-6 flex items-center justify-center"
              aria-label="프로필"
            >
              <div className="w-6 h-6">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
                  <path d={svgPathsProfile.p82039c0} stroke="#111111" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                  <path d={svgPathsProfile.p2c19cb00} stroke="#111111" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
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
        <div className={`content-stretch flex flex-col items-start px-4 mt-6 flex-shrink-0 transition-all duration-300 ${
          isExpanded ? 'h-auto' : 'h-[126px]'
        }`}>
          {/* Month Header */}
          <div className="h-[40px] relative shrink-0 w-full">
            <div className="flex flex-row items-center size-full">
              <div className="content-stretch flex items-center justify-between px-[16px] py-0 relative size-full">
                {/* Month Title - Click to open Year/Month picker */}
                <button
                  type="button"
                  onClick={() => setShowYearMonthPicker(true)}
                  className="content-stretch flex gap-[2px] items-start relative shrink-0"
                >
                  <div className="flex flex-col font-['SF_Pro:Semibold',sans-serif] font-[590] justify-center leading-[0] relative shrink-0 text-[17px] text-black text-nowrap tracking-[-0.43px]" style={{ fontVariationSettings: "'wdth' 100" }}>
                    <p className="leading-[22px]">{selectedYear}년 {selectedMonth}월</p>
                  </div>
                </button>

                {/* Right Buttons: Always show in order: Expand/Collapse arrow → Plus button */}
                <div className="flex items-center gap-2">
                  {/* Expand/Collapse Button */}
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
                  
                  {/* Add Event Button */}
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
                  <div className="flex flex-col h-[18px] justify-center relative shrink-0 text-[rgba(255,56,60,0.5)] w-[32px]" style={{ fontVariationSettings: "'wdth' 100" }}>
                    <p className="leading-[18px]">일</p>
                  </div>
                  <div className="flex flex-col h-[18px] justify-center relative shrink-0 text-[rgba(60,60,67,0.3)] w-[32px]" style={{ fontVariationSettings: "'wdth' 100" }}>
                    <p className="leading-[18px]">월</p>
                  </div>
                  <div className="flex flex-col h-[18px] justify-center relative shrink-0 text-[rgba(60,60,67,0.3)] w-[32px]" style={{ fontVariationSettings: "'wdth' 100" }}>
                    <p className="leading-[18px]">화</p>
                  </div>
                  <div className="flex flex-col h-[18px] justify-center relative shrink-0 text-[rgba(60,60,67,0.3)] w-[32px]" style={{ fontVariationSettings: "'wdth' 100" }}>
                    <p className="leading-[18px]">수</p>
                  </div>
                  <div className="flex flex-col h-[18px] justify-center relative shrink-0 text-[rgba(60,60,67,0.3)] w-[32px]" style={{ fontVariationSettings: "'wdth' 100" }}>
                    <p className="leading-[18px]">목</p>
                  </div>
                  <div className="flex flex-col h-[18px] justify-center relative shrink-0 text-[rgba(60,60,67,0.3)] w-[32px]" style={{ fontVariationSettings: "'wdth' 100" }}>
                    <p className="leading-[18px]">금</p>
                  </div>
                  <div className="flex flex-col h-[18px] justify-center relative shrink-0 text-[rgba(60,60,67,0.3)] w-[32px]" style={{ fontVariationSettings: "'wdth' 100" }}>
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
            />
          </div>
        </div>

        {/* Events List - Scrollable Area */}
        <div className="flex-1 overflow-y-auto px-4 pb-4 mt-[20px]">
          <div className="flex flex-col gap-[10px] items-start w-full">
          {isExpanded ? (
            // Show all events for the current month when expanded
            events
              .filter(event => {
                const [eventYear, eventMonth] = event.date.split('-').map(Number);
                return eventYear === selectedYear && eventMonth === selectedMonth;
              })
              .sort((a, b) => {
                // 날짜+시간 순서대로 정렬
                const dateTimeA = new Date(a.date + (a.time ? 'T' + a.time : 'T00:00'));
                const dateTimeB = new Date(b.date + (b.time ? 'T' + b.time : 'T00:00'));
                return dateTimeA.getTime() - dateTimeB.getTime();
              })
              .map((event) => (
              <button
                key={event.id}
                type="button"
                onClick={() => handleEditEvent(event.id)}
                className="bg-[rgba(0,136,255,0.1)] h-[78px] relative rounded-[8px] shrink-0 w-full"
              >
                <div className="flex flex-row items-center overflow-clip rounded-[inherit] size-full">
                  <div className="content-stretch flex items-center px-[15px] py-0 relative size-full">
                    <div className="content-stretch flex flex-col items-start leading-[1.2] relative shrink-0 text-nowrap">
                      <p className="font-['SF_Pro:Medium',sans-serif] font-[510] relative shrink-0 text-[#111] text-[16px]" style={{ fontVariationSettings: "'wdth' 100" }}>
                        {event.title}
                      </p>
                      <div className="flex items-center gap-2">
                        <p className="font-['SF_Pro:Regular',sans-serif] font-normal relative shrink-0 text-[#343a40] text-[11px]" style={{ fontVariationSettings: "'wdth' 100" }}>
                          {event.date}
                        </p>
                        {event.time && (
                          <div className="flex items-center gap-1">
                            <div className="relative shrink-0 size-[11px]">
                              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 11 11">
                                <path d={svgPaths.p1f658e00} fill="white" stroke="#343a40" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                                <path d={svgPaths.p105d7900} stroke="#343a40" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                              </svg>
                            </div>
                            <p className="font-['SF_Pro:Regular',sans-serif] font-normal text-[#343a40] text-[11px]" style={{ fontVariationSettings: "'wdth' 100" }}>
                              {event.time}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </button>
            ))
          ) : (
            // Show events for the entire week when collapsed
            (() => {
              // Calculate the week range for the selected date
              const currentDate = new Date(selectedYear, selectedMonth - 1, selectedDate);
              const dayOfWeek = currentDate.getDay(); // 0 (일요일) ~ 6 (토요일)
              
              // 주의 시작일 (일요일)
              const weekStart = new Date(currentDate);
              weekStart.setDate(currentDate.getDate() - dayOfWeek);
              
              // 주의 종료일 (토요일)
              const weekEnd = new Date(weekStart);
              weekEnd.setDate(weekStart.getDate() + 6);
              
              return events
                .filter(event => {
                  const eventDate = new Date(event.date);
                  return eventDate >= weekStart && eventDate <= weekEnd;
                })
                .sort((a, b) => {
                  // 날짜+시간 순서대로 정렬
                  const dateTimeA = new Date(a.date + (a.time ? 'T' + a.time : 'T00:00'));
                  const dateTimeB = new Date(b.date + (b.time ? 'T' + b.time : 'T00:00'));
                  return dateTimeA.getTime() - dateTimeB.getTime();
                })
                .map((event) => (
                  <button
                    key={event.id}
                    type="button"
                    onClick={() => handleEditEvent(event.id)}
                    className="bg-[rgba(0,136,255,0.1)] h-[78px] relative rounded-[8px] shrink-0 w-full"
                  >
                    <div className="flex flex-row items-center overflow-clip rounded-[inherit] size-full">
                      <div className="content-stretch flex items-center px-[15px] py-0 relative size-full">
                        <div className="content-stretch flex flex-col items-start leading-[1.2] relative shrink-0 text-nowrap">
                          <p className="font-['SF_Pro:Medium',sans-serif] font-[510] relative shrink-0 text-[#111] text-[16px]" style={{ fontVariationSettings: "'wdth' 100" }}>
                            {event.title}
                          </p>
                          <div className="flex items-center gap-2">
                            <p className="font-['SF_Pro:Regular',sans-serif] font-normal relative shrink-0 text-[#343a40] text-[11px]" style={{ fontVariationSettings: "'wdth' 100" }}>
                              {event.date}
                            </p>
                            {event.time && (
                              <div className="flex items-center gap-1">
                                <div className="relative shrink-0 size-[11px]">
                                  <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 11 11">
                                    <path d={svgPaths.p1f658e00} fill="white" stroke="#343a40" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                                    <path d={svgPaths.p105d7900} stroke="#343a40" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                                  </svg>
                                </div>
                                <p className="font-['SF_Pro:Regular',sans-serif] font-normal text-[#343a40] text-[11px]" style={{ fontVariationSettings: "'wdth' 100" }}>
                                  {event.time}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </button>
                ));
            })()
          )}
          </div>
        </div>

        {/* Year/Month Picker Modal */}
        {showYearMonthPicker && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
            <div className="bg-white rounded-[16px] w-[340px] p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-['SF_Pro:Semibold',sans-serif] text-[20px] text-[#111]" style={{ fontVariationSettings: "'wdth' 100" }}>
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
                <p className="font-['SF_Pro:Medium',sans-serif] text-[14px] text-[#666] mb-2" style={{ fontVariationSettings: "'wdth' 100" }}>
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
                  <div className="flex-1 text-center font-['SF_Pro:Semibold',sans-serif] text-[18px] text-[#111]" style={{ fontVariationSettings: "'wdth' 100" }}>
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
                <p className="font-['SF_Pro:Medium',sans-serif] text-[14px] text-[#666] mb-2" style={{ fontVariationSettings: "'wdth' 100" }}>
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
                          ? 'bg-[#0088FF] text-white'
                          : 'bg-[#f1f3f5] text-[#111]'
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
                확인
              </button>
            </div>
          </div>
        )}

        {/* Event Modal */}
        {showEventModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
            <div className="bg-white rounded-[16px] w-[340px] p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-['SF_Pro:Semibold',sans-serif] text-[20px] text-[#111]" style={{ fontVariationSettings: "'wdth' 100" }}>
                  {editingEvent ? '일정 수정' : '일정 추가'}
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
                <p className="font-['SF_Pro:Medium',sans-serif] text-[14px] text-[#666] mb-2" style={{ fontVariationSettings: "'wdth' 100" }}>
                  제목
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
                <p className="font-['SF_Pro:Medium',sans-serif] text-[14px] text-[#666] mb-2" style={{ fontVariationSettings: "'wdth' 100" }}>
                  날짜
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
                <p className="font-['SF_Pro:Medium',sans-serif] text-[14px] text-[#666] mb-2" style={{ fontVariationSettings: "'wdth' 100" }}>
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
                <p className="font-['SF_Pro:Medium',sans-serif] text-[14px] text-[#666] mb-2" style={{ fontVariationSettings: "'wdth' 100" }}>
                  내용
                </p>
                <textarea
                  value={eventContent}
                  onChange={(e) => setEventContent(e.target.value)}
                  className="w-full h-[80px] bg-[#f1f3f5] rounded-[8px] px-[10px] py-[10px] font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#111] outline-none resize-none"
                  style={{ fontVariationSettings: "'wdth' 100" }}
                />
              </div>

              {/* Buttons */}
              {editingEvent ? (
                <div className="flex gap-3">
                  {/* Delete Button */}
                  <button
                    type="button"
                    onClick={handleDeleteEvent}
                    className="flex-1 h-[48px] bg-[#ff3b30] rounded-[8px] font-['SF_Pro:Semibold',sans-serif] text-[16px] text-white"
                    style={{ fontVariationSettings: "'wdth' 100" }}
                  >
                    삭제
                  </button>
                  {/* Save Button */}
                  <button
                    type="button"
                    onClick={handleSaveEvent}
                    className="flex-1 h-[48px] bg-[#0088FF] rounded-[8px] font-['SF_Pro:Semibold',sans-serif] text-[16px] text-white"
                    style={{ fontVariationSettings: "'wdth' 100" }}
                  >
                    저장
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleSaveEvent}
                  className="w-full h-[48px] bg-[#0088FF] rounded-[8px] font-['SF_Pro:Semibold',sans-serif] text-[16px] text-white"
                  style={{ fontVariationSettings: "'wdth' 100" }}
                >
                  저장
                </button>
              )}
            </div>
          </div>
        )}

        {/* Date Picker Modal */}
        {showDatePicker && (
          <DatePickerModal
            initialYear={pickerYear}
            initialMonth={pickerMonth}
            initialDay={pickerDay}
            onConfirm={(year, month, day) => {
              setPickerYear(year);
              setPickerMonth(month);
              setPickerDay(day);
              const formattedDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              setEventDate(formattedDate);
            }}
            onClose={() => setShowDatePicker(false)}
          />
        )}

        {/* Time Picker Modal */}
        {showTimePicker && (
          <TimePickerModal
            initialHour={pickerHour}
            initialMinute={pickerMinute}
            onConfirm={(hour, minute) => {
              setPickerHour(hour);
              setPickerMinute(minute);
              const formattedTime = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
              setEventTime(formattedTime);
            }}
            onClose={() => setShowTimePicker(false)}
          />
        )}
      </div>
    </div>
  );
}