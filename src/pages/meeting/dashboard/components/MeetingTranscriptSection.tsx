import { useState, useRef, useEffect } from 'react';
import { Send, FileText, Calendar, Users, MessageSquare, Eye, Table } from 'lucide-react';
import { TranscriptLine } from '../DashboardPage';
import { alert } from '../../../../utils/alertService';
import { ScheduleCalendarModal } from '../../../../components/meeting/ScheduleCalendarModal';
import { MeetingReportPreview } from '../../../../components/meeting/MeetingReportPreview';
import { getKoreanDate } from '../../../../utils/dateUtils';

interface Template {
  id: string;
  name: string;
  department: string;
}

interface MeetingTranscriptSectionProps {
  transcript: TranscriptLine[];
  isRecording: boolean;
  selectedTemplate: Template | null;
  meetingTitle: string;
  emailConfig: {
    ccEmails: string;
    managerEmail: string;
  };
}

export function MeetingTranscriptSection({
  transcript,
  isRecording,
  selectedTemplate,
  meetingTitle,
  emailConfig
}: MeetingTranscriptSectionProps) {
  const [showDocument, setShowDocument] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const transcriptEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript]);

  const speakers = Array.from(new Set(transcript.filter(t => t && t.speaker).map(t => t.speaker)));
  const schedules = transcript.filter(t => t && t.id && t.isSchedule);
  
  const summary = transcript.length > 0 
    ? "프로젝트 진행 상황 점검 및 향후 일정 논의. 현재 70% 완료, 다음 주 베타 버전 출시 예정."
    : "";

  const handleSendEmail = async () => {
    const { ccEmails, managerEmail } = emailConfig;
    const emails = [ccEmails, managerEmail].filter(email => email);

    if (emails.length > 0) {
      await alert(`다음 이메일 주소로 회의록이 발송됩니다:\\n${emails.join('\\n')}`);
      // TODO: Implement actual email sending with backend
    } else {
      await alert('이메일 주소를 설정해주세요.');
    }
  };

  const handleGenerateDocument = async () => {
    await alert('회의록 문서가 생성되었습니다.');
    // TODO: Implement actual document generation
  };

  const handlePreviewDocument = () => {
    setShowPreview(true);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-indigo-600 flex items-center gap-2">
          <MessageSquare className="w-6 h-6" />
          실시간 회의내용 확인
        </h2>
      </div>

      {/* Live Transcript - Always shows first */}
      <div className="mb-6">
        <h3 className="text-gray-900 mb-3">실시간 대화 내용</h3>
        <div className="bg-gray-50 rounded-lg p-4 h-64 overflow-y-auto">
          {transcript.length === 0 ? (
            <p className="text-gray-500 text-center mt-10">
              {isRecording ? '대화를 기록 중...' : '회의를 시작하면 여기에 내용이 표시됩니다'}
            </p>
          ) : (
            <div className="space-y-3">
              {transcript.filter(line => line).map((line) => (
                <div key={line.id} className="border-l-4 border-indigo-600 pl-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-indigo-600">{line.speaker}</span>
                    <span className="text-gray-500">{line.timestamp}</span>
                  </div>
                  <p className={`text-gray-800 ${line.isSchedule ? 'font-semibold' : ''}`}>
                    {line.text}
                  </p>
                </div>
              ))}
              <div ref={transcriptEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Meeting Info Sections - Show after recording */}
      {transcript.length > 0 && (
        <>
          {/* Meeting Title */}
          <div className="mb-6 pb-4 border-b border-gray-200">
            <h3 className="text-gray-900 mb-2">회의 제목</h3>
            <div className="bg-blue-50 rounded-lg p-3">
              <p className="text-gray-800">{meetingTitle || '(제목 미정)'}</p>
            </div>
          </div>

          {/* Meeting Date */}
          <div className="mb-6 pb-4 border-b border-gray-200">
            <h3 className="text-gray-900 mb-2">회의 진행 날짜</h3>
            <div className="bg-blue-50 rounded-lg p-3">
              <p className="text-gray-800">{getKoreanDate().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })}</p>
            </div>
          </div>

          {/* Meeting Summary */}
          <div className="mb-6 pb-4 border-b border-gray-200">
            <h3 className="text-gray-900 mb-2">회의 요약</h3>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-gray-800">{summary}</p>
            </div>
          </div>

          {/* Meeting Minutes Generation - Moved before Email Send */}
          <div className="mb-6 pb-4 border-b border-gray-200">
            <h3 className="text-gray-900 mb-2">회의보고서 작성</h3>
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <div className="border-b border-gray-200 pb-2">
                <p className="text-gray-700">참석자</p>
                <p className="text-gray-800 mt-1">{speakers.join(', ')}</p>
              </div>
              <div className="border-b border-gray-200 pb-2">
                <p className="text-gray-700">주요 요약</p>
                <p className="text-gray-800 mt-1">프로젝트 진행 상황 점검</p>
              </div>
              {selectedTemplate && (
                <div className="pb-2">
                  <p className="text-gray-700">사용 양식</p>
                  <p className="text-gray-800 mt-1">{selectedTemplate.name} ({selectedTemplate.department})</p>
                </div>
              )}
            </div>
          </div>

          {/* Send Email Button - Moved up */}
          <div className="mb-6 pb-4 border-b border-gray-200">
            <h3 className="text-gray-900 mb-2">이메일 발송</h3>
          </div>

          {/* Schedule Generation */}
          {schedules.length > 0 && (
            <div className="mb-6 pb-4 border-b border-gray-200">
              <h3 className="text-gray-900 mb-3 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-600" />
                일정 생성
              </h3>
              <div className="space-y-2">
                {schedules.map((schedule) => (
                  <div
                    key={schedule.id}
                    className="bg-green-50 border border-green-200 rounded-lg p-3"
                  >
                    <div className="flex items-start gap-2">
                      <span className="text-green-600">{schedule.speaker}:</span>
                      <p className="text-gray-800">{schedule.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => setShowScheduleModal(true)}
                className="hidden lg:flex w-full items-center justify-center gap-2 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors mt-3"
              >
                <Table className="w-5 h-5" />
                일정표로 이동
              </button>
            </div>
          )}

          {/* Other/Additional Info */}
          <div className="mb-6">
            <h3 className="text-gray-900 mb-2">회의기타요약</h3>
            <div className="bg-gray-50 rounded-lg p-4 mb-3">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-600" />
                  <p className="text-gray-700">총 {speakers.length}명 참석</p>
                </div>
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-indigo-600" />
                  <p className="text-gray-700">총 {transcript.length}개 발언</p>
                </div>
                {selectedTemplate && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-indigo-600" />
                    <p className="text-gray-700">템플릿: {selectedTemplate.name}</p>
                  </div>
                )}
              </div>
            </div>
            
            {/* Buttons moved to bottom of this section */}
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleGenerateDocument}
                  className="flex items-center justify-center gap-1 sm:gap-2 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors"
                >
                  <FileText className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                  <span className="text-sm sm:text-base whitespace-nowrap">보고서 작성</span>
                </button>
                <button
                  onClick={handlePreviewDocument}
                  className="flex items-center justify-center gap-1 sm:gap-2 bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 transition-colors"
                >
                  <Eye className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                  <span className="text-sm sm:text-base whitespace-nowrap">미리보기</span>
                </button>
              </div>
              <button
                onClick={handleSendEmail}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Send className="w-5 h-5" />
                이메일 발송
              </button>
            </div>
          </div>
        </>
      )}

      {/* Schedule Calendar Modal */}
      {showScheduleModal && (
        <ScheduleCalendarModal
          schedules={schedules}
          onClose={() => setShowScheduleModal(false)}
        />
      )}

      {/* Meeting Report Preview */}
      {showPreview && (
        <MeetingReportPreview
          isOpen={showPreview}
          onClose={() => setShowPreview(false)}
          template={selectedTemplate}
          transcript={transcript}
          meetingTitle={meetingTitle}
          summary={summary}
        />
      )}
    </div>
  );
}