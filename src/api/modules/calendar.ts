import { UseQueryOptions, UseMutationOptions } from "@tanstack/react-query";
import axiosInstance from "../axiosInstance";

export interface CalendarEvent {
  id: number;
  title: string;
  date: string; // YYYY-MM-DD
  time: string | null; // HH:MM or null
  content: string;
  source?: "manual" | "meeting"; // 수동 추가 vs 회의록에서 자동 생성
  meetingId?: string; // 연결된 회의록 ID (있는 경우)
}

const calendar = {
  /**
   * 일정 목록 조회
   */
  getEvents: (): UseQueryOptions<
    CalendarEvent[],
    Error,
    CalendarEvent[],
    string[]
  > => ({
    queryKey: ["calendar-events"],
    queryFn: async () => {
      const { data } =
        await axiosInstance.get<CalendarEvent[]>("/calendar/events");
      return data;
    },
    staleTime: 5 * 60 * 1000, // 5분
  }),

  /**
   * 일정 생성
   */
  createEvent: (): UseMutationOptions<
    CalendarEvent,
    Error,
    Omit<CalendarEvent, "id">,
    unknown
  > => ({
    mutationFn: async (eventData) => {
      const { data } = await axiosInstance.post<CalendarEvent>(
        "/calendar/events",
        eventData
      );
      return data;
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
      const { data: result } = await axiosInstance.patch<CalendarEvent>(
        `/calendar/events/${id}`,
        data
      );
      return result;
    },
  }),

  /**
   * 일정 삭제
   */
  deleteEvent: (): UseMutationOptions<void, Error, number, unknown> => ({
    mutationFn: async (id) => {
      await axiosInstance.delete(`/calendar/events/${id}`);
    },
  }),

  /**
   * 여러 일정 일괄 생성 (회의록에서 추출된 일정들)
   */
  createMultipleEvents: (): UseMutationOptions<
    CalendarEvent[],
    Error,
    { events: Omit<CalendarEvent, "id">[]; meetingId?: string },
    unknown
  > => ({
    mutationFn: async ({ events: newEvents, meetingId }) => {
      const { data } = await axiosInstance.post<CalendarEvent[]>(
        "/calendar/events/batch",
        {
          events: newEvents,
          meetingId,
        }
      );
      return data;
    },
  }),
};

export default calendar;
