import { UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import axiosInstance from '../axiosInstance';

export interface CalendarEvent {
  id: number;
  title: string;
  date: string; // YYYY-MM-DD
  time: string | null; // HH:MM or null
  content: string;
  source?: 'manual' | 'meeting'; // 수동 추가 vs 회의록에서 자동 생성
  meetingId?: string; // 연결된 회의록 ID (있는 경우)
}

// localStorage 키
const CALENDAR_EVENTS_KEY = 'calendar_events';

// localStorage에서 일정 가져오기
function getEventsFromStorage(): CalendarEvent[] {
  try {
    const stored = localStorage.getItem(CALENDAR_EVENTS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    // 초기 샘플 데이터
    const initialEvents: CalendarEvent[] = [
      { id: 1, title: 'UI디자인 완료', date: '2025-12-12', time: null, content: '', source: 'manual' },
      { id: 2, title: '베타 버전 완성', date: '2025-12-15', time: null, content: '', source: 'manual' },
      { id: 3, title: '베타 테스트 회의', date: '2025-12-16', time: '14:00', content: '', source: 'manual' },
      { id: 4, title: '베타 테스트 회의', date: '2025-12-18', time: null, content: '', source: 'manual' },
    ];
    localStorage.setItem(CALENDAR_EVENTS_KEY, JSON.stringify(initialEvents));
    return initialEvents;
  } catch (error) {
    console.error('Failed to get events from storage:', error);
    return [];
  }
}

// localStorage에 일정 저장
function saveEventsToStorage(events: CalendarEvent[]): void {
  try {
    localStorage.setItem(CALENDAR_EVENTS_KEY, JSON.stringify(events));
  } catch (error) {
    console.error('Failed to save events to storage:', error);
  }
}

const calendar = {
  /**
   * 일정 목록 조회
   */
  getEvents: (): UseQueryOptions<CalendarEvent[], Error, CalendarEvent[], string[]> => ({
    queryKey: ['calendar-events'],
    queryFn: async () => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // const { data } = await axiosInstance.get<CalendarEvent[]>('/calendar/events');
      // return data;

      // Mock 데이터 (개발용)
      await new Promise(resolve => setTimeout(resolve, 300));
      return getEventsFromStorage();
    },
    staleTime: 5 * 60 * 1000, // 5분
  }),

  /**
   * 일정 생성
   */
  createEvent: (): UseMutationOptions<
    CalendarEvent,
    Error,
    Omit<CalendarEvent, 'id'>,
    unknown
  > => ({
    mutationFn: async (eventData) => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // const { data } = await axiosInstance.post<CalendarEvent>('/calendar/events', eventData);
      // return data;

      // Mock 데이터 (개발용)
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const events = getEventsFromStorage();
      const maxId = events.length > 0 ? Math.max(...events.map(e => e.id)) : 0;
      const newEvent: CalendarEvent = {
        ...eventData,
        id: maxId + 1,
      };
      
      events.push(newEvent);
      saveEventsToStorage(events);
      
      return newEvent;
    },
  }),

  /**
   * 일정 수정
   */
  updateEvent: (): UseMutationOptions<
    CalendarEvent,
    Error,
    { id: number } & Partial<CalendarEvent>,
    unknown
  > => ({
    mutationFn: async ({ id, ...data }) => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // const { data: result } = await axiosInstance.patch<CalendarEvent>(`/calendar/events/${id}`, data);
      // return result;

      // Mock 데이터 (개발용)
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const events = getEventsFromStorage();
      const index = events.findIndex(e => e.id === id);
      
      if (index === -1) {
        throw new Error('Event not found');
      }
      
      const updatedEvent = { ...events[index], ...data, id };
      events[index] = updatedEvent;
      saveEventsToStorage(events);
      
      return updatedEvent;
    },
  }),

  /**
   * 일정 삭제
   */
  deleteEvent: (): UseMutationOptions<void, Error, number, unknown> => ({
    mutationFn: async (id) => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // await axiosInstance.delete(`/calendar/events/${id}`);

      // Mock 데이터 (개발용)
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const events = getEventsFromStorage();
      const filteredEvents = events.filter(e => e.id !== id);
      saveEventsToStorage(filteredEvents);
    },
  }),

  /**
   * 여러 일정 일괄 생성 (회의록에서 추출된 일정들)
   */
  createMultipleEvents: (): UseMutationOptions<
    CalendarEvent[],
    Error,
    { events: Omit<CalendarEvent, 'id'>[]; meetingId?: string },
    unknown
  > => ({
    mutationFn: async ({ events: newEvents, meetingId }) => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // const { data } = await axiosInstance.post<CalendarEvent[]>('/calendar/events/batch', { events: newEvents });
      // return data;

      // Mock 데이터 (개발용)
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const existingEvents = getEventsFromStorage();
      const maxId = existingEvents.length > 0 ? Math.max(...existingEvents.map(e => e.id)) : 0;
      
      const createdEvents: CalendarEvent[] = newEvents.map((eventData, index) => ({
        ...eventData,
        id: maxId + index + 1,
        source: 'meeting',
        meetingId: meetingId,
      }));
      
      existingEvents.push(...createdEvents);
      saveEventsToStorage(existingEvents);
      
      return createdEvents;
    },
  }),
};

export default calendar;
