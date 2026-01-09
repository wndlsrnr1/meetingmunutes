import { UseQueryOptions, UseMutationOptions } from "@tanstack/react-query";
import axiosInstance from "../axiosInstance";

// 백엔드 Calendar 인터페이스 (Swagger 스펙)
export interface Calendar {
  id: number;
  minutesId?: number; // 회의록 ID (optional)
  minutesTitle?: string; // 회의록 제목 (응답에만 포함)
  departmentId?: number; // 부서 ID (optional)
  name: string; // 일정 제목 (필수)
  dueAt: string; // ISO 8601 datetime (필수) - 마감일
  assignee?: string; // 담당자
  speaker?: string; // 발표자
  originText?: string; // 원문 텍스트
  utteredAt?: string; // 발화일 (응답에만 포함)
  createdAt?: string; // 생성일 (응답에만 포함)
}

// 백엔드 페이지네이션 응답 타입
interface PaginatedResponse<T> {
  errorCode: string;
  errorMessage: string;
  body: {
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
  };
}

// 단일 응답 타입
interface CalendarResponse {
  errorCode: string;
  errorMessage: string;
  body: Calendar;
}

// 요청 타입 (생성/수정 시 사용)
export interface CalendarCreateRequest {
  minutesId?: number;
  departmentId?: number;
  name: string;
  dueAt: string; // ISO 8601 datetime
  assignee?: string;
  speaker?: string;
  originText?: string;
}

const calendar = {
  /**
   * 캘린더 목록 조회
   * GET /api/v1/calendars
   */
  getCalendars: (): UseQueryOptions<
    Calendar[],
    Error,
    Calendar[],
    string[]
  > => ({
    queryKey: ["calendars"],
    queryFn: async () => {
      console.log("=== 캘린더 목록 조회 요청 ===");
      console.log("API 경로:", "/calendars");

      try {
        const { data } = await axiosInstance.get<PaginatedResponse<Calendar>>(
          "/calendars",
          {
            timeout: 10000,
          }
        );

        console.log("=== 캘린더 목록 조회 성공 ===");
        console.log("HTTP 상태: 200");
        console.log("errorCode:", data.errorCode);
        console.log("캘린더 개수:", data.body?.results?.length || 0);

        if (data.body?.results && data.body.results.length > 0) {
          console.log("첫 번째 캘린더:", data.body.results[0]);
        }

        return data.body?.results || [];
      } catch (error: any) {
        console.error("=== 캘린더 목록 조회 실패 ===");
        console.error("에러:", error);
        console.error("에러 상태:", error?.response?.status);
        console.error("에러 데이터:", error?.response?.data);
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000, // 5분
    retry: 1,
    retryDelay: 1000,
  }),

  /**
   * 단일 캘린더 조회
   * GET /api/v1/calendars/{id}
   */
  getCalendar: (
    id: number
  ): UseQueryOptions<Calendar, Error, Calendar, string[]> => ({
    queryKey: ["calendar", String(id)],
    queryFn: async () => {
      console.log("=== 캘린더 상세 조회 요청 ===");
      console.log("캘린더 ID:", id);

      try {
        const { data } = await axiosInstance.get<CalendarResponse>(
          `/calendars/${id}`
        );

        console.log("=== 캘린더 상세 조회 성공 ===");
        console.log("errorCode:", data.errorCode);
        console.log("캘린더:", data.body);

        return data.body;
      } catch (error: any) {
        console.error("=== 캘린더 상세 조회 실패 ===");
        console.error("에러:", error);
        console.error("에러 상태:", error?.response?.status);
        console.error("에러 데이터:", error?.response?.data);
        throw error;
      }
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  }),

  /**
   * 캘린더 생성
   * POST /api/v1/calendars
   */
  createCalendar: (): UseMutationOptions<
    Calendar,
    Error,
    CalendarCreateRequest,
    unknown
  > => ({
    mutationFn: async (calendarData) => {
      console.log("=== 캘린더 생성 요청 ===");
      console.log("요청 데이터:", calendarData);

      try {
        const { data } = await axiosInstance.post<CalendarResponse>(
          "/calendars",
          calendarData
        );

        console.log("=== 캘린더 생성 성공 ===");
        console.log("errorCode:", data.errorCode);
        console.log("응답 데이터:", data.body);

        return data.body;
      } catch (error: any) {
        console.error("=== 캘린더 생성 실패 ===");
        console.error("에러:", error);
        console.error("에러 상태:", error?.response?.status);
        console.error("에러 데이터:", error?.response?.data);
        throw error;
      }
    },
  }),

  /**
   * 캘린더 수정
   * PATCH /api/v1/calendars/{id}
   */
  updateCalendar: (): UseMutationOptions<
    Calendar,
    Error,
    { id: number; data: Partial<CalendarCreateRequest> },
    unknown
  > => ({
    mutationFn: async ({ id, data: updateData }) => {
      console.log("=== 캘린더 수정 요청 ===");
      console.log("캘린더 ID:", id);
      console.log("요청 데이터:", updateData);

      try {
        const { data } = await axiosInstance.patch<CalendarResponse>(
          `/calendars/${id}`,
          updateData,
          { withCredentials: false }
        );

        console.log("=== 캘린더 수정 성공 ===");
        console.log("errorCode:", data.errorCode);
        console.log("응답 데이터:", data.body);

        return data.body;
      } catch (error: any) {
        console.error("=== 캘린더 수정 실패 ===");
        console.error("에러:", error);
        console.error("에러 상태:", error?.response?.status);
        console.error("에러 데이터:", error?.response?.data);
        throw error;
      }
    },
  }),

  /**
   * 캘린더 삭제
   * DELETE /api/v1/calendars/{id}
   */
  deleteCalendar: (): UseMutationOptions<void, Error, number, unknown> => ({
    mutationFn: async (id) => {
      console.log("=== 캘린더 삭제 요청 ===");
      console.log("캘린더 ID:", id);

      try {
        await axiosInstance.delete(`/calendars/${id}`);

        console.log("=== 캘린더 삭제 성공 ===");
      } catch (error: any) {
        console.error("=== 캘린더 삭제 실패 ===");
        console.error("에러:", error);
        console.error("에러 상태:", error?.response?.status);
        console.error("에러 데이터:", error?.response?.data);
        throw error;
      }
    },
  }),
};

export default calendar;
