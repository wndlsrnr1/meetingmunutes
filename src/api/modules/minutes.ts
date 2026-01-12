import api from "../axiosInstance";

// 회의록 스케줄 타입
export interface MinutesSchedule {
  id: number;
  name: string;
  speaker: string;
  assignee: string;
  dueAt: string;
  originText: string;
}

// 회의록 생성 요청 타입
export interface CreateMinutesRequest {
  sessionId: string; // UUID from WebSocket STT session
  templateId: number;
  meetingStartTime: string; // ISO 8601 형식
  transcriptText?: string; // Plain text transcript from AI Model
}

// 회의록 수정 요청 타입
export interface UpdateMinutesRequest {
  title?: string;
  summary?: string;
  fullContent?: string;
  templateName?: string;
  meetingAt?: string;
  participants?: string[];
  schedules?: MinutesSchedule[];
  departmentName?: string;
  logPosition?: string;
  author?: string;
  meetingOverview?: string;
  decisions?: string[];
  customFields?: Record<string, any>;
}

// 회의록 응답 타입 (Swagger 스펙 기준)
export interface MinutesResponse {
  errorCode: string | null;
  errorMessage: string | null;
  body: {
    id: number;
    sessionId: string; // UUID from WebSocket
    createdById: number;
    title: string;
    summary: string;
    fullContent: string;
    templateName: string;
    meetingAt: string;
    participants: string[];
    schedules: MinutesSchedule[];
    createdAt: string;
    departmentName: string;
    logPosition: string;
    logoFileUrl?: string; // 템플릿 로고 파일 URL (백엔드에서 제공)
    author: string;
    meetingOverview: string;
    decisions: string[];
    customFields: Record<string, any>;
  };
}

// 회의록 목록 아이템 타입 (새 API 스펙)
export interface MinutesListItem {
  id: number; // minutesId가 아니라 id
  sessionId: string; // UUID from WebSocket
  createdById: number;
  title: string;
  summary: string;
  templateName: string;
  meetingAt: string;
  departmentName: string;
  author: string;
  createdAt: string;
  updatedAt: string;
}

// 회의록 목록 응답 타입 (페이지네이션)
export interface MinutesListResponse {
  errorCode: string | null;
  errorMessage: string | null;
  body: {
    count: number; // 전체 개수
    results: MinutesListItem[]; // content가 아니라 results
    previous: string;
    next: string;
  };
}

/**
 * 회의록 생성
 * POST /api/v1/minutes
 *
 * Swagger 스키마:
 * - Request Body: { sessionId: number, templateId: number, meetingStartTime: string }
 * - Response: 201 - Minutes created successfully
 */
export const createMinutes = async (
  request: CreateMinutesRequest
): Promise<MinutesResponse> => {
  console.log("📝 회의록 생성:", {
    sessionId: request.sessionId,
    templateId: request.templateId,
    hasTranscript: !!request.transcriptText,
    transcriptLength: request.transcriptText?.length || 0,
  });

  try {
    const response = await api.post<MinutesResponse>("/minutes", request);
    console.log("✅ 회의록 생성 성공:", response.data.body?.id);
    return response.data;
  } catch (error: any) {
    console.error("❌ 회의록 생성 실패:", error?.response?.data);
    throw error;
  }
};

/**
 * 회의록 목록 조회
 * GET /api/v1/minutes
 */
export const getMinutesList = async (): Promise<
  MinutesListResponse["body"]
> => {
  try {
    const response = await api.get<MinutesListResponse>("/minutes");

    if (response.status === 204) {
      return { count: 0, results: [], previous: "", next: "" };
    }

    return (
      response.data.body || { count: 0, results: [], previous: "", next: "" }
    );
  } catch (error: any) {
    console.error("❌ 회의록 목록 조회 실패:", error?.response?.status);
    throw error;
  }
};

/**
 * 회의록 상세 조회
 * GET /api/v1/minutes/{id}
 */
export const getMinutesDetail = async (
  id: number
): Promise<MinutesResponse> => {
  try {
    const response = await api.get<MinutesResponse>(`/minutes/${id}`);
    return response.data;
  } catch (error: any) {
    console.error("❌ 회의록 조회 실패:", id, error?.response?.status);
    throw error;
  }
};

/**
 * 회의록 수정
 * PATCH /api/v1/minutes/{id}
 */
export const updateMinutes = async (
  id: number,
  updateData: UpdateMinutesRequest
): Promise<MinutesResponse> => {
  try {
    const response = await api.patch<MinutesResponse>(
      `/minutes/${id}`,
      updateData
    );
    return response.data;
  } catch (error: any) {
    console.error("❌ 회의록 수정 실패:", id, error?.response?.status);
    throw error;
  }
};

/**
 * 회의록 삭제
 * DELETE /api/v1/minutes/{id}
 */
export const deleteMinutes = async (id: number): Promise<void> => {
  try {
    await api.delete(`/minutes/${id}`);
  } catch (error: any) {
    console.error("❌ 회의록 삭제 실패:", id, error?.response?.status);
    throw error;
  }
};

// React Query 패턴 export
const minutes = {
  // 회의록 생성
  createMinutes: () => ({
    mutationFn: ({
      sessionId,
      templateId,
      meetingStartTime,
    }: CreateMinutesRequest) =>
      createMinutes({ sessionId, templateId, meetingStartTime }),
  }),

  // 회의록 목록 조회
  getMinutesList: () => ({
    queryKey: ["minutes"],
    queryFn: () => getMinutesList(),
  }),

  // 회의록 상세 조회
  getMinutesDetail: (id: number) => ({
    queryKey: ["minutes", id],
    queryFn: () => getMinutesDetail(id),
  }),

  // 회의록 수정
  updateMinutes: () => ({
    mutationFn: ({
      id,
      updateData,
    }: {
      id: number;
      updateData: UpdateMinutesRequest;
    }) => updateMinutes(id, updateData),
  }),

  // 회의록 삭제
  deleteMinutes: () => ({
    mutationFn: (id: number) => deleteMinutes(id),
  }),
};

export default minutes;
