import { Upload, Plus, X } from "lucide-react";
import { Template } from "../../../../api/modules/templates";
import { useRef, useState, useEffect } from "react";
import { getFullImageUrl } from "../../../../utils/imageUrl";

interface TemplateFormData {
  name: string;
  description: string;
  department: string;
  sections: Array<{ name: string; selected: boolean }>;
  isDefault: boolean;
  logoPreview?: string;
  logoFile?: File; // 파일 객체 추가
  logoPosition?: string; // 단일 위치
  authorEmail?: string;
  emailRecipients?: string[]; // 필드명 변경
}

type TemplateFormAction =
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
  | { type: "REMOVE_SECTION"; index: number };

interface TemplateFormProps {
  formData: TemplateFormData;
  dispatch: React.Dispatch<TemplateFormAction>;
  onSave: () => void;
  onCancel: () => void;
  isSubmitting: boolean;
  userEmail: string;
}

export default function TemplateForm({
  formData,
  dispatch,
  onSave,
  onCancel,
  isSubmitting,
  userEmail,
}: TemplateFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(
    formData.logoPreview || null
  );

  // formData.logoPreview가 변경될 때 로컬 상태 동기화
  useEffect(() => {
    setLogoPreview(formData.logoPreview || null);
  }, [formData.logoPreview]);

  // formData.logoPosition을 사용 (동기화)
  const logoPosition = formData.logoPosition || "top-left";

  // 디버깅: userEmail 확인
  console.log("TemplateForm - userEmail:", userEmail);
  console.log("TemplateForm - formData:", formData);
  console.log("TemplateForm - logoPosition:", logoPosition);

  const handleLogoClick = () => {
    fileInputRef.current?.click();
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const preview = reader.result as string;
        setLogoPreview(preview);
        dispatch({
          type: "UPDATE_FIELD",
          field: "logoPreview",
          value: preview,
        });
        dispatch({ type: "UPDATE_FIELD", field: "logoFile", value: file });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setLogoPreview(null);
    dispatch({ type: "UPDATE_FIELD", field: "logoPreview", value: "" });
    dispatch({ type: "UPDATE_FIELD", field: "logoFile", value: null });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleLogoPositionChange = (position: string) => {
    dispatch({ type: "UPDATE_FIELD", field: "logoPosition", value: position });
  };

  // 수신자 이메일 핸들러
  const emailRecipients = formData.emailRecipients || [];

  const handleAddRecipient = () => {
    const newRecipients = [...emailRecipients, ""];
    dispatch({
      type: "UPDATE_FIELD",
      field: "emailRecipients",
      value: newRecipients,
    });
  };

  const handleRemoveRecipient = (index: number) => {
    const newRecipients = emailRecipients.filter((_, i) => i !== index);
    dispatch({
      type: "UPDATE_FIELD",
      field: "emailRecipients",
      value: newRecipients,
    });
  };

  const handleRecipientChange = (index: number, value: string) => {
    const newRecipients = [...emailRecipients];
    newRecipients[index] = value;
    dispatch({
      type: "UPDATE_FIELD",
      field: "emailRecipients",
      value: newRecipients,
    });
  };

  return (
    <div className="mb-8 p-6 border border-gray-200 rounded-lg bg-gray-50">
      <div className="space-y-4">
        {/* 회사 로고 */}
        <div>
          <label className="block text-gray-700 mb-2">회사 로고</label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleLogoClick}
              className="px-4 py-2 bg-indigo-100 text-indigo-600 rounded-lg hover:bg-indigo-200 transition-colors"
            >
              파일 선택
            </button>
            {logoPreview && (
              <>
                <div className="relative w-16 h-16 border border-gray-300 rounded-lg overflow-hidden">
                  <img
                    src={logoPreview}
                    alt="로고 미리보기"
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      console.error("로고 이미지 로드 실패:", logoPreview);
                      e.currentTarget.src =
                        'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="64" height="64"%3E%3Crect width="64" height="64" fill="%23f0f0f0"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23999"%3E?%3C/text%3E%3C/svg%3E';
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleRemoveLogo}
                  className="px-3 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                >
                  제거
                </button>
              </>
            )}
          </div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleLogoChange}
            accept="image/*"
            className="hidden"
          />
        </div>

        {/* 로고 위치 */}
        <div>
          <label className="block text-gray-700 mb-2">로고 위치</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { key: "top-left", label: "상단 좌" },
              { key: "top-center", label: "상단 중" },
              { key: "top-right", label: "상단 우" },
              { key: "bottom-left", label: "하단 좌" },
              { key: "bottom-center", label: "하단 중" },
              { key: "bottom-right", label: "하단 우" },
            ].map((position) => {
              const isSelected = logoPosition === position.key;
              return (
                <button
                  key={position.key}
                  type="button"
                  onClick={() => handleLogoPositionChange(position.key)}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    isSelected
                      ? "bg-indigo-600 text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  {position.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-gray-700 mb-2">양식 이름</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) =>
              dispatch({
                type: "UPDATE_FIELD",
                field: "name",
                value: e.target.value,
              })
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="예: 프로젝트 회의"
          />
        </div>

        <div>
          <label className="block text-gray-700 mb-2">부서</label>
          <input
            type="text"
            value={formData.department}
            onChange={(e) =>
              dispatch({
                type: "UPDATE_FIELD",
                field: "department",
                value: e.target.value,
              })
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="예: 개발팀"
          />
        </div>

        <div>
          <label className="block text-gray-700 mb-2">설명</label>
          <textarea
            value={formData.description}
            onChange={(e) =>
              dispatch({
                type: "UPDATE_FIELD",
                field: "description",
                value: e.target.value,
              })
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            rows={2}
            placeholder="양식에 대한 설명을 입력하세요"
          />
        </div>

        <div>
          <label className="block text-gray-700 mb-2">섹션</label>
          <div className="space-y-2">
            {formData.sections.map((section, index) => (
              <div key={index} className="flex gap-2 items-center">
                <button
                  type="button"
                  onClick={() => dispatch({ type: "TOGGLE_SECTION", index })}
                  className={`flex items-center justify-center w-5 h-5 border-2 rounded transition-colors flex-shrink-0 ${
                    section.selected
                      ? "bg-indigo-600 border-indigo-600"
                      : "bg-white border-gray-300"
                  }`}
                >
                  {section.selected && (
                    <svg
                      className="w-3 h-3 text-white"
                      viewBox="0 0 12 10"
                      fill="none"
                    >
                      <path
                        d="M1 5L4.5 8.5L11 1.5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>
                <input
                  type="text"
                  value={section.name}
                  onChange={(e) =>
                    dispatch({
                      type: "UPDATE_SECTION",
                      index,
                      value: e.target.value,
                    })
                  }
                  className={`flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                    !section.selected ? "opacity-50" : ""
                  }`}
                  placeholder="섹션 이름"
                />
                <button
                  type="button"
                  onClick={() => dispatch({ type: "REMOVE_SECTION", index })}
                  className="px-3 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors flex-shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => dispatch({ type: "ADD_SECTION" })}
              className="w-full px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-indigo-500 hover:text-indigo-600 transition-colors"
            >
              + 섹션 추가
            </button>
          </div>
        </div>

        {/* 작성자 */}
        <div>
          <label className="block text-gray-700 mb-2">작성자</label>
          <input
            type="email"
            value={userEmail || ""}
            readOnly
            className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-700 cursor-not-allowed"
          />
        </div>

        {/* 회의록 수신자 */}
        <div>
          <label className="block text-gray-700 mb-2">회의록 수신자</label>
          <div className="space-y-2">
            {emailRecipients.length > 0
              ? emailRecipients.map((email, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) =>
                        handleRecipientChange(index, e.target.value)
                      }
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="이메일 주소를 입력하세요"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveRecipient(index)}
                      className="px-3 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors flex-shrink-0"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                ))
              : null}
            <button
              type="button"
              onClick={handleAddRecipient}
              className="w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-indigo-500 hover:text-indigo-600 transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              수신자 추가
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="isDefault"
            checked={formData.isDefault}
            onChange={(e) =>
              dispatch({
                type: "UPDATE_FIELD",
                field: "isDefault",
                value: e.target.checked,
              })
            }
            className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
          />
          <label htmlFor="isDefault" className="text-gray-700">
            기본 양식으로 설정
          </label>
        </div>

        <div className="flex gap-2">
          <button
            onClick={onSave}
            disabled={isSubmitting}
            className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            <Upload className="w-5 h-5" />
            {isSubmitting ? "저장 중..." : "저장"}
          </button>
          <button
            onClick={onCancel}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
          >
            취소
          </button>
        </div>
      </div>
    </div>
  );
}
