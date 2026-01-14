import { useReducer } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, LogOut } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useTemplates,
  useCreateTemplate,
  useUpdateTemplate,
  useDeleteTemplate,
} from "../../../hooks/templates/useTemplates";
import { useLogout } from "../../../hooks/auth/useLogout";
import { useAppSelector } from "../../../store/hooks";
import { useAuth } from "../../../auth/AuthProvider";
import { Template } from "../../../api/modules/templates";
import TemplateForm from "./components/TemplateForm";
import TemplateList from "./components/TemplateList";
import TemplatePreview from "./components/TemplatePreview";
import { alert, confirm } from "../../../utils/alertService";
import svgPathsProfile from "../../../imports/svg-tmpp8oqopu";

// State types
type TemplateFormMode = "list" | "create" | "edit" | "preview";

interface TemplateFormState {
  mode: TemplateFormMode;
  editingId: string | null;
  previewingTemplate: Template | null;
  formData: {
    name: string;
    description: string;
    department: string;
    sections: Array<{ name: string; selected: boolean }>;
    isDefault: boolean;
    logoPreview?: string;
    logoFile?: File; // 실제 파일 객체 저장
    logoPosition?: string; //  ���치 (Swagger 스펙대로 수정)
    authorEmail?: string;
    emailRecipients?: string[]; // recipientEmails 대신 emailRecipients (Swagger 대로 수정)
  };
}

// Action types
type TemplateFormAction =
  | { type: "START_CREATE" }
  | { type: "START_EDIT"; template: Template }
  | { type: "START_PREVIEW"; template: Template }
  | { type: "CANCEL" }
  | {
      type: "UPDATE_FIELD";
      field:
        | "name"
        | "description"
        | "department"
        | "isDefault"
        | "logoPreview"
        | "logoFile"
        | "logoPosition"
        | "authorEmail"
        | "emailRecipients";
      value: string | boolean | string[] | File;
    }
  | { type: "ADD_SECTION" }
  | { type: "UPDATE_SECTION"; index: number; value: string }
  | { type: "TOGGLE_SECTION"; index: number }
  | { type: "REMOVE_SECTION"; index: number }
  | { type: "RESET" };

// Initial state
const initialState: TemplateFormState = {
  mode: "list",
  editingId: null,
  previewingTemplate: null,
  formData: {
    name: "",
    description: "",
    department: "",
    sections: [],
    isDefault: false,
  },
};

