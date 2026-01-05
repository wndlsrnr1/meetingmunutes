import { useReducer } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, LogOut } from "lucide-react";
import {
  useTemplates,
  useCreateTemplate,
  useUpdateTemplate,
  useDeleteTemplate,
} from "../../../hooks/templates/useTemplates";
import { useLogout } from "../../../hooks/auth/useLogout";
import { useAppSelector } from "../../../store/hooks";
import { Template } from "../../../api/modules/templates";
import TemplateForm from "./components/TemplateForm";
import TemplateList from "./components/TemplateList";
import TemplatePreview from "./components/TemplatePreview";
import { alert, confirm } from "../../../utils/alertService";
import svgPaths from "../../../imports/svg-7p9jyejf2l";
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
    logoPosition?: string; // 단일 위치 (Swagger 스펙대로 수정)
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
            { name: "참자", selected: true },
            { name: "주요 요약", selected: true },
            { name: "결정 항목", selected: true },
            { name: "향후 일정", selected: true },
          ],
          isDefault: false,
        },
      };

    case "START_EDIT":
      return {
        mode: "edit",
        editingId: action.template.id,
        previewingTemplate: null,
        formData: {
          name: action.template.name,
          description: action.template.description,
          department: action.template.departmentName || "", // departmentName으로 읽기
          sections: action.template.sections.map((section) => ({
            name: section,
            selected: true,
          })),
          isDefault: action.template.isDefault,
          logoPreview: action.template.logoUrl,
          logoPosition: action.template.logoPosition || "",
          authorEmail: action.template.authorEmail,
          emailRecipients: action.template.emailRecipientsJson
            ? JSON.parse(action.template.emailRecipientsJson)
            : [], // JSON string 파싱
        },
      };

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
        selected: !newSections[action.index].selected,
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
  const { data: templates = [], isLoading } = useTemplates();
  const { mutate: createTemplate, isPending: isCreating } = useCreateTemplate();
  const { mutate: updateTemplate, isPending: isUpdating } = useUpdateTemplate();
  const { mutate: deleteTemplate } = useDeleteTemplate();
  const { mutate: logout } = useLogout();
  const user = useAppSelector((state) => state.user.currentUser);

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

    // 섹션별 사용 여부 boolean 필드 (필수)
    const sectionMap: Record<string, string> = {
      "회의 개요": "useMeetingOverview",
      참석자: "useParticipants",
      "주요 요약": "useSummary",
      "결정 항목": "useDecisions",
      "향후 일정": "useFutureSchedule",
    };

    // 모든 섹션 필드 초기화 (필수이므로 모두 false로라도 보내야 함)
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

    // 선택 필드도 모두 명시적으로 전송 (무조건 생성되게)
    formData.append("departmentName", state.formData.department?.trim() || "");
    formData.append("description", state.formData.description?.trim() || "");

    // 로고 파일과 로고 위치 (파일이 있을 때만 둘 다 전송)
    if (state.formData.logoFile) {
      formData.append("logoFile", state.formData.logoFile);
      // 로고 파일이 있을 때만 logoPosition 전송
      const position = state.formData.logoPosition?.trim() || "top-left";
      const enumPosition = position.toUpperCase().replace("-", "_");
      formData.append("logoPosition", enumPosition);
    }

    // 이메일 수신자 - 값이 있을 때만 전송
    const emailRecipients =
      state.formData.emailRecipients?.filter((email) => email.trim()) || [];
    if (emailRecipients.length > 0) {
      formData.append("emailRecipientsJson", JSON.stringify(emailRecipients));
    }

    // isDefault - true일 때만 전송
    if (state.formData.isDefault) {
      formData.append("isDefault", "true");
    }

    console.log("=== 템플릿 저장 시도 (선택 필드 최소화) ===");
    console.log("FormData 내용:");
    for (const [key, value] of formData.entries()) {
      console.log(`  ${key}:`, value);
    }
    console.log("====================");

    if (state.mode === "edit" && state.editingId) {
      updateTemplate(
        { id: state.editingId, formData },
        {
          onSuccess: async () => {
            dispatch({ type: "RESET" });
            await alert("템플릿이 수정되었습니다.");
          },
          onError: async (error: any) => {
            console.error("템플릿 수정 실패:", error);
            console.error("응답 데이터:", error?.response?.data);
            const errorMessage =
              error?.response?.data?.errorMessage ||
              error?.message ||
              "템플릿 수정에 실패했습니다.";
            await alert(errorMessage);
          },
        }
      );
    } else if (state.mode === "create") {
      createTemplate(formData, {
        onSuccess: async () => {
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

  if (isLoading) {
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
