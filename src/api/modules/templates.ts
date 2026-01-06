import { UseQueryOptions, UseMutationOptions } from "@tanstack/react-query";
import axiosInstance from "../axiosInstance";
import { urlSettings } from "../../settings/url-settings";

export interface Template {
  id: string;
  name: string;
  description: string;
  departmentName: string; // department -> departmentName
  sections: string[];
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
 * 백엔드 상대 경로를 절대 URL로 변환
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

const templates = {
  /**
   * 템플릿 목록 조회
   */
  getTemplates: (): UseQueryOptions<
    Template[],
    Error,
    Template[],
    string[]
  > => ({
    queryKey: ["templates"],
    queryFn: async () => {
      const { data } =
        await axiosInstance.get<PaginatedResponse<Template>>("/templates");
      console.log("=== 백엔드 템플릿 목록 응답 ===");
      console.log("전체 응답:", data);
      console.log("템플릿 개수:", data.body.results.length);
      if (data.body.results.length > 0) {
        console.log("첫 번째 템플릿:", data.body.results[0]);
      }
      console.log("====================");
      return data.body.results.map(normalizeTemplate); // results 배열 반환
    },
    staleTime: 5 * 60 * 1000, // 5분
  }),

  /**
   * 단일 템플릿 조회
   */
  getTemplate: (
    id: string
  ): UseQueryOptions<Template, Error, Template, string[]> => ({
    queryKey: ["template", id],
    queryFn: async () => {
      const { data } = await axiosInstance.get<Template>(`/templates/${id}`);
      return normalizeTemplate(data);
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  }),

  /**
   * 템플릿 생성 (multipart/form-data)
   */
  createTemplate: (): UseMutationOptions<
    Template,
    Error,
    FormData,
    unknown
  > => ({
    mutationFn: async (formData) => {
      const { data } = await axiosInstance.post<Template>(
        "/templates",
        formData
      );
      console.log("=== 템플릿 생성 응답 (원본) ===");
      console.log("응답 데이터:", data);
      console.log("logoFileUrl:", data.logoFileUrl);
      console.log("logPosition:", data.logPosition);
      console.log("====================");

      const normalized = normalizeTemplate(data);
      console.log("=== 템플릿 생성 응답 (정규화 후) ===");
      console.log("logoUrl:", normalized.logoUrl);
      console.log("logoFileUrl:", normalized.logoFileUrl);
      console.log("====================");

      return normalized;
    },
  }),

  /**
   * 템플릿 수정 (multipart/form-data)
   */
  updateTemplate: (): UseMutationOptions<
    Template,
    Error,
    { id: string; formData: FormData },
    unknown
  > => ({
    mutationFn: async ({ id, formData }) => {
      const { data } = await axiosInstance.put<Template>(
        `/templates/${id}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      console.log("=== 템플릿 수정 응답 (원본) ===");
      console.log("응답 데이터:", data);
      console.log("logoFileUrl:", data.logoFileUrl);
      console.log("logPosition:", data.logPosition);
      console.log("====================");

      const normalized = normalizeTemplate(data);
      console.log("=== 템플릿 수정 응답 (정규화 후) ===");
      console.log("logoUrl:", normalized.logoUrl);
      console.log("logoFileUrl:", normalized.logoFileUrl);
      console.log("====================");

      return normalized;
    },
  }),

  /**
   * 템플릿 삭제
   */
  deleteTemplate: (): UseMutationOptions<void, Error, string, unknown> => ({
    mutationFn: async (id) => {
      await axiosInstance.delete(`/templates/${id}`);
    },
  }),
};

export default templates;
