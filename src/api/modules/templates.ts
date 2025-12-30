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
  recipientEmails?: string[];
}

// localStorage 키
const TEMPLATES_STORAGE_KEY = "meeting_templates";

// 초기 Mock 데이터
const INITIAL_TEMPLATES: Template[] = [
  {
    id: "1",
    name: "기본 회의록",
    description: "일반적인 회의에 사용되는 기본 템플릿",
    department: "전사",
    sections: ["회의 개요", "참석자", "주요 요약", "결정 사항", "향후 일정"],
    isDefault: true,
    createdAt: "2024-01-01",
    recipientEmails: ["manager@company.com", "team@company.com"], // ← 이 줄 추가
  },
  {
    id: "2",
    name: "프로젝트 회의",
    description: "프로젝트 관련 회의를 위한 템플릿",
    department: "개발팀",
    sections: [
      "프로젝트명",
      "참석자",
      "진행 상황",
      "이슈 사항",
      "다음 단계",
      "일정",
    ],
    isDefault: false,
    createdAt: "2024-01-15",
    recipientEmails: ["dev-team@company.com"], // ← 이 줄 추가
  },
  {
    id: "3",
    name: "전략 회의",
    description: "전략 수립 회의를 위한 템플릿",
    department: "경영진",
    sections: [
      "회의 목적",
      "참석자",
      "현황 분석",
      "전략 논의",
      "실행 계획",
      "KPI",
    ],
    isDefault: false,
    createdAt: "2024-02-01",
    recipientEmails: ["ceo@company.com", "cto@company.com", "cfo@company.com"], // ← 이 줄 추가
  },
];

// localStorage에서 템플릿 가져오기
function getTemplatesFromStorage(): Template[] {
  try {
    const stored = localStorage.getItem(TEMPLATES_STORAGE_KEY);
    if (stored) {
      const templates = JSON.parse(stored);

      // 마이그레이션: "주요 안건"을 "주요 요약"으로 변경
      const migratedTemplates = templates.map((template: Template) => ({
        ...template,
        sections: template.sections.map((section) =>
          section === "주요 안건" ? "주요 요약" : section
        ),
      }));

      // 마이그레이션된 데이터를 다시 저장
      localStorage.setItem(
        TEMPLATES_STORAGE_KEY,
        JSON.stringify(migratedTemplates)
      );

      return migratedTemplates;
    }
    // 초기 데이터 저장
    localStorage.setItem(
      TEMPLATES_STORAGE_KEY,
      JSON.stringify(INITIAL_TEMPLATES)
    );
    return INITIAL_TEMPLATES;
  } catch (error) {
    console.error("Failed to get templates from storage:", error);
    return INITIAL_TEMPLATES;
  }
}

// localStorage에 템플릿 저장
function saveTemplatesToStorage(templates: Template[]): void {
  try {
    localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
  } catch (error) {
    console.error("Failed to save templates to storage:", error);
  }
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
      // Mock: 실제 API 연동 시 아래 주석 해제
      // const { data } = await axiosInstance.get<Template[]>('/templates');
      // return data;

      // Mock 데이터 (개발용)
      await new Promise((resolve) => setTimeout(resolve, 500));
      return getTemplatesFromStorage();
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
      // Mock: 실제 API 연동 시 아래 주석 해제
      // const { data } = await axiosInstance.get<Template>(`/templates/${id}`);
      // return data;

      // Mock 데이터 (개발용)
      await new Promise((resolve) => setTimeout(resolve, 300));

      const allTemplates = getTemplatesFromStorage();
      const template = allTemplates.find((t) => t.id === id);
      if (!template) throw new Error("Template not found");
      return template;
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
    mutationFn: async (data) => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // const { data: result } = await axiosInstance.post<Template>('/templates', data);
      // return result;

      // Mock 데이터 (개발용)
      await new Promise((resolve) => setTimeout(resolve, 500));

      const newTemplate: Template = {
        ...data,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
      };

      const templates = getTemplatesFromStorage();
      templates.push(newTemplate);
      saveTemplatesToStorage(templates);

      return newTemplate;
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
    mutationFn: async ({ id, ...data }) => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // const { data: result } = await axiosInstance.patch<Template>(`/templates/${id}`, data);
      // return result;

      // Mock 데이터 (개발용)
      await new Promise((resolve) => setTimeout(resolve, 500));

      const templates = getTemplatesFromStorage();
      const index = templates.findIndex((t) => t.id === id);

      if (index === -1) {
        throw new Error("Template not found");
      }

      const updatedTemplate = { ...templates[index], ...data, id };
      templates[index] = updatedTemplate;
      saveTemplatesToStorage(templates);

      return updatedTemplate;
    },
  }),

  /**
   * 템플릿 삭제
   */
  deleteTemplate: (): UseMutationOptions<void, Error, string, unknown> => ({
    mutationFn: async (id) => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // await axiosInstance.delete(`/templates/${id}`);

      // Mock 데이터 (개발용)
      await new Promise((resolve) => setTimeout(resolve, 300));

      const templates = getTemplatesFromStorage();
      const filteredTemplates = templates.filter((t) => t.id !== id);
      saveTemplatesToStorage(filteredTemplates);
    },
  }),
};

export default templates;
