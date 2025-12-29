import { FileText, Calendar, Clock, Users, ChevronRight } from 'lucide-react';
import { Meeting } from '../../api/modules/meetings';
import { formatDate, formatDuration } from '../../utils/dateUtils';

interface MeetingCardProps {
  meeting: Meeting;
  onClick: (id: string) => void;
}

const getStatusBadge = (status: Meeting['status']) => {
  const styles = {
    ongoing: 'bg-green-100 text-green-600',
    completed: 'bg-blue-100 text-blue-600',
    cancelled: 'bg-gray-100 text-gray-600',
  };

  const labels = {
    ongoing: '진행 중',
    completed: '완료',
    cancelled: '취소됨',
  };

  return (
    <span className={`px-3 py-1 rounded-full text-sm ${styles[status]}`}>
      {labels[status]}
    </span>
  );
};

export default function MeetingCard({ meeting, onClick }: MeetingCardProps) {
  return (
    <div
      onClick={() => onClick(meeting.id)}
      className="p-6 border border-gray-200 rounded-lg hover:shadow-lg hover:border-indigo-300 transition-all cursor-pointer"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3 flex-1">
          <FileText className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
          <div className="flex-1 min-w-0">
            <h3 className="text-gray-900 mb-2 truncate">{meeting.title}</h3>
            {meeting.summary && (
              <p className="text-gray-600 overflow-hidden" style={{
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                lineHeight: '1.5em',
                maxHeight: '3em'
              }}>{meeting.summary}</p>
            )}
          </div>
        </div>
        {getStatusBadge(meeting.status)}
      </div>

      <div className="space-y-2 text-gray-600">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4" />
          <span>{formatDate(meeting.date)}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          <span>{formatDuration(meeting.duration)}</span>
        </div>
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4" />
          <span>{meeting.participants.length}명 참여</span>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-end text-indigo-600">
        <span className="text-sm">자세히 보기</span>
        <ChevronRight className="w-4 h-4 ml-1" />
      </div>
    </div>
  );
}