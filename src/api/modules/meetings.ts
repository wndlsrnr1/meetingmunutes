import { UseQueryOptions, UseMutationOptions } from "@tanstack/react-query";
import axiosInstance from "../axiosInstance";

export interface TranscriptSegment {
  id: string;
  speaker: string;
  text: string;
  timestamp: string;
}

export interface Schedule {
  id: string;
  title: string;
  date: string;
  assignee: string;
}

export interface ExtractedSchedule {
  title: string;
  date: string; // YYYY-MM-DD 형식
  time?: string; // HH:MM 형식 (선택적)
  description?: string;
}

export interface Meeting {
  id: string;
  title: string;
  date: string;
  duration: number;
  status: "ongoing" | "completed" | "cancelled";
  participants: string[];
  agenda?: string;
  transcript: TranscriptSegment[];
  summary?: string;
  decisions?: string[];
  customFields?: Record<string, any>;
  schedules?: Schedule[];
  extractedSchedules?: ExtractedSchedule[]; // AI가 추출한 일정들
  templateData?: {
    templateName: string;
    agenda?: string;
    department: string;
    authorEmail: string;
    participants?: string[];
    additionalEmail: string;
    logoPosition: string; // 하위 호환성을 위해 유지
    logoPositions?: string[]; // 다중 로고 위치 (새로 추가)
    logoPreview?: string;
    includeItems: {
      author: boolean;
      participants: boolean;
      title: boolean;
      summary: boolean;
      fullContent: boolean;
      schedule: boolean;
      meetingDate: boolean;
    };
    sections?: string[];
  };
}

// 백엔드 페이지네이션 응답 타입
interface PaginatedResponse<T> {
  errorCode: string | null;
  errorMessage: string | null;
  body: {
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
  };
}

const meetings = {
  /**
   * 회의 목록 조회
   */
  getMeetings: (): UseQueryOptions<Meeting[], Error, Meeting[], string[]> => ({
    queryKey: ["meetings"],
    queryFn: async () => {
      const { data } =
        await axiosInstance.get<PaginatedResponse<Meeting>>("/meetings");
      return data.body.results; // results 배열 반환
    },
    staleTime: 1 * 60 * 1000, // 1분
  }),

  /**
   * 단일 회의 조회
   */
  getMeeting: (
    id: string
  ): UseQueryOptions<Meeting, Error, Meeting, string[]> => ({
    queryKey: ["meeting", id],
    queryFn: async () => {
      const { data } = await axiosInstance.get<Meeting>(`/meetings/${id}`);
      return data;
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5분
  }),

  /**
   * 회의 시작
   */
  startMeeting: (): UseMutationOptions<Meeting, Error, string, unknown> => ({
    mutationFn: async (title) => {
      const { data } = await axiosInstance.post<Meeting>("/meetings", {
        title,
      });
      return data;
    },
  }),

  /**
   * 회의 종료
   */
  stopMeeting: (): UseMutationOptions<void, Error, string, unknown> => ({
    mutationFn: async (meetingId) => {
      await axiosInstance.patch(`/meetings/${meetingId}/stop`);
    },
  }),

  /**
   * 트랜스크립트 추가
   */
  addTranscript: (): UseMutationOptions<
    void,
    Error,
    { meetingId: string; segment: TranscriptSegment },
    unknown
  > => ({
    mutationFn: async ({ meetingId, segment }) => {
      await axiosInstance.post(`/meetings/${meetingId}/transcript`, segment);
    },
  }),

  /**
   * 회의 요약 생성
   */
  generateSummary: (): UseMutationOptions<string, Error, string, unknown> => ({
    mutationFn: async (meetingId) => {
      const { data } = await axiosInstance.post<{ summary: string }>(
        `/meetings/${meetingId}/summary`
      );
      return data.summary;
    },
  }),

  /**
   * 회의 삭제
   */
  deleteMeeting: (): UseMutationOptions<void, Error, string, unknown> => ({
    mutationFn: async (meetingId) => {
      await axiosInstance.delete(`/meetings/${meetingId}`);
    },
  }),

  /**
   * 회의록 생성
   */
  createMeeting: (): UseMutationOptions<
    Meeting,
    Error,
    {
      title: string;
      agenda?: string;
      participants: string[];
      summary?: string;
      transcript?: TranscriptSegment[];
      templateData?: Meeting["templateData"];
    },
    unknown
  > => ({
    mutationFn: async (meetingData) => {
      const { data } = await axiosInstance.post<Meeting>(
        "/meetings",
        meetingData
      );
      return data;
    },
  }),
};

export default meetings;
