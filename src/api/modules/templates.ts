import { UseQueryOptions, UseMutationOptions } from "@tanstack/react-query";
import axiosInstance from "../axiosInstance";

export interface Template {
  id: string;
  name: string;
  description: string;
  departmentName: string; // department -> departmentName
  sections: string[];
  isDefault: boolean;
  createdAt: string;
  logoUrl?: string;
  logoPosition?: string;
  emailRecipientsJson?: string; // JSON string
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
  fieldsSchemaJsonString?: string;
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
      return data.body.results; // results 배열 반환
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
      return data;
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
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return data;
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
      return data;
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
