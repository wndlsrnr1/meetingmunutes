import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Search, Mic, LogOut } from 'lucide-react';
import { useMeetings, useDeleteMeeting } from '../../../hooks/meetings/useMeetings';
import { useLogout } from '../../../hooks/auth/useLogout';
import { confirm } from '../../../utils/alertService';
import svgPaths from '../../../imports/svg-qda68o638d';
import svgPathsProfile from '../../../imports/svg-tmpp8oqopu';
import logoImg from '@/assets/219813deda7d218c030e490612865690a2081f47.png';
import MeetingDocument from '../../../components/MeetingDocument';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export default function RecordsPage() {
  const navigate = useNavigate();
  const { mutate: logout } = useLogout();
  const { mutate: deleteMeeting } = useDeleteMeeting();
  const [searchQuery, setSearchQuery] = useState('');
  const [meetings, setMeetings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const meetingRef = useRef<HTMLDivElement>(null);

  // localStorage에서 회의록 불러오기
  useEffect(() => {
    const loadMeetings = () => {
      try {
        const storedMeetings = JSON.parse(localStorage.getItem('meetings') || '[]');
        setMeetings(storedMeetings);
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to load meetings from localStorage:', error);
        setMeetings([]);
        setIsLoading(false);
      }
    };

    //  로드
    loadMeetings();

    // storage 이벤트 리스너로 다른 탭/창에서의 변경사항 감지
    window.addEventListener('storage', loadMeetings);
    
    // 포커스 이벤트로 페이지 돌아올 때 새로고침
    window.addEventListener('focus', loadMeetings);

    return () => {
      window.removeEventListener('storage', loadMeetings);
      window.removeEventListener('focus', loadMeetings);
    };
  }, []);

  // 검색 필터링
  const filteredMeetings = searchQuery
    ? meetings.filter(meeting => 
        meeting.title?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : meetings;

  // 회의록 다운로드 함수
  const downloadMeeting = async (meeting: any) => {
    try {
      // 숨겨진 div 생성 - 컨텐츠 너비에 맞춤
      const div = document.createElement('div');
      div.style.position = 'fixed';
      div.style.left = '-9999px';
      div.style.top = '0';
      div.style.width = '370px'; // MeetingDocument 컴포넌트의 실제 너비
      div.style.background = '#ffffff';
      div.style.padding = '0';
      document.body.appendChild(div);

      // MeetingDocument 컴포넌트 렌더링
      const { createRoot } = await import('react-dom/client');
      const root = createRoot(div);
      
      await new Promise<void>((resolve) => {
        root.render(
          <MeetingDocument meeting={meeting} />
        );
        // 렌더링 완료 대기
        setTimeout(() => resolve(), 500);
      });

      // html2canvas로 캡처
      const canvas = await html2canvas(div, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        width: 370,
        windowWidth: 370,
      });

      // PDF 생성
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const imgData = canvas.toDataURL('image/png', 1.0);
      const imgWidth = 210; // A4 너비 (mm)
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight, undefined, 'FAST');
      
      // PDF 다운로드
      pdf.save(`${meeting.title || '회의록'}_${new Date(meeting.date).toLocaleDateString('ko-KR')}.pdf`);

      // 정리
      root.unmount();
      document.body.removeChild(div);
    } catch (error) {
      console.error('PDF 생성 실패:', error);
      alert('PDF 생성에 실패했습니다.');
    }
  };

  // 회의록 삭제 함수
  const handleDeleteMeeting = async (meetingId: string) => {
    const confirmed = await confirm('회의록을 삭제하시겠습?');
    if (confirmed) {
      deleteMeeting(meetingId, {
        onSuccess: () => {
          // 삭제 ���공 후 컬 상태도 업데이트
          setMeetings(prev => prev.filter(m => m.id !== meetingId));
        },
        onError: (error) => {
          console.error('Failed to delete meeting:', error);
          alert('회의록 삭제에 실패했습니다. 다시 시도해주세요.');
        }
      });
    }
  };

  // 날짜 포맷팅
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };

  // 시간 포맷팅
  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f1f3f5]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0088FF]"></div>
      </div>
    );
  }

  return (
    <div className="bg-[#f1f3f5] min-h-screen w-full relative overflow-x-hidden">
      <div className="bg-[#f1f3f5] w-full max-w-[768px] mx-auto relative min-h-screen pb-12">
        {/* Header - Toolbar */}
        <div className="flex items-center justify-between px-4 pt-4 pb-3">
          <button
            type="button"
            onClick={() => navigate('/main')}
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
              onClick={() => navigate('/profile')}
              className="w-6 h-6 flex items-center justify-center"
              aria-label="프로필"
            >
              <div className="w-6 h-6">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
                  <path d={svgPathsProfile.p82039c0} stroke="#111111" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                  <path d={svgPathsProfile.p2c19cb00} stroke="#111111" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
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

        {/* Search Bar */}
        <div className="px-4 mt-4">
          <div className="bg-[rgba(120,120,128,0.16)] rounded-full px-4 py-[11px] flex items-center gap-2">
            <Search className="w-5 h-5 text-[#999]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search"
              className="flex-1 bg-transparent font-['SF_Pro:Regular',sans-serif] text-[17px] text-[#111] placeholder:text-[#999] outline-none leading-[22px] tracking-[-0.08px]"
            />
            <Mic className="w-5 h-5 text-[#999]" />
          </div>
        </div>

        {/* Meeting Cards */}
        <div className="px-4 mt-6 pb-8 space-y-4">
          {filteredMeetings.length > 0 ? (
            filteredMeetings.map((meeting) => (
              <div
                key={meeting.id}
                className="bg-white rounded-[13px] p-4 relative cursor-pointer hover:bg-neutral-50 transition-colors"
                onClick={() => navigate(`/meeting/detail/${meeting.id}`)}
              >
                {/* Title */}
                <p className="font-['SF_Pro:Semibold',sans-serif] font-semibold text-[14px] text-[#111] leading-[1.2] tracking-[-0.08px] pr-16">
                  {meeting.title || '회의'}
                </p>

                {/* Date and Time */}
                <div className="flex items-center gap-1 mt-[6px]">
                  <p className="font-['SF_Pro:Regular',sans-serif] text-[9px] text-[#868e96] leading-[1.2] tracking-[-0.08px]">
                    {formatDate(meeting.date || '2025-12-03')}
                  </p>
                  <p className="font-['SF_Pro:Regular',sans-serif] text-[9px] text-[#868e96] leading-[1.2] tracking-[-0.08px]">
                    {formatTime(meeting.date)} - {formatTime(new Date(new Date(meeting.date).getTime() + meeting.duration * 1000).toISOString())}
                  </p>
                  <p className="font-['SF_Pro:Regular',sans-serif] text-[9px] text-[#868e96] leading-[1.2] tracking-[-0.08px]">
                    {meeting.participants?.length || 0}명 참석
                  </p>
                </div>

                {/* Main Agenda */}
                <div className="mt-4">
                  <span className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.08px]">
                    주요 요약:{' '}
                  </span>
                  <span className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#343a40] leading-[1.2] tracking-[-0.08px]">
                    {meeting.agenda || '회의 안건'}
                  </span>
                </div>

                {/* Summary */}
                <div className="mt-[6px]">
                  <span className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.08px]">
                    요약:{' '}
                  </span>
                  <span 
                    className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#343a40] tracking-[-0.08px]"
                    style={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      lineHeight: '1.4',
                      maxHeight: 'calc(1.4em * 2)'
                    }}
                  >
                    {meeting.summary || '회의 내용 요약'}
                  </span>
                </div>

                {/* Participants */}
                <div className="mt-[6px]">
                  <span className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.08px]">
                    참석자:{' '}
                  </span>
                  <span className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#343a40] leading-[1.2] tracking-[-0.08px]">
                    {meeting.participants?.join(', ') || '참석자 정보 없음'}
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="absolute top-4 right-4 flex items-center gap-2">
                  {/* Download Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      downloadMeeting(meeting);
                    }}
                    className="w-[22px] h-[22px]"
                    aria-label="다운로드"
                  >
                    <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 22 22">
                      <path d={svgPaths.p286f6f80} stroke="#0088FF" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                      <path d={svgPaths.p16404180} stroke="#0088FF" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                      <path d="M11 13.75V2.75" stroke="#0088FF" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                    </svg>
                  </button>

                  {/* Delete Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteMeeting(meeting.id);
                    }}
                    className="w-[22px] h-[22px]"
                    aria-label="삭제"
                  >
                    <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 22 22">
                      <path d="M2.75 5.5H4.58333H19.25" stroke="#FF5F57" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                      <path d={svgPaths.p39c3da00} stroke="#FF5F57" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                      <path d="M9.16667 10.0833V15.5833" stroke="#FF5F57" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                      <path d="M12.8333 10.0833V15.5833" stroke="#FF5F57" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                    </svg>
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <p className="font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#868e96]">
                {searchQuery ? '검색 결과가 없습니다.' : '회의 기록이 없습니다.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}