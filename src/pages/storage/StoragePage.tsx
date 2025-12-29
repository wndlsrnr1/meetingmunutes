import { useNavigate } from 'react-router-dom';
import { ChevronRight, HardDrive, LogOut } from 'lucide-react';
import { useAppSelector } from '../../store/hooks';
import { useLogout } from '../../hooks/auth/useLogout';
import svgPaths from '../../imports/svg-mobkozatue';
import svgPathsProfile from '../../imports/svg-tmpp8oqopu';
import logoImg from '@/assets/219813deda7d218c030e490612865690a2081f47.png';

export default function StoragePage() {
  const navigate = useNavigate();
  const { mutate: logout } = useLogout();
  const user = useAppSelector(state => state.user.currentUser);

  // Mock data - 백엔드 연결 전 초기 상태
  const isStorageActive = user?.storageSubscription?.isActive || false;
  const totalStorage = 1024; // GB (1TB)
  const usedStorage = 0; // 초기 상태: 0GB (백엔드 연결 전)
  const voiceStorage = 0; // GB
  const documentStorage = 0; // GB
  
  // 구매한 날짜 (Redux store에서 가져오거나 현재 날짜)
  const purchaseDate = user?.storageSubscription?.purchaseDate 
    ? new Date(user.storageSubscription.purchaseDate) 
    : new Date();
  
  // 1년 뒤 날짜 계산
  const expiryDate = new Date(purchaseDate);
  expiryDate.setFullYear(expiryDate.getFullYear() + 1);
  
  // 날짜 포맷: YYYY.MM.DD
  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}.${month}.${day}`;
  };
  
  const planStartDate = formatDate(purchaseDate);
  const planEndDate = formatDate(expiryDate);
  
  // 플랜 종료까지 남은 일수 계산
  const daysUntilExpiry = (() => {
    if (!isStorageActive) return 0;
    const today = new Date();
    const diffTime = expiryDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  })();

  // 사용량 퍼센트 계산
  const usagePercent = isStorageActive ? (usedStorage / totalStorage) * 100 : 0;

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

        <div className="px-4 mt-6">
          {/* Title */}
          <p className="font-['SF_Pro:Semibold',sans-serif] text-[20px] text-[#111] mb-4 font-bold font-normal">
            데이터 저장공간
          </p>

          {/* Storage Card */}
          <div className="bg-white rounded-[11px] p-6 mb-6">
            {/* Storage Info - 상단 */}
            <div className="mb-4">
              <p className="font-['SF_Pro:Medium',sans-serif] text-[18px] text-[#0088FF] mb-1 font-bold">
                1TB 중 {(usedStorage / 1024).toFixed(1)}TB
              </p>
              <p className="font-['SF_Pro:Semibold',sans-serif] text-[22px] text-[#111]">
                사용함
              </p>
            </div>

            {/* Progress Circle - 하단 중앙 */}
            <div className="flex justify-center">
              <div className="relative w-[110px] h-[110px]">
                {/* Background Circle */}
                <div className="absolute inset-0 rotate-[270deg]">
                  <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 90 90">
                    <path d={svgPaths.p11df5f80} fill="#0088FF" fillOpacity="0.1" />
                  </svg>
                </div>
                {/* Progress Fill - 0% 사용 시 표시 안 함 */}
                {usagePercent > 0 && (
                  <div className="absolute inset-0 rotate-[270deg]">
                    <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 90 90">
                      <path d={svgPaths.pf9d8700} fill="#0088FF" />
                    </svg>
                  </div>
                )}
              </div>
            </div>

            {/* 하단 정보 */}
            <div className="mt-4">
              <p className="font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#111] mb-1">
                음성 회의록 보관
              </p>
              <p className="font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#111] mb-4">
                회의록 문서 보관
              </p>
              <p className="font-['SF_Pro:Semibold',sans-serif] text-[11px] text-[#34C759]">
                {planStartDate}~{planEndDate} 갱신됨
              </p>
            </div>
          </div>

          {/* 용량 Label */}
          <p className="font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#111] mb-4">
            용량
          </p>

          {/* Storage Items */}
          <div className="space-y-2">
            {/* 음성 회의록 Row */}
            <button
              type="button"
              onClick={() => {
                // Navigate to audio recordings detail
              }}
              className="w-full bg-white rounded-[8px] px-4 py-3 flex items-center justify-between hover:bg-neutral-50 transition-colors"
            >
              <p className="font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#111]">
                음성 회의록
              </p>
              <div className="flex items-center gap-1">
                <p className="font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#111]">
                  {voiceStorage}GB
                </p>
                <ChevronRight className="w-6 h-6 text-[#111]" />
              </div>
            </button>

            {/* 회의록 문서 Row */}
            <button
              type="button"
              onClick={() => {
                // Navigate to document detail
              }}
              className="w-full bg-white rounded-[8px] px-4 py-3 flex items-center justify-between hover:bg-neutral-50 transition-colors"
            >
              <p className="font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#111]">
                회의록 문서
              </p>
              <div className="flex items-center gap-1">
                <p className="font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#111]">
                  {documentStorage}GB
                </p>
                <ChevronRight className="w-6 h-6 text-[#111]" />
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}