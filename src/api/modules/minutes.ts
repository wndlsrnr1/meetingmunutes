import api from "../axiosInstance";

/**
 * 회의록 내 일정 항목.
 *
 * Properties:
 *   id: 일정 ID.
 *   name: 일정 이름.
 *   speaker: 발언자.
 *   assignee: 담당자.
 *   dueAt: 마감 기한.
 *   originText: 원문 텍스트.
 */
export interface MinutesSchedule {
  id: number;
  name: string;
  speaker: string;
  assignee: string;
  dueAt: string;
  originText: string;
}

/**
 * 회의록 생성 요청 데이터.
 *
 * Properties:
 *   sessionId: WebSocket STT 세션 ID (UUID).
 *   templateId: 사용할 템플릿 ID.
 *   meetingStartTime: 회의 시작 시간 (ISO 8601).
 *   transcriptText: AI 모델에서 제공하는 평문 트랜스크립트 (optional).
 */
export interface CreateMinutesRequest {
  sessionId: string; // UUID from WebSocket STT session
  templateId: number;
  meetingStartTime: string; // ISO 8601 형식
  transcriptText?: string; // Plain text transcript from AI Model
}

/**
 * 회의록 수정 요청 데이터.
 *
 * Properties:
 *   title: 회의 제목.
 *   summary: 회의 요약.
 *   fullContent: 전체 내용.
 *   templateName: 템플릿 이름.
 *   meetingAt: 회의 일시.
 *   participants: 참석자 목록.
 *   schedules: 도출된 일정 목록.
 *   departmentName: 부서명.
 *   logPosition: 로그 위치.
 *   author: 작성자.
 *   meetingOverview: 회의 개요.
 *   decisions: 결정 사항 목록.
 *   customFields: 사용자 정의 필드 (JSON).
 */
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

/**
 * 회의록 상세 응답 데이터.
 *
 * Properties:
 *   errorCode: 에러 코드.
 *   errorMessage: 에러 메시지.
 *   body: 회의록 상세 정보.
 */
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

/**
 * 회의록 목록 아이템 (요약 정보).
 *
 * Properties:
 *   id: 회의록 ID.
 *   sessionId: 세션 ID.
 *   title: 회의 제목.
 *   summary: 요약 내용.
 *   templateName: 사용된 템플릿 이름.
 *   meetingAt: 회의 일시.
 *   departmentName: 부서명.
 *   author: 작성자.
 *   createdAt: 생성 일시.
 *   updatedAt: 수정 일시.
 */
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

/**
 * 회의록 목록 응답 (페이지네이션 포함).
 *
 * Properties:
 *   errorCode: 에러 코드.
 *   errorMessage: 에러 메시지.
 *   body: 목록 결과 (count, results, previous, next).
 */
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
 * 새로운 회의록을 생성합니다.
 *
 * POST /api/v1/minutes
 *
 * Args:
 *   request: 회의록 생성 요청 객체 (sessionId, templateId 등).
 *
 * Returns:
 *   MinutesResponse 객체 (생성된 회의록 ID 포함).
 *
 * Throws:
 *   Error: 생성 실패 시 에러.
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
 * 회의록 목록을 조회합니다.
 *
 * GET /api/v1/minutes
 *
 * Returns:
 *   MinutesListResponse["body"] 객체 (목록 배열 및 페이지네이션 정보).
 *
 * Throws:
 *   Error: 목록 조회 실패 시 에러.
 */

export interface MinutesListParams {
  page?: number;
  size?: number;
}

export const getMinutesList = async (
  params?: MinutesListParams
): Promise<MinutesListResponse["body"]> => {
  try {
    const response = await api.get<MinutesListResponse>("/minutes", {
      params: { page: params?.page ?? 0, size: params?.size ?? 20 },
    });
    if (response.status === 204) {
      return { count: 0, results: [], previous: "", next: "" };
    }
    return (
      response.data.body || { count: 0, results: [], previous: "", next: "" }
    );
  } catch (error: any) {
    console.error(" 회의록 목록 조회 실패:", error?.response?.status);
    throw error;
  }
};

/**
 * 특정 회의록의 상세 정보를 조회합니다.
 *
 * GET /api/v1/minutes/{id}
 *
 * Args:
 *   id: 조회할 회의록 ID.
 *
 * Returns:
 *   MinutesResponse 객체 (상세 정보).
 *
 * Throws:
 *   Error: 조회 실패 시 에러.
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
 * 회의록 내용을 수정합니다.
 *
 * PATCH /api/v1/minutes/{id}
 *
 * Args:
 *   id: 수정할 회의록 ID.
 *   updateData: 수정할 데이터 객체.
 *
 * Returns:
 *   MinutesResponse 객체 (수정된 정보).
 *
 * Throws:
 *   Error: 수정 실패 시 에러.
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
 * 회의록을 삭제합니다.
 *
 * DELETE /api/v1/minutes/{id}
 *
 * Args:
 *   id: 삭제할 회의록 ID.
 *
 * Returns:
 *   void.
 *
 * Throws:
 *   Error: 삭제 실패 시 에러.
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
  getMinutesList: (params?: MinutesListParams) => ({
    queryKey: ["minutes", params],
    queryFn: () => getMinutesList(params),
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
