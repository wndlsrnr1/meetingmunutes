import { X, Calendar } from 'lucide-react';
import { TranscriptLine } from '../../pages/meeting/dashboard/DashboardPage';
import { alert } from '../../utils/alertService';

interface ScheduleCalendarModalProps {
  schedules: TranscriptLine[];
  onClose: () => void;
}

export function ScheduleCalendarModal({ schedules, onClose }: ScheduleCalendarModalProps) {
  const today = new Date();
  
  // Parse schedule data
  const parseSchedule = (schedule: TranscriptLine) => {
    const scheduledDate = new Date(today);
    
    // Simple logic: add days based on mentions in text
    if (schedule.text.includes('다음 주 월요일')) {
      const daysUntilMonday = (8 - today.getDay()) % 7 || 7;
      scheduledDate.setDate(today.getDate() + daysUntilMonday);
    } else if (schedule.text.includes('다음 주 화요일')) {
      const daysUntilTuesday = (9 - today.getDay()) % 7 || 7;
      scheduledDate.setDate(today.getDate() + daysUntilTuesday);
    } else if (schedule.text.includes('이번 주 금요일')) {
      const daysUntilFriday = (5 - today.getDay() + 7) % 7;
      scheduledDate.setDate(today.getDate() + daysUntilFriday);
    }
    
    // Extract time from text
    let timeStr = '-';
    if (schedule.text.includes('오후 2시')) {
      timeStr = '14:00';
    } else if (schedule.text.includes('오후 3시')) {
      timeStr = '15:00';
    } else if (schedule.text.includes('오전 10시')) {
      timeStr = '10:00';
    }
    
    return {
      date: scheduledDate,
      time: timeStr,
      content: schedule.text,
      speaker: schedule.speaker
    };
  };

  const parsedSchedules = schedules.map(parseSchedule);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <h2 className="text-indigo-600 flex items-center gap-2">
            <Calendar className="w-6 h-6" />
            일정 목록
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Schedule Table */}
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-indigo-50">
                  <th className="border border-gray-300 px-4 py-3 text-left text-gray-900">
                    번호
                  </th>
                  <th className="border border-gray-300 px-4 py-3 text-left text-gray-900">
                    날짜
                  </th>
                  <th className="border border-gray-300 px-4 py-3 text-left text-gray-900">
                    시간
                  </th>
                  <th className="border border-gray-300 px-4 py-3 text-left text-gray-900">
                    일정 내용
                  </th>
                  <th className="border border-gray-300 px-4 py-3 text-left text-gray-900">
                    담당자
                  </th>
                </tr>
              </thead>
              <tbody>
                {parsedSchedules.map((schedule, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="border border-gray-300 px-4 py-3 text-gray-800">
                      {index + 1}
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-800">
                      {schedule.date.toLocaleDateString('ko-KR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        weekday: 'short'
                      })}
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-600">
                      {schedule.time}
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-800">
                      {schedule.content}
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-indigo-600">
                      {schedule.speaker}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Summary Info */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="text-blue-900 mb-2">📌 일정 요약</h3>
            <div className="text-blue-800 space-y-1">
              <p>• 총 {parsedSchedules.length}개의 일정이 생성되었습니다</p>
              <p>• 일정은 자동으로 추출되었으며 확인이 필요합니다</p>
              <p>• 이메일 발송 시 일정 목록이 포함됩니다</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
          >
            닫기
          </button>
          <button
            onClick={async () => {
              await alert('일정이 캘린더에 추가되었습니다.');
              onClose();
            }}
            className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            캘린더에 추가
          </button>
        </div>
      </div>
    </div>
  );
}