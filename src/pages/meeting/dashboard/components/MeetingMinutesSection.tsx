import { FileText, ChevronDown } from 'lucide-react';
import { Template } from '../../../../store/slices/templateSlice';

interface MeetingMinutesSectionProps {
  templates: Template[];
  selectedTemplate: Template | null;
  onTemplateSelect: (template: Template | null) => void;
}

export function MeetingMinutesSection({
  templates,
  selectedTemplate,
  onTemplateSelect
}: MeetingMinutesSectionProps) {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6 w-full flex flex-col h-full">
      <h2 className="text-indigo-600 flex items-center gap-2 mb-6">
        <FileText className="w-8 h-8" />
        회의록 생성
      </h2>

      {/* Template Selection */}
      <div className="mb-6 flex-shrink-0">
        <label className="block text-gray-700 mb-3">
          회의록 양식 선택
        </label>
        <div className="relative">
          <select
            value={selectedTemplate?.id || ''}
            onChange={(e) => {
              const template = templates.find(t => t.id === e.target.value);
              onTemplateSelect(template || null);
            }}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent appearance-none bg-white pr-10"
          >
            <option value="">양식을 선택하세요</option>
            {templates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name} ({template.department})
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
        </div>
        {selectedTemplate && (
          <div className="mt-3 p-3 bg-indigo-50 rounded-lg">
            <p className="text-indigo-900">
              선택된 양식: <span className="font-semibold">{selectedTemplate.name}</span>
            </p>
            <p className="text-indigo-700 mt-1">
              부서: {selectedTemplate.department}
            </p>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
        <h3 className="text-green-900 mb-2">📌 안내사항</h3>
        <ul className="text-green-800 space-y-1">
          <li>• 회의록양식을 직접 만들 수 있습니다.</li>
          <li>• 회원정보보기에서 회의록 양식을 클릭하여 생성합니다.</li>
          <li>• 부서별,팀별,회의양식을 만들면 회의록이 자동생성됩니다.</li>
          <li>• 회의 종료 후 자동으로 이메일이 발송됩니다</li>
        </ul>
      </div>
    </div>
  );
}
