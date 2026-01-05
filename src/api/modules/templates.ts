import { UseQueryOptions, UseMutationOptions } from "@tanstack/react-query";
import axiosInstance from "../axiosInstance";

export interface Template {
  id: string;
  name: string;
  description: string;
  department: string;
  sections: string[];
  isDefault: boolean;
  createdAt: string;
  logoUrl?: string;
  logoPositions?: (
    | "top-left"
    | "top-center"
    | "top-right"
    | "bottom-left"
    | "bottom-center"
    | "bottom-right"
  )[]; // 여러 위치 선택 가능
  authorEmail?: string;
  recipientEmails?: string[]; // 회의록 수신자 이메일 목록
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
      const { data } = await axiosInstance.get<Template[]>("/templates");
      return data;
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
   * 템플릿 생성
   */
  createTemplate: (): UseMutationOptions<
    Template,
    Error,
    Omit<Template, "id" | "createdAt">,
    unknown
  > => ({
    mutationFn: async (templateData) => {
      const { data } = await axiosInstance.post<Template>(
        "/templates",
        templateData
      );
      return data;
    },
  }),

  /**
   * 템플릿 수정
   */
  updateTemplate: (): UseMutationOptions<
    Template,
    Error,
    { id: string } & Partial<Template>,
    unknown
  > => ({
    mutationFn: async ({ id, ...templateData }) => {
      const { data } = await axiosInstance.patch<Template>(
        `/templates/${id}`,
        templateData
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
