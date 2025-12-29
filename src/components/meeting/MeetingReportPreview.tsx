import { X } from 'lucide-react';
import { TranscriptItem } from '../../api/modules/meetings';
import { getKoreanDate } from '../../utils/dateUtils';

interface MeetingReportPreviewProps {
  onClose: () => void;
  title: string;
  transcript: TranscriptItem[];
}

export function MeetingReportPreview({ onClose, title, transcript }: MeetingReportPreviewProps) {
  const speakers = Array.from(new Set(transcript.filter(t => t && t.speaker).map(t => t.speaker)));
  const schedules = transcript.filter(t => t && t.id && t.isSchedule);
  const userEmail = 'user@example.com'; // TODO: Get from auth context
  
  // 한국 시간대 기준 현재 날짜/시간
  const koreanDate = getKoreanDate();
  const currentDate = koreanDate.toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between z-10">
          <h2 className="text-gray-900 flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-indigo-600" />
            회의보고서 미리보기
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Preview Content - A4 Paper Style */}
        <div className="p-8 bg-gray-100">
          <div className="bg-white shadow-lg border border-gray-300 mx-auto" style={{ width: '210mm', minHeight: '297mm', padding: '20mm' }}>
            {/* Logo Section - Top Left as default */}
            <div className="mb-8 flex justify-start">
              <div className="w-32 h-16 bg-gray-100 rounded flex items-center justify-center text-gray-400 border-2 border-dashed border-gray-300">
                <Image className="w-6 h-6" />
              </div>
            </div>

            {/* Header */}
            <div className="text-center mb-8 border-b-4 border-indigo-600 pb-4">
              <h1 className="text-gray-900 mb-2">{template?.name || '회의록'}</h1>
              <p className="text-gray-600">{template?.department || '부서/팀'}</p>
            </div>

            {/* Meeting Details */}
            <div className="space-y-6">
              {/* 작성자(회의보고자) */}
              <div className="border-b border-gray-200 pb-4">
                <div className="flex items-start">
                  <div className="w-40 text-gray-700 flex-shrink-0">작성자(회의보고자)</div>
                  <div className="flex-1 text-gray-800">{userEmail}</div>
                </div>
              </div>

              {/* 회의참석자 */}
              <div className="border-b border-gray-200 pb-4">
                <div className="flex items-start">
                  <div className="w-40 text-gray-700 flex-shrink-0">회의참석자</div>
                  <div className="flex-1 text-gray-800">
                    {speakers.length > 0 ? speakers.join(', ') : '(회의 진행 후 자동 입력)'}
                  </div>
                </div>
              </div>

              {/* 회의진행일 */}
              <div className="border-b border-gray-200 pb-4">
                <div className="flex items-start">
                  <div className="w-40 text-gray-700 flex-shrink-0">회의진행일</div>
                  <div className="flex-1 text-gray-800">{currentDate}</div>
                </div>
              </div>

              {/* 회의제목 */}
              <div className="border-b border-gray-200 pb-4">
                <div className="flex items-start">
                  <div className="w-40 text-gray-700 flex-shrink-0">회의제목</div>
                  <div className="flex-1 text-gray-800">
                    {title || '(회의 진행 후 자동 입력)'}
                  </div>
                </div>
              </div>

              {/* 회의내용요약 */}
              <div className="border-b border-gray-200 pb-4">
                <div>
                  <div className="text-gray-700 mb-2">회의내용요약</div>
                  <div className="text-gray-800 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                    {summary || '회의 진행 후 AI가 자동으로 요약을 생성합니다'}
                  </div>
                </div>
              </div>

              {/* 회의전체내용 */}
              <div className="border-b border-gray-200 pb-4">
                <div>
                  <div className="text-gray-700 mb-2">회의전체내용</div>
                  <div className="text-gray-800 p-4 bg-gray-50 rounded-lg border border-gray-200 min-h-[200px]">
                    {transcript.length > 0 ? (
                      <div className="space-y-3">
                        {transcript.filter(line => line && line.id).map((line) => (
                          <div key={line.id} className="border-l-4 border-indigo-600 pl-3">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-indigo-600">{line.speaker}</span>
                              <span className="text-gray-500">{line.timestamp}</span>
                            </div>
                            <p className="text-gray-800">{line.text}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-400 italic">회의 진행 중 STT로 변환된 전체 내용이 여기에 표시됩니다</p>
                    )}
                  </div>
                </div>
              </div>

              {/* 회의일정확인 */}
              <div className="border-b border-gray-200 pb-4">
                <div>
                  <div className="text-gray-700 mb-2">회의일정확인</div>
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    {schedules.length > 0 ? (
                      <div className="space-y-2">
                        {schedules.map((schedule) => (
                          <div key={schedule.id} className="flex items-start gap-2">
                            <Calendar className="w-4 h-4 text-green-600 mt-1 flex-shrink-0" />
                            <div>
                              <span className="text-green-700">{schedule.speaker}:</span>
                              <span className="text-gray-800 ml-2">{schedule.text}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-400 italic">회의 중 언급된 일정이 자동으로 추출되어 표시됩니다</p>
                    )}
                  </div>
                </div>
              </div>

              {/* 회의기타정보 */}
              <div className="border-b border-gray-200 pb-4">
                <div>
                  <div className="text-gray-700 mb-2">회의기타정보</div>
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-indigo-600" />
                        <p className="text-gray-700">총 {speakers.length}명 참석</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-indigo-600" />
                        <p className="text-gray-700">총 {transcript.length}개 발언</p>
                      </div>
                      {template && (
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-indigo-600" />
                          <p className="text-gray-700">템플릿: {template.name}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-12 pt-6 border-t border-gray-300 text-center text-gray-500">
              <p>이 문서는 자동으로 생성된 회의록입니다.</p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}