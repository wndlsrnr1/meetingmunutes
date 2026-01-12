import {
  FileText,
  Edit2,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Template } from "../../../../api/modules/templates";
import { useState } from "react";

interface TemplateListProps {
  templates: Template[];
  onEdit: (template: Template) => void;
  onDelete: (id: string) => void;
  onPreview: (template: Template) => void;
}

const ITEMS_PER_PAGE = 5;

export default function TemplateList({
  templates,
  onEdit,
  onDelete,
  onPreview,
}: TemplateListProps) {
  const [currentPage, setCurrentPage] = useState(1);

  // 안전한 템플릿 배열 처리 및 최신순 정렬 (생성일자 기준)
  const safeTemplates = (Array.isArray(templates) ? templates : []).sort(
    (a, b) => {
      // createdAt 필드가 있으면 그것을 기준으로 최신순 정렬
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA; // 최신순 (내림차순)
    }
  );

  // use* 필드들을 기반으로 섹션 목록 생성
  const getSectionsFromTemplate = (template: Template): string[] => {
    // 백엔드가 sections 배열을 제대로 반환하면 그것을 사용
    if (Array.isArray(template.sections) && template.sections.length > 0) {
      return template.sections;
    }

    // 그렇지 않으면 use* 필드들을 기반으로 생성
    const sections: string[] = [];
    if (template.useMeetingOverview) sections.push("회의 개요");
    if (template.useParticipants) sections.push("참석자");
    if (template.useSummary) sections.push("주요 요약");
    if (template.useDecisions) sections.push("결정 사항");
    if (template.useFutureSchedule) sections.push("향후 일정");

    // ✅ 커스텀 섹션 추가 (fieldsSchemaJson 배열)
    if (Array.isArray(template.fieldsSchemaJson)) {
      template.fieldsSchemaJson.forEach((field: any) => {
        if (field.name) {
          sections.push(field.name);
        }
      });
    } else if (template.fieldsSchemaJsonString) {
      // 문자열로 온 경우 파싱
      try {
        const customFields = JSON.parse(template.fieldsSchemaJsonString);
        if (Array.isArray(customFields)) {
          customFields.forEach((field: any) => {
            if (field.name) {
              sections.push(field.name);
            }
          });
        }
      } catch (error) {
        console.error("fieldsSchemaJsonString 파싱 실패:", error);
      }
    }

    return sections;
  };

  if (safeTemplates.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        등록된 양식이 없습니다. 새 양식을 만들어보세요.
      </div>
    );
  }

  // 페이지네이션 계산
  const totalPages = Math.ceil(safeTemplates.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentTemplates = safeTemplates.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // 페이지 변경 시 스크롤을 최상단으로
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="h-full flex flex-col">
      {/* Template List */}
      <div className="space-y-4 flex-1 overflow-y-auto custom-scrollbar pr-2">
        {currentTemplates.map((template) => {
          return (
            <div
              key={template.id}
              onClick={() => onPreview(template)}
              className="p-6 rounded-lg transition-all cursor-pointer border-2 border-gray-200 hover:shadow-md hover:border-[#0088FF]"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <FileText className="w-5 h-5 flex-shrink-0 text-indigo-600" />
                    <h3 className="flex-shrink-0 text-gray-900">
                      {template.name}
                    </h3>
                    {template.isDefault && (
                      <span className="flex-shrink-0 px-2 py-1 bg-indigo-100 text-indigo-600 rounded text-sm whitespace-nowrap">
                        기본
                      </span>
                    )}
                  </div>
                  <p className="text-gray-600 mb-1">
                    {template.departmentName}
                  </p>
                  <p className="text-gray-600 mb-3">{template.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {getSectionsFromTemplate(template).map((section, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 rounded-full text-sm whitespace-nowrap bg-gray-100 text-gray-700"
                      >
                        {section}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2 ml-4 flex-shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onPreview(template);
                    }}
                    className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
                    aria-label="미리보기"
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(template);
                    }}
                    className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                    aria-label="편집"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(template.id);
                    }}
                    className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                    aria-label="삭제"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          {/* Previous Button */}
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={`flex items-center justify-center w-9 h-9 rounded-lg transition-colors ${
              currentPage === 1
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Page Numbers */}
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`w-9 h-9 rounded-lg font-['SF_Pro:Medium',sans-serif] text-[14px] transition-colors ${
                  currentPage === page
                    ? "bg-[#0088FF] text-white"
                    : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                {page}
              </button>
            ))}
          </div>

          {/* Next Button */}
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`flex items-center justify-center w-9 h-9 rounded-lg transition-colors ${
              currentPage === totalPages
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