// Reducer
function templateFormReducer(
  state: TemplateFormState,
  action: TemplateFormAction
): TemplateFormState {
  switch (action.type) {
    case "START_CREATE":
      return {
        mode: "create",
        editingId: null,
        previewingTemplate: null,
        formData: {
          name: "",
          description: "",
          department: "",
          sections: [
            { name: "회의 개요", selected: true },
            { name: "참석자", selected: true },
            { name: "주요 요약", selected: true },
            { name: "결정 사항", selected: true },
            { name: "향후 일정", selected: true },
          ],
          isDefault: false,
        },
      };

    case "START_EDIT": {
      // 기본 섹션 5개는 항상 목록에 추가 (use* 필드로 selected 결정)
      const sections: Array<{ name: string; selected: boolean }> = [
        {
          name: "회의 개요",
          selected: action.template.useMeetingOverview || false,
        },
        { name: "참석자", selected: action.template.useParticipants || false },
        { name: "주요 요약", selected: action.template.useSummary || false },
        { name: "결정 사항", selected: action.template.useDecisions || false },
        {
          name: "향후 일정",
          selected: action.template.useFutureSchedule || false,
        },
      ];

      // 커스텀 섹션 추가 (fieldsSchemaJson 배열 우선, 없으면 fieldsSchemaJsonString 파싱)
      if (Array.isArray(action.template.fieldsSchemaJson)) {
        // ✅ 백엔드 응답에 배열로 온 경우
        action.template.fieldsSchemaJson.forEach((field: any) => {
          if (field.name) {
            sections.push({
              name: field.name,
              selected: field.visible !== false, // visible이 명시적으로 false가 아니면 true
            });
          }
        });
      } else if (action.template.fieldsSchemaJsonString) {
        // 문자열로 온 경우 파싱
        try {
          const customFields = JSON.parse(
            action.template.fieldsSchemaJsonString
          );
          if (Array.isArray(customFields)) {
            customFields.forEach((field: any) => {
              if (field.name) {
                sections.push({
                  name: field.name,
                  selected: field.visible !== false, // visible이 명시적으로 false가 아니면 true
                });
              }
            });
          }
        } catch (error) {
          console.error("fieldsSchemaJsonString 파싱 실패:", error);
        }
      }

      // 로고 위치 복원 (logPosition ENUM -> kebab-case 변환)
      let logoPosition = action.template.logoPosition || "";
      if (action.template.logPosition && !logoPosition) {
        // ENUM 형식 (TOP_LEFT) -> kebab-case 변환 (top-left)
        logoPosition = action.template.logPosition
          .toLowerCase()
          .replace(/_/g, "-");
      }

      // 로고 URL 복원 (logoFileUrl 우선, 없으면 logoUrl)
      // normalizeTemplate이 이미 절대 URL로 변환했으므로 그대로 사용
      const logoPreview =
        action.template.logoFileUrl || action.template.logoUrl || "";

      // ⚠️ localStorage에 base64 로고가 있으면 우선 사용 (편집 시에도 로고 보존)
      let finalLogoPreview = logoPreview;
      if (action.template.id) {
        const storageKey = `template-logo-${action.template.id}`;
        const cachedLogo = localStorage.getItem(storageKey);
        if (cachedLogo && cachedLogo.startsWith("data:")) {
          console.log("💾 localStorage에서 base64 로고 복원:", storageKey);
          finalLogoPreview = cachedLogo;
        }
      }

      // 이메일 수신자 복원 (emailRecipients 배열 우선, 없으면 emailRecipientsJson 파싱)
      let emailRecipients: string[] = [];
      if (Array.isArray(action.template.emailRecipients)) {
        // ✅ 백엔드 응답에 배열로 온 경우
        emailRecipients = action.template.emailRecipients;
      } else if (action.template.emailRecipientsJson) {
        // 문자열로 온 경우 파싱
        try {
          emailRecipients = JSON.parse(action.template.emailRecipientsJson);
        } catch (error) {
          console.error("emailRecipientsJson 파싱 실패:", error);
        }
      }

      console.log("=== START_EDIT 디버깅 ===");
      console.log("템플릿 데이터:", action.template);
      console.log("복원된 섹션:", sections);
      console.log("로고 URL (logoFileUrl):", action.template.logoFileUrl);
      console.log("로고 URL (logoUrl):", action.template.logoUrl);
      console.log("최종 로고 URL:", logoPreview);
      console.log(
        "localStorage 로고:",
        finalLogoPreview !== logoPreview ? "base64 복원됨" : "URL 사용"
      );
      console.log("로고 위치:", logoPosition);
      console.log(
        "이메일 수신자 (emailRecipients):",
        action.template.emailRecipients
      );
      console.log(
        "이메일 수신자 (emailRecipientsJson):",
        action.template.emailRecipientsJson
      );
      console.log("최종 이메일 수신자:", emailRecipients);
      console.log("====================");

      return {
        mode: "edit",
        editingId: action.template.id,
        previewingTemplate: null,
        formData: {
          name: action.template.name,
          description: action.template.description || "",
          department: action.template.departmentName || "",
          sections,
          isDefault: action.template.isDefault || false,
          logoPreview: finalLogoPreview,
          logoPosition,
          authorEmail: action.template.authorEmail || "",
          emailRecipients,
        },
      };
    }

    case "START_PREVIEW":
      return {
        mode: "preview",
        editingId: null,
        previewingTemplate: action.template,
        formData: state.formData,
      };

    case "CANCEL":
    case "RESET":
      return initialState;

    case "UPDATE_FIELD":
      return {
        ...state,
        formData: {
          ...state.formData,
          [action.field]: action.value,
        },
      };

    case "ADD_SECTION":
      return {
        ...state,
        formData: {
          ...state.formData,
          sections: [...state.formData.sections, { name: "", selected: true }],
        },
      };

    case "UPDATE_SECTION": {
      const newSections = [...state.formData.sections];
      newSections[action.index] = {
        ...newSections[action.index],
        name: action.value,
      };
      return {
        ...state,
        formData: {
          ...state.formData,
          sections: newSections,
        },
      };
    }

    case "TOGGLE_SECTION": {
      const newSections = [...state.formData.sections];
      newSections[action.index] = {
        ...newSections[action.index],
        selected: !newSections[action.index]?.selected,
      };
      return {
        ...state,
        formData: {
          ...state.formData,
          sections: newSections,
        },
      };
    }

    case "REMOVE_SECTION":
      return {
        ...state,
        formData: {
          ...state.formData,
          sections: state.formData.sections.filter(
            (_, i) => i !== action.index
          ),
        },
      };

    default:
      return state;
  }
}

