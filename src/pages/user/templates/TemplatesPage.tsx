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
import logoImg from "@/assets/219813deda7d218c030e490612865690a2081f47.png";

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
    logoPositions?: string[]; // 여러 위치 선택 가능
    authorEmail?: string;
    recipientEmails?: string[]; // 회의록 수신자 이메일 목록 ← 이 줄 추가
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
        | "logoPositions"
        | "authorEmail";
      value: string | boolean | string[];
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
            { name: "결정 사��", selected: true },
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
          department: action.template.department,
          sections: action.template.sections.map((section) => ({
            name: section,
            selected: true,
          })),
          isDefault: action.template.isDefault,
          logoPreview: action.template.logoUrl,
          logoPositions: action.template.logoPosition
            ? [action.template.logoPosition]
            : [],
          authorEmail: action.template.authorEmail,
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
    // 선택된 섹션만 필터링
    const selectedSections = state.formData.sections
      .filter((section) => section.selected)
      .map((section) => section.name);

    const saveData = {
      name: state.formData.name,
      description: state.formData.description,
      department: state.formData.department,
      sections: selectedSections,
      isDefault: state.formData.isDefault,
      logoUrl: state.formData.logoPreview,
      logoPositions: state.formData.logoPositions || [], // 여러 위치 저장
      authorEmail: state.formData.authorEmail || user?.email || "",
    };

    if (state.mode === "edit" && state.editingId) {
      updateTemplate(
        { id: state.editingId, ...saveData },
        {
          onSuccess: async () => {
            dispatch({ type: "RESET" });
            await alert("템플릿이 수정되었습니다.");
          },
          onError: async () => {
            await alert("템플릿 수정에 실패했습니다.");
          },
        }
      );
    } else if (state.mode === "create") {
      createTemplate(saveData, {
        onSuccess: async () => {
          dispatch({ type: "RESET" });
          await alert("템플릿이 생성되었습니다.");
        },
        onError: async () => {
          await alert("템플릿 생성에 실패했습니다.");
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
        await alert("템플릿 삭제에 실패했습니다.");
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
              src={logoImg}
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
