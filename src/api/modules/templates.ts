import { UseQueryOptions, UseMutationOptions } from "@tanstack/react-query";
import axiosInstance from "../axiosInstance";
import { urlSettings } from "../../settings/url-settings";

export interface Template {
  id: string;
  name: string;
  description: string;
  departmentName: string; // department -> departmentName
  sections?: string[]; // ✅ optional로 변경 (백엔드가 없을 수 있음)
  isDefault: boolean;
  createdAt: string;
  logoUrl?: string; // 하위 호환성 유지
  logoFileUrl?: string; // ✅ 백엔드 실제 필드
  logoPosition?: string; // 한글 또는 kebab-case (예: "상단 우", "top-right")
  logPosition?: string; // 백엔드 ENUM (예: "TOP_RIGHT")
  emailRecipientsJson?: string; // JSON string (요청 시 사용)
  emailRecipients?: string[]; // ✅ 백엔드 응답 필드 (배열)
  authorEmail?: string;
  // Swagger 필수 필드들
  useMeetingOverview?: boolean;
  useAuthor?: boolean;
  useParticipants?: boolean;
  useTitle?: boolean;
  useSummary?: boolean;
  useDecisions?: boolean;
  useFutureSchedule?: boolean;
  useMeetingDate?: boolean;
  fieldsSchemaJsonString?: string; // JSON string (요청 시 사용)
  fieldsSchemaJson?: Array<{ name: string; type: string; required: boolean }>; // ✅ 백엔드 응답 필드 (배열)
}

/**
 * 백엔드 상대 경로를 절대 URL로 변��
 * @param path - 백엔드에서 받은 경로 (예: "/media/companies/2/templates/14/logos/햄스터.PNG")
 * @returns 절대 URL (예: "https://dev.weble.or.kr/media/companies/2/templates/14/logos/햄스터.PNG")
 */
function toAbsoluteUrl(path?: string): string | undefined {
  if (!path) return undefined;

  // 이미 절대 URL인 경우 그대로 반환
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  // data URL인 경우 (FileReader로 생성된 미리보기) 그대로 반환
  if (path.startsWith("data:")) {
    return path;
  }

  // 상대 경로를 절대 URL로 변환
  const baseUrl = urlSettings.backendDomain;
  return `${baseUrl}${path.startsWith("/") ? "" : "/"}${path}`;
}

/**
 * 템플릿 응답 데이터 정규화
 * - logoFileUrl을 절대 URL로 변환
 * - logoUrl 필드에도 복사 (하위 호환성)
 */
function normalizeTemplate(template: any): Template {
  const logoFileUrl = toAbsoluteUrl(template.logoFileUrl);

  return {
    ...template,
    logoFileUrl,
    logoUrl: logoFileUrl, // 하위 호환성: logoUrl에도 절대 URL 복사
  };
}

// 백엔드 페이지네이션 응답 타입 (Swagger 스펙)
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

// 템플릿 단일 응답 타입 (Swagger 스펙)
interface TemplateResponse {
  errorCode: string;
  errorMessage: string;
  body: Template;
}

