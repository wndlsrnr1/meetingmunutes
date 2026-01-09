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
  // ⚠️ CORS 이슈로 /media 경로는 백엔드 도메인을 사용
  const baseUrl = urlSettings.backendDomain;
  const fullPath = path.startsWith("/") ? path : `/${path}`;

  console.log("🔗 toAbsoluteUrl 변환:", {
    input: path,
    baseUrl,
    output: `${baseUrl}${fullPath}`,
  });

  return `${baseUrl}${fullPath}`;
}

/**
 * 백엔드 응답 데이터를 프론트엔드 Template 형식으로 정규화
 */
function normalizeTemplate(data: any): Template {
  console.log("🔍 normalizeTemplate 호출됨");
  console.log("입력 데이터:", data);

  // logoFileUrl을 절대 URL로 변환
  let logoFileUrl = toAbsoluteUrl(data.logoFileUrl);

  // ⚠️ 백엔드 로고가 404일 경우 localStorage에서 복원
  if (data.id && !logoFileUrl) {
    const storageKey = `template-logo-${data.id}`;
    const cachedLogo = localStorage.getItem(storageKey);
    if (cachedLogo) {
      console.log(`💾 localStorage에서 로고 복원: ${storageKey}`);
      logoFileUrl = cachedLogo;
    }
  }

  // logoUrl도 절대 URL로 변환 (하위 호환성)
  const logoUrl = toAbsoluteUrl(data.logoUrl) || logoFileUrl;

  console.log("logoFileUrl (원본):", data.logoFileUrl);
  console.log("logoFileUrl (변환):", logoFileUrl);
  console.log("logoUrl (원본):", data.logoUrl);
  console.log("logoUrl (변환):", logoUrl);

  return {
    ...data,
    logoFileUrl,
    logoUrl,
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
   * PATCH /api/v1/templates/{id}
   */
  updateTemplate: (): UseMutationOptions<
    Template,
    Error,
    { id: string; formData: FormData },
    unknown
  > => ({
    mutationFn: async ({ id, formData }) => {
      console.log("======================================");
      console.log("🔧 템플릿 수정 요청 시작");
      console.log("======================================");
      console.log("📋 템플릿 ID:", id);
      console.log("📋 요청 URL:", `/templates/${id}`);
      console.log("📋 HTTP 메서드: PATCH");
      console.log("📋 FormData 필드 개수:", Array.from(formData.keys()).length);
      console.log("📋 FormData keys:", Array.from(formData.keys()));

      // FormData 내용 상세 로깅
      console.log("\n📦 FormData 내용:");
      for (const [key, value] of formData.entries()) {
        if (value instanceof File) {
          console.log(
            `  ✅ ${key}: File(${value.name}, ${value.size} bytes, ${value.type})`
          );
        } else {
          console.log(`  ✅ ${key}: ${value}`);
        }
      }
      console.log("======================================\n");

      try {
        const { data } = await axiosInstance.patch<TemplateResponse>(
          `/templates/${id}`,
          formData,
          {
            transformRequest: [(data) => data], // FormData를 그대로 전달 (axios 자동 변환 방지)
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );

        console.log("\n======================================");
        console.log("✅ 템플릿 수정 성공");
        console.log("======================================");
        console.log("📥 HTTP 상태: 200 OK");
        console.log("📥 errorCode:", data.errorCode);
        console.log("📥 응답 데이터:", JSON.stringify(data.body, null, 2));
        console.log(" logoFileUrl:", data.body?.logoFileUrl);
        console.log("📥 logPosition:", data.body?.logPosition);
        console.log("📥 sections:", data.body?.sections);
        console.log("======================================\n");

        const normalized = normalizeTemplate(data.body);

        console.log("🔄 정규화 후 데이터:");
        console.log("  - logoUrl:", normalized.logoUrl);
        console.log("  - logoFileUrl:", normalized.logoFileUrl);
        console.log("  - sections:", normalized.sections);

        return normalized;
      } catch (error: any) {
        console.error("\n======================================");
        console.error("❌ 템플릿 수정 실패");
        console.error("======================================");
        console.error("🔴 에러 객체:", error);
        console.error("🔴 HTTP 상태:", error?.response?.status);
        console.error("🔴 상태 텍스트:", error?.response?.statusText);
        console.error(
          "🔴 에러 데이터:",
          JSON.stringify(error?.response?.data, null, 2)
        );
        console.error("🔴 에러 헤더:", error?.response?.headers);
        console.error("🔴 요청 URL:", error?.config?.url);
        console.error("🔴 요청 메서드:", error?.config?.method);
        console.error("🔴 요청 헤더:", error?.config?.headers);

        // CORS 에러 감지
        if (error?.message === "Network Error" || !error?.response) {
          console.error("🔴 CORS 에러 또는 네트워크 에러로 추정됩니다.");
          console.error(
            "🔴 백엔드 서버가 실행 중인지, CORS 설정이 올바른지 확인하세요."
          );
        }

        // 400번대 에러 (클라이언트 에러)
        if (error?.response?.status >= 400 && error?.response?.status < 500) {
          console.error("🔴 클라이언트 에러: 요청 데이터를 확인하세요.");
          console.error("🔴 백엔드가 기대하는 필드:", [
            "name",
            "description",
            "useMeetingOverview",
            "useParticipants",
            "useTitle",
            "useSummary",
            "useDecisions",
            "useFutureSchedule",
            "useMeetingDate",
            "useAuthor",
            "departmentName",
            "logPosition",
            "logoFile (optional)",
            "emailRecipientsJson",
            "fieldsSchemaJson",
          ]);
        }

        // 500번대 에러 (서버 에러)
        if (error?.response?.status >= 500) {
          console.error("🔴 서버 에러: 백엔드 로그를 확인하세요.");
          console.error("🔴 백엔드 개발자에게 다음 정보를 전달하세요:");
          console.error("  - 요청 URL:", `/templates/${id}`);
          console.error("  - HTTP 메서드: PATCH");
          console.error("  - 에러 상태:", error?.response?.status);
          console.error(
            "  - 에러 메시지:",
            error?.response?.data?.errorMessage || error?.message
          );
        }

        console.error("======================================\n");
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
