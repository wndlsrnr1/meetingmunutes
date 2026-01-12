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

// 회의록 생성 요청 타입 (Swagger 스키마 기준)
export interface CreateMinutesRequest {
  sessionId: number;
  templateId: number;
  meetingStartTime: string; // ISO 8601 형식: "2026-01-12T01:46:37.140Z" (Swagger 스키마명)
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
  errorCode: string;
  errorMessage: string;
  body: {
    id: number;
    sessionId: number;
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
  sessionId: number;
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
  errorCode: string;
  errorMessage: string;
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
  console.log("=== 회의록 생성 요청 ===");
  console.log("sessionId:", request.sessionId);
  console.log("templateId:", request.templateId);
  console.log("meetingStartTime:", request.meetingStartTime);
  console.log("API 경로:", "/minutes");

  try {
    const response = await api.post<MinutesResponse>("/minutes", request);

    console.log("=== 회의록 생성 완료 ===");
    console.log("HTTP 상태:", response.status);
    console.log("errorCode:", response.data.errorCode);
    console.log("회의록 ID:", response.data.body?.id);
    console.log("회의록 제목:", response.data.body?.title);
    console.log("응답 데이터:", response.data);

    return response.data;
  } catch (error: any) {
    console.error("=== 회의록 생성 실패 ===");
    console.error("sessionId:", request.sessionId);
    console.error("에러:", error);
    console.error("에러 응답:", error?.response?.data);
    console.error("에러 상태:", error?.response?.status);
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
  console.log("=== 회의록 목록 조회 ===");
  console.log("API 경로:", "/minutes");

  try {
    const response = await api.get<MinutesListResponse>("/minutes");

    console.log("=== 회의록 목록 조회 완료 ===");
    console.log("HTTP 상태:", response.status);
    console.log("응답 데이터:", response.data);

    // 204 No Content 처리
    if (response.status === 204) {
      console.warn(
        "⚠ 204 No Content - 회의록 목록이 비어있거나 API가 데이터를 반환하지 않음"
      );
      return { count: 0, results: [], previous: "", next: "" };
    }

    console.log("회의록 개수:", response.data.body?.results.length || 0);

    return (
      response.data.body || { count: 0, results: [], previous: "", next: "" }
    );
  } catch (error: any) {
    console.error("=== 회의록 목록 조회 실패 ===");
    console.error("HTTP 상태:", error?.response?.status);
    console.error("에러 응답:", error?.response?.data);
    console.error("에러 메시지:", error?.message);
    console.error("전체 에러:", error);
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
  console.log("=== 회의록 상세 조회 ===");
  console.log("회의록 ID:", id);

  try {
    const response = await api.get<MinutesResponse>(`/minutes/${id}`);

    console.log("=== 회의록 상세 조회 완료 ===");
    console.log("회의록 제목:", response.data.body?.title);

    return response.data;
  } catch (error: any) {
    console.error("=== 회의록 상세 조회 실패 ===");
    console.error("에러:", error);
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
  console.log("=== 회의록 수정 요청 ===");
  console.log("회의록 ID:", id);
  console.log("수정 데이터:", updateData);

  try {
    const response = await api.patch<MinutesResponse>(
      `/minutes/${id}`,
      updateData
    );

    console.log("=== 회의록 수정 완료 ===");
    console.log("HTTP 상태:", response.status);
    console.log("errorCode:", response.data.errorCode);
    console.log("회의록 ID:", response.data.body?.id);
    console.log("회의록 제목:", response.data.body?.title);
    console.log("응답 데이터:", response.data);

    return response.data;
  } catch (error: any) {
    console.error("=== 회의록 수정 실패 ===");
    console.error("회의록 ID:", id);
    console.error("에러:", error);
    console.error("에러 응답:", error?.response?.data);
    console.error("에러 상태:", error?.response?.status);
    throw error;
  }
};

/**
 * 회의록 삭제
 * DELETE /api/v1/minutes/{id}
 */
export const deleteMinutes = async (id: number): Promise<void> => {
  console.log("=== 회의록 삭제 요청 ===");
  console.log("회의록 ID:", id);

  try {
    await api.delete(`/minutes/${id}`);

    console.log("=== 회의��� 삭제 완료 ===");
    console.log("회의록 ID:", id);
  } catch (error: any) {
    console.error("=== 회의록 삭제 실패 ===");
    console.error("회의록 ID:", id);
    console.error("에러:", error);
    console.error("에러 응답:", error?.response?.data);
    console.error("에러 상태:", error?.response?.status);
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