export default function TemplatesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: templates = [], isLoading } = useTemplates();
  const { mutate: createTemplate, isPending: isCreating } = useCreateTemplate();
  const { mutate: updateTemplate, isPending: isUpdating } = useUpdateTemplate();
  const { mutate: deleteTemplate } = useDeleteTemplate();
  const { mutate: logout } = useLogout();
  const reduxUser = useAppSelector((state) => state.user.currentUser);
  const { profile: authProfile } = useAuth();

  // AuthProvider의 profile 우선 사용, 없으면 Redux store 사용
  const user = authProfile || reduxUser;

  // 디버깅: user 정보 확인
  console.log("TemplatesPage - AuthProvider profile:", authProfile);
  console.log("TemplatesPage - Redux user:", reduxUser);
  console.log("TemplatesPage - Final user:", user);
  console.log("TemplatesPage - user.email:", user?.email);

  const [state, dispatch] = useReducer(templateFormReducer, initialState);

  const handleSave = () => {
    // 입력 유효성 검증
    if (!state.formData.name || !state.formData.name.trim()) {
      alert("양식 이름을 입력해주세요.");
      return;
    }

    // 선택된 섹션만 필터링
    const selectedSections = state.formData.sections
      .filter((section) => section.selected && section.name.trim())
      .map((section) => section.name.trim());

    if (selectedSections.length === 0) {
      alert("최소 1개 이상의 섹션을 선택해주세요.");
      return;
    }

    // Swagger 스펙에 맞게 FormData 생성
    const formData = new FormData();

    // 필수 필드
    formData.append("name", state.formData.name.trim());

    // description은 필수 필드 (빈 문자열이라도 전송)
    formData.append(
      "description",
      state.formData.description?.trim() || "양식에 대한 설명을 입력하세요"
    );

    // 섹션별 사용 여부 boolean 필드 (필수)
    const sectionMap: Record<string, string> = {
      "회의 개요": "useMeetingOverview",
      참석자: "useParticipants",
      "주요 요약": "useSummary",
      "결정 사항": "useDecisions",
      "향후 일정": "useFutureSchedule",
    };

    // 모든 섹션 필드 초기화 (필수, 모두 false로라도 보내야 함)
    formData.append("useMeetingOverview", "false");
    formData.append("useParticipants", "false");
    formData.append("useTitle", "true"); // 제목은 항상 사용
    formData.append("useSummary", "false");
    formData.append("useDecisions", "false");
    formData.append("useFutureSchedule", "false");
    formData.append("useMeetingDate", "true"); // 회의 날짜는 항상 사용
    formData.append("useAuthor", "true"); // 작성자는 항상 사용

    // 선택된 섹션에 따라 true로 변경
    selectedSections.forEach((sectionName) => {
      const fieldName = sectionMap[sectionName];
      if (fieldName) {
        formData.set(fieldName, "true");
      }
    });

    // 커스텀 섹션들 수집 (표준 섹션이 아닌 것들 중 선택된 것만)
    const standardSectionNames = Object.keys(sectionMap);
    const selectedCustomSections = selectedSections.filter(
      (name) => !standardSectionNames.includes(name)
    );

    // fieldsSchemaJsonString - 선택된 커스텀 섹션만 전송 (체크 해제된 것은 회의록에 안 나타남)
    const fieldsSchema = selectedCustomSections.map((name) => ({
      name,
      type: "text",
      required: false,
    }));
    formData.append("fieldsSchemaJsonString", JSON.stringify(fieldsSchema));
    console.log("선택된 커스텀 섹션:", selectedCustomSections);
    console.log("fieldsSchemaJsonString:", JSON.stringify(fieldsSchema));

    // departmentName - 선택 필드 (값이 있을 때만 전송)
    if (state.formData.department?.trim()) {
      formData.append("departmentName", state.formData.department.trim());
    }

    // logoPosition - 필수 필드이므로 항상 전송
    const position = state.formData.logoPosition?.trim() || "top-left";
    const enumPosition = position.toUpperCase().replaceAll("-", "_");
    formData.append("logPosition", enumPosition); // 백엔드 필드명: logPosition (logo 아님!)

    // isDefault - 필수 boolean 필드
    formData.append("isDefault", state.formData.isDefault ? "true" : "false");

    // 로고 파일 - 선택 필드이므로 있을 때만 전송
    if (state.formData.logoFile) {
      console.log(
        "✅ logoFile 있음 - FormData에 추가:",
        state.formData.logoFile
      );
      formData.append("logoFile", state.formData.logoFile);
    } else {
      console.log(
        "⚠️ logoFile 없음 - FormData에 추가하지 않음 (백엔드가 기존 로고 유지해야 함)"
      );
      console.log("   - logoPreview:", state.formData.logoPreview);
    }

    // 이메일 수신자 - 선택 필드 (이메일이 있을 때만 전송)
    const emailRecipients =
      state.formData.emailRecipients?.filter((email) => email.trim()) || [];
    if (emailRecipients.length > 0) {
      formData.append("emailRecipientsJson", JSON.stringify(emailRecipients));
      console.log("✅ 이메일 수신자 있음:", emailRecipients);
    } else {
      console.log("⚠️ 이메일 수신자 없음 - emailRecipientsJson 전송 안 함");
    }

    console.log("=== 템플릿 저장 시도 (선택 필드 최소화) ===");
    console.log("FormData 전송 내용:");
    const formDataEntries: Record<string, any> = {};
    for (const [key, value] of formData.entries()) {
      if (value instanceof File) {
        console.log(
          `  ${key}: File(${value.name}, ${value.size} bytes, ${value.type})`
        );
        formDataEntries[key] = `File(${value.name}, ${value.size} bytes)`;
      } else {
        console.log(`  ${key}: ${value}`);
        formDataEntries[key] = value;
      }
    }
    console.log("FormData JSON:", JSON.stringify(formDataEntries, null, 2));
    console.log("====================");

    if (state.mode === "edit" && state.editingId) {
      updateTemplate(
        { id: state.editingId, formData },
        {
          onSuccess: async (responseData) => {
            console.log("=== 템플릿 수정 성공 ===");
            console.log("응답 데이터:", responseData);

            // ⚠️ 로고 미리보기가 있으면 즉시 localStorage에 저장 (404 대비)
            if (state.formData.logoPreview && responseData.id) {
              const storageKey = `template-logo-${responseData.id}`;
              try {
                localStorage.setItem(storageKey, state.formData.logoPreview);
                console.log(
                  "💾 로고 미리보기를 localStorage에 즉시 저장:",
                  storageKey
                );
              } catch (error) {
                console.error("localStorage 저장 실패:", error);
              }
            }

            // 백엔드가 sections를 반환하지 않으면 프론트엔드에서 재구성
            if (!responseData.sections || responseData.sections.length === 0) {
              const reconstructedSections: string[] = [];
              if (responseData.useMeetingOverview)
                reconstructedSections.push("회의 개요");
              if (responseData.useParticipants)
                reconstructedSections.push("참석자");
              if (responseData.useSummary)
                reconstructedSections.push("주요 요약");
              if (responseData.useDecisions)
                reconstructedSections.push("결정 사항");
              if (responseData.useFutureSchedule)
                reconstructedSections.push("향후 일정");

              // 커스텀 섹션 추가
              if (responseData.fieldsSchemaJsonString) {
                try {
                  const customFields = JSON.parse(
                    responseData.fieldsSchemaJsonString
                  );
                  if (Array.isArray(customFields)) {
                    customFields.forEach((field: any) => {
                      if (field.name) reconstructedSections.push(field.name);
                    });
                  }
                } catch (error) {
                  console.error("fieldsSchemaJsonString 파싱 실패:", error);
                }
              }

              console.log("재구성된 섹션:", reconstructedSections);
              responseData.sections = reconstructedSections;
            }

            // ⚠️ 백엔드가 logoFileUrl을 반환했지만 404일 경우를 대비해 로컬 미리보기 유지
            if (!responseData.logoUrl && state.formData.logoPreview) {
              responseData.logoUrl = state.formData.logoPreview;
              console.log(
                "⚠️ 백엔드 logoFileUrl 404 대비 - logoPreview 사용:",
                state.formData.logoPreview
              );
            }

            // logoFileUrl이 있으면 logoUrl에도 복사 (하위 호환성)
            if (responseData.logoFileUrl && !responseData.logoUrl) {
              responseData.logoUrl = responseData.logoFileUrl;
            }

            // 백엔드가 logoFileUrl을 반환했는데 실제로 404라면, 로컬 미리보기를 fallback으로 사용
            if (responseData.logoFileUrl && state.formData.logoPreview) {
              // 이미지 로드 테스트
              const img = new Image();
              img.onload = () => {
                console.log(
                  "✅ 백엔드 로고 이미지 로드 성공:",
                  responseData.logoFileUrl
                );
              };
              img.onerror = () => {
                console.warn(
                  "❌ 백엔드 로고 이미지 404 - 로컬 미리보기로 fallback:",
                  state.formData.logoPreview
                );

                // ⚠️ localStorage에 저장 (새로고침 시에도 유지)
                const storageKey = `template-logo-${responseData.id}`;
                try {
                  localStorage.setItem(
                    storageKey,
                    state.formData.logoPreview || ""
                  );
                  console.log("💾 localStorage에 로고 저장:", storageKey);
                } catch (error) {
                  console.error("localStorage 저장 실패:", error);
                }

                // React Query 캐시 업데이트: 로컬 미리보기로 대체
                queryClient.setQueryData(
                  ["templates"],
                  (oldData: Template[] | undefined) => {
                    if (!oldData) return [responseData];
                    return oldData.map((template) => {
                      if (template.id === responseData.id) {
                        return {
                          ...template,
                          logoUrl: state.formData.logoPreview,
                          logoFileUrl: state.formData.logoPreview,
                        };
                      }
                      return template;
                    });
                  }
                );
              };
              img.src = responseData.logoFileUrl;
            }

            if (
              !responseData.fieldsSchemaJsonString &&
              selectedCustomSections.length > 0
            ) {
              const fieldsSchema = selectedCustomSections.map((name) => ({
                name,
                type: "text",
                required: false,
              }));
              responseData.fieldsSchemaJsonString =
                JSON.stringify(fieldsSchema);
              console.log(
                "⚠️ 백엔드가 fieldsSchemaJsonString을 반환하지 않아 프론트엔드에서 생성"
              );
            }

            if (
              !responseData.emailRecipientsJson &&
              emailRecipients.length > 0
            ) {
              responseData.emailRecipientsJson =
                JSON.stringify(emailRecipients);
              console.log(
                "⚠️ 백엔드가 emailRecipientsJson을 반환하지 않아 프론트엔드에서 생성"
              );
            }

            // React Query 캐시 수동 업데이트 (수정된 템플릿 반영)
            queryClient.setQueryData(
              ["templates"],
              (oldData: Template[] | undefined) => {
                if (!oldData) return [responseData];
                return oldData.map((template) =>
                  template.id === responseData.id ? responseData : template
                );
              }
            );

            console.log("✅ React Query 캐시 업데이트 완료");

            dispatch({ type: "RESET" });
            await alert("템플릿이 수정되었습니다.");
          },
          onError: async (error: any) => {
            console.error("\n======================================");
            console.error("❌ 템플릿 수정 onError 핸들러");
            console.error("======================================");
            console.error("🔴 에러 객체:", error);
            console.error("🔴 에러 메시지:", error?.message);
            console.error("🔴 HTTP 상태:", error?.response?.status);
            console.error("🔴 응답 데이터:", error?.response?.data);
            console.error(
              "🔴 errorMessage 필드:",
              error?.response?.data?.errorMessage
            );
            console.error("======================================\n");

            let errorMessage = "템플릿 수정에 실패했습니다.";

            // 백엔드가 반환한 errorMessage 우선 사용
            if (error?.response?.data?.errorMessage) {
              errorMessage = error.response.data.errorMessage;
            } else if (error?.message) {
              errorMessage = error.message;
            }

            // 상태 코드별 메시지
            if (error?.response?.status === 400) {
              errorMessage += "\n(400 Bad Request: 력 데이터를 확인해주세요)";
            } else if (error?.response?.status === 404) {
              errorMessage += "\n(404 Not Found: 템플릿을 찾을 수 없습니다)";
            } else if (error?.response?.status === 500) {
              errorMessage += "\n(500 Internal Server Error: 백엔드 서버 오류)";
            } else if (!error?.response) {
              errorMessage +=
                "\n(Network Error: 서버 연결 실패 또는 CORS 오류)";
            }

            await alert(errorMessage);
          },
        }
      );
    } else if (state.mode === "create") {
      createTemplate(formData, {
        onSuccess: async (responseData) => {
          console.log("=== 템플릿 생성 성공 ===");
          console.log("응답 데이터:", responseData);

          // ⚠️ 로고 미리보기가 있으면 즉시 localStorage에 저장 (404 대비)
          if (state.formData.logoPreview && responseData.id) {
            const storageKey = `template-logo-${responseData.id}`;
            try {
              localStorage.setItem(storageKey, state.formData.logoPreview);
              console.log(
                "💾 로고 미리보기를 localStorage에 즉시 저장:",
                storageKey
              );
            } catch (error) {
              console.error("localStorage 저장 실패:", error);
            }
          }

          // 백엔드가 sections를 반환하지 않으면 프론트엔드에서 재구성
          if (!responseData.sections || responseData.sections.length === 0) {
            const reconstructedSections: string[] = [];
            if (responseData.useMeetingOverview)
              reconstructedSections.push("회의 개요");
            if (responseData.useParticipants)
              reconstructedSections.push("참석자");
            if (responseData.useSummary)
              reconstructedSections.push("주요 요약");
            if (responseData.useDecisions)
              reconstructedSections.push("결정 사항");
            if (responseData.useFutureSchedule)
              reconstructedSections.push("향후 일정");

            // 커스텀 섹션 추가
            if (responseData.fieldsSchemaJsonString) {
              try {
                const customFields = JSON.parse(
                  responseData.fieldsSchemaJsonString
                );
                if (Array.isArray(customFields)) {
                  customFields.forEach((field: any) => {
                    if (field.name) reconstructedSections.push(field.name);
                  });
                }
              } catch (error) {
                console.error("fieldsSchemaJsonString 파싱 실패:", error);
              }
            }

            console.log("재구성된 섹션:", reconstructedSections);
            responseData.sections = reconstructedSections;
          }

          // ⚠️ 백엔드가 logoFileUrl을 반환했지만 404일 경우를 대비해 로컬 미리보기 유지
          if (!responseData.logoUrl && state.formData.logoPreview) {
            responseData.logoUrl = state.formData.logoPreview;
            console.log(
              "⚠️ 백엔드 logoFileUrl 404 대비 - logoPreview 사용:",
              state.formData.logoPreview
            );
          }

          // logoFileUrl이 있으면 logoUrl에도 복사 (하위 호환성)
          if (responseData.logoFileUrl && !responseData.logoUrl) {
            responseData.logoUrl = responseData.logoFileUrl;
          }

          // 백엔드가 logoFileUrl을 반환했는데 실제로 404라면, 로컬 미리보기를 fallback으로 사용
          if (responseData.logoFileUrl && state.formData.logoPreview) {
            // 이미지 로드 테스트
            const img = new Image();
            img.onload = () => {
              console.log(
                "✅ 백엔드 로고 이미지 로드 성공:",
                responseData.logoFileUrl
              );
            };
            img.onerror = () => {
              console.warn(
                "❌ 백엔드 로고 이미지 404 - 로컬 미리보기로 fallback:",
                state.formData.logoPreview
              );

              // ⚠️ localStorage에 저장 (새로고침 시에도 유지)
              const storageKey = `template-logo-${responseData.id}`;
              try {
                localStorage.setItem(
                  storageKey,
                  state.formData.logoPreview || ""
                );
                console.log("💾 localStorage에 로고 저장:", storageKey);
              } catch (error) {
                console.error("localStorage 저장 실패:", error);
              }

              // React Query 캐시 업데이트: 로컬 미리보기로 대체
              queryClient.setQueryData(
                ["templates"],
                (oldData: Template[] | undefined) => {
                  if (!oldData) return [responseData];
                  return oldData.map((template) => {
                    if (template.id === responseData.id) {
                      return {
                        ...template,
                        logoUrl: state.formData.logoPreview,
                        logoFileUrl: state.formData.logoPreview,
                      };
                    }
                    return template;
                  });
                }
              );
            };
            img.src = responseData.logoFileUrl;
          }

          if (
            !responseData.fieldsSchemaJsonString &&
            selectedCustomSections.length > 0
          ) {
            const fieldsSchema = selectedCustomSections.map((name) => ({
              name,
              type: "text",
              required: false,
            }));
            responseData.fieldsSchemaJsonString = JSON.stringify(fieldsSchema);
            console.log(
              "⚠️ 백엔드가 fieldsSchemaJsonString을 반환하지 않아 프론트엔드에서 생성"
            );
          }

          if (!responseData.emailRecipientsJson && emailRecipients.length > 0) {
            responseData.emailRecipientsJson = JSON.stringify(emailRecipients);
            console.log(
              "⚠️ 백엔드가 emailRecipientsJson을 반환하지 않아 프론트엔드에서 생성"
            );
          }

          // React Query 캐시 수동 업데이트
          queryClient.setQueryData(
            ["templates"],
            (oldData: Template[] | undefined) => {
              if (!oldData) return [responseData];
              return [...oldData, responseData];
            }
          );

          console.log("✅ React Query 캐시 업데이트 완료");

          dispatch({ type: "RESET" });
          await alert("템플릿이 생성되었습니다.");
        },
        onError: async (error: any) => {
          console.error("템플릿 생성 실패:", error);
          console.error("응답 데이터:", error?.response?.data);
          const errorMessage =
            error?.response?.data?.errorMessage ||
            error?.message ||
            "템플릿 생성에 실패했습니다.";
          await alert(errorMessage);
        },
      });
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = await confirm("정말 삭제하시겠습니까?");
    if (!confirmed) return;

    deleteTemplate(id, {
      onSuccess: async () => {
        await alert("템플릿이 삭제되었습니다.");
      },
      onError: async () => {
        await alert("템릿 삭제에 실패했습니다.");
      },
    });
  };

  if (isLoading && !templates.length) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f1f3f5]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0088FF]"></div>
      </div>
    );
  }

  return (
    <div className="bg-[#f1f3f5] h-screen w-full relative overflow-hidden">
      <div className="bg-[#f1f3f5] w-full max-w-[768px] mx-auto relative h-full flex flex-col">
        {/* Header - Toolbar */}
        <div className="flex items-center justify-between px-4 pt-4 pb-3">
          <button
            type="button"
            onClick={() => navigate("/main")}
            className="flex items-center"
          >
            <img
              src="/coremeetlogo.png"
              alt="Core Meet Logo"
              className="h-[50px] w-auto object-contain"
            />
          </button>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/profile")}
              className="w-6 h-6 flex items-center justify-center"
              aria-label="프로필"
            >
              <div className="w-6 h-6">
                <svg
                  className="block size-full"
                  fill="none"
                  preserveAspectRatio="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    d={svgPathsProfile.p82039c0}
                    stroke="#111111"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                  <path
                    d={svgPathsProfile.p2c19cb00}
                    stroke="#111111"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                </svg>
              </div>
            </button>
            <button
              type="button"
              onClick={() => logout()}
              className="w-6 h-6 flex items-center justify-center"
              aria-label="로그아웃"
            >
              <LogOut className="w-5 h-5 text-[#111]" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-4 py-6 flex-1 overflow-hidden">
          <div className="rounded-xl p-6 h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-[#0088FF] text-[20px] font-semibold">
                회의록 양식 관리
              </h2>
              {state.mode === "list" && (
                <button
                  onClick={() => dispatch({ type: "START_CREATE" })}
                  className="flex items-center gap-2 bg-[#0088FF] text-white px-4 py-2 rounded-lg hover:bg-[#0077DD] transition-colors whitespace-nowrap"
                >
                  <Plus className="w-5 h-5" />새 양식 만들기
                </button>
              )}
            </div>

            {/* Form */}
            {(state.mode === "create" || state.mode === "edit") && (
              <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
                <TemplateForm
                  formData={state.formData}
                  dispatch={dispatch}
                  onSave={handleSave}
                  onCancel={() => dispatch({ type: "CANCEL" })}
                  isSubmitting={isCreating || isUpdating}
                  userEmail={user?.email || ""}
                />
              </div>
            )}

            {/* Preview */}
            {state.mode === "preview" && state.previewingTemplate && (
              <div className="flex-1 overflow-hidden">
                <TemplatePreview
                  template={state.previewingTemplate}
                  onClose={() => dispatch({ type: "CANCEL" })}
                  onEdit={() =>
                    dispatch({
                      type: "START_EDIT",
                      template: state.previewingTemplate!,
                    })
                  }
                  userEmail={user?.email}
                />
              </div>
            )}

            {/* Template List */}
            {state.mode === "list" && (
              <div className="flex-1 overflow-hidden">
                <TemplateList
                  templates={templates}
                  onEdit={(template) =>
                    dispatch({ type: "START_EDIT", template })
                  }
                  onDelete={handleDelete}
                  onPreview={(template) =>
                    dispatch({ type: "START_PREVIEW", template })
                  }
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