const templates = {
  /**
   * 템플릿 목록 조회
   * GET /api/v1/templates
   */
  getTemplates: (): UseQueryOptions<
    Template[],
    Error,
    Template[],
    string[]
  > => ({
    queryKey: ["templates"],
    queryFn: async () => {
      console.log("=== 템플릿 목록 조회 요청 ===");
      console.log("API 경로:", "/templates");

      try {
        const { data } = await axiosInstance.get<PaginatedResponse<Template>>(
          "/templates",
          {
            timeout: 10000, // 10초 타임아웃
          }
        );

        console.log("=== 템플릿 목록 조회 성공 ===");
        console.log("HTTP 상태: 200");
        console.log("errorCode:", data.errorCode);
        console.log("템플릿 개수:", data.body?.results?.length || 0);

        if (data.body?.results && data.body.results.length > 0) {
          console.log("첫 번째 템플릿:", data.body.results[0]);
        }

        return (data.body?.results || []).map(normalizeTemplate);
      } catch (error: any) {
        console.error("=== 템플릿 목록 조회 실패 ===");
        console.error("에러:", error);
        console.error("에러 상태:", error?.response?.status);
        console.error("에러 데이터:", error?.response?.data);
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000, // 5분
    retry: 1, // 1번만 재시도
    retryDelay: 1000, // 1초 후 재시도
  }),

  /**
   * 단일 템플릿 조회
   * GET /api/v1/templates/{id}
   */
  getTemplate: (
    id: string
  ): UseQueryOptions<Template, Error, Template, string[]> => ({
    queryKey: ["template", id],
    queryFn: async () => {
      console.log("=== 템플릿 상세 조회 요청 ===");
      console.log("템플릿 ID:", id);

      try {
        const { data } = await axiosInstance.get<TemplateResponse>(
          `/templates/${id}`
        );

        console.log("=== 템플릿 상세 조회 성공 ===");
        console.log("errorCode:", data.errorCode);
        console.log("템플릿:", data.body);

        return normalizeTemplate(data.body);
      } catch (error: any) {
        console.error("=== 템플릿 상세 조회 실패 ===");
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
   * 템플릿 생성 (multipart/form-data)
   * POST /api/v1/templates
   */
  createTemplate: (): UseMutationOptions<
    Template,
    Error,
    FormData,
    unknown
  > => ({
    mutationFn: async (formData) => {
      console.log("=== 템플릿 생성 요청 ===");
      console.log("FormData keys:", Array.from(formData.keys()));

      try {
        const { data } = await axiosInstance.post<TemplateResponse>(
          "/templates",
          formData
        );

        console.log("=== 템플릿 생성 성공 (원본) ===");
        console.log("errorCode:", data.errorCode);
        console.log("응답 데이터:", data.body);
        console.log("logoFileUrl:", data.body?.logoFileUrl);
        console.log("logPosition:", data.body?.logPosition);

        const normalized = normalizeTemplate(data.body);

        console.log("=== 템플릿 생성 (정규화 후) ===");
        console.log("logoUrl:", normalized.logoUrl);
        console.log("logoFileUrl:", normalized.logoFileUrl);

        return normalized;
      } catch (error: any) {
        console.error("=== 템플릿 생성 실패 ===");
        console.error("에러:", error);
        console.error("에러 상태:", error?.response?.status);
        console.error("에러 데이터:", error?.response?.data);
        throw error;
      }
    },
  }),

  /**
   * 템플릿 수정 (multipart/form-data)
   * PUT /api/v1/templates/{id}
   */
  updateTemplate: (): UseMutationOptions<
    Template,
    Error,
    { id: string; formData: FormData },
    unknown
  > => ({
    mutationFn: async ({ id, formData }) => {
      console.log("=== 템플릿 수정 요청 ===");
      console.log("템플릿 ID:", id);
      console.log("FormData keys:", Array.from(formData.keys()));

      try {
        const { data } = await axiosInstance.put<TemplateResponse>(
          `/templates/${id}`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );

        console.log("=== 템플릿 수정 성공 (원본) ===");
        console.log("errorCode:", data.errorCode);
        console.log("응답 데이터:", data.body);
        console.log("logoFileUrl:", data.body?.logoFileUrl);
        console.log("logPosition:", data.body?.logPosition);

        const normalized = normalizeTemplate(data.body);

        console.log("=== 템플릿 수정 (정규화 후) ===");
        console.log("logoUrl:", normalized.logoUrl);
        console.log("logoFileUrl:", normalized.logoFileUrl);

        return normalized;
      } catch (error: any) {
        console.error("=== 템플릿 수정 실패 ===");
        console.error("에러:", error);
        console.error("에러 상태:", error?.response?.status);
        console.error("에러 데이터:", error?.response?.data);
        throw error;
      }
    },
  }),

  /**
   * 템플릿 삭제
   * DELETE /api/v1/templates/{id}
   */
  deleteTemplate: (): UseMutationOptions<void, Error, string, unknown> => ({
    mutationFn: async (id) => {
      console.log("=== 템플릿 삭제 요청 ===");
      console.log("템플릿 ID:", id);

      try {
        await axiosInstance.delete(`/templates/${id}`);

        console.log("=== 템플릿 삭제 성공 ===");
      } catch (error: any) {
        console.error("=== 템플릿 삭제 실패 ===");
        console.error("에러:", error);
        console.error("에러 상태:", error?.response?.status);
        console.error("에러 데이터:", error?.response?.data);
        throw error;
      }
    },
  }),
};

export default templates;
