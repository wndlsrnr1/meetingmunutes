import { useNavigate } from "react-router-dom";
import { LogOut, ChevronRight } from "lucide-react";
import { useLogout } from "../../../hooks/auth/useLogout";
import { useAppSelector } from "../../../store/hooks";
import svgPaths from "../../../imports/svg-f0btcfh5jl";
import svgPathsProfile from "../../../imports/svg-tmpp8oqopu";

export default function UsagePage() {
  const navigate = useNavigate();
  const { mutate: logout } = useLogout();
  const user = useAppSelector((state) => state.user.currentUser);

  // Mock data
  const isStorageActive = user?.storageSubscription?.isActive || false; // Redux store에서 가져오기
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
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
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
            onClick={() => navigate("/main")}
            className="flex items-center"
          >
            <img
              src="/coremeetlogo.png"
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

        {/* Page Title */}
        <div className="px-4 mt-[10px]">
          <p className="font-['SF_Pro:Semibold',sans-serif] font-semibold text-[17px] text-[#111] leading-[22px]">
            데이터 저장공간
          </p>
        </div>

        {/* Storage Card */}
        <div className="px-4 mt-6">
          {!isStorageActive ? (
            // 비활성화 상태
            <div className="bg-white rounded-[11px] p-6 relative flex items-center justify-center min-h-[150px]">
              <p className="font-['SF_Pro:Regular',sans-serif] text-[16px] text-[#868e96] text-center">
                데이터 보관 활성화가 안되어있습니다.
              </p>
            </div>
          ) : (
            // 활성화 상태
            <div className="bg-white rounded-[11px] p-6 relative flex flex-col">
              {/* 상단 영역: 사용량 + 활성화 표시 */}
              <div className="flex items-start justify-between gap-2 mb-4">
                {/* 왼쪽: 사용량 */}
                <div className="text-left flex-1 min-w-0">
                  <p className="font-['SF_Pro:Semibold',sans-serif] font-semibold text-[14px] text-[#0088FF] leading-[1.2]">
                    1TB 중 {(usedStorage / 1024).toFixed(1)}TB
                  </p>
                  <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[14px] text-[#111] leading-[1.2]">
                    사용됨
                  </p>
                </div>

                {/* 오른쪽: 활성화 표시 */}
                <div className="text-right flex-shrink-0">
                  <p className="font-['SF_Pro:Semibold',sans-serif] font-semibold text-[12px] text-[#34C759] leading-[1.2]">
                    활성화
                  </p>
                  <p className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#868e96] leading-[1.3] whitespace-nowrap">
                    {daysUntilExpiry}일 뒤
                  </p>
                  <p className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#868e96] leading-[1.3] whitespace-nowrap">
                    플랜 종료
                  </p>
                </div>
              </div>

              {/* 도넛 그래프 - 중앙 배치 */}
              <div className="flex justify-center mb-4">
                <div className="relative w-[100px] h-[100px]">
                  {/* Background Circle */}
                  <svg
                    className="block size-full -rotate-90"
                    fill="none"
                    preserveAspectRatio="none"
                    viewBox="0 0 90 90"
                  >
                    <path
                      d={svgPaths.p11df5f80}
                      fill="#0088FF"
                      fillOpacity="0.1"
                    />
                  </svg>

                  {/* Progress Circle - 0% 사용 시 표시 안 함 */}
                  {usagePercent > 0 && (
                    <div className="absolute inset-0">
                      <svg
                        className="block size-full -rotate-90"
                        fill="none"
                        preserveAspectRatio="none"
                        viewBox="0 0 90 90"
                      >
                        <path d={svgPaths.pf9d8700} fill="#0088FF" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>

              {/* 하단 텍스트 */}
              <div className="text-center">
                <p className="font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#111] leading-[22px]">
                  음성 회의록 보관
                </p>
                <p className="font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#111] leading-[22px]">
                  회의록 문서 보관
                </p>
                <p className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#34C759] leading-[1.3] mt-2">
                  {planStartDate}~{planEndDate} 갱신됨
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Capacity Section */}
        {isStorageActive && (
          <div className="px-4 mt-8">
            <p className="font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#111] leading-[1.2] tracking-[-0.08px] mb-4">
              용량
            </p>

            {/* Voice Records */}
            <div className="h-[49px] flex items-center justify-between mb-0">
              <p className="font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#111] leading-[1.2] tracking-[-0.08px] ml-[14px]">
                음성 회의록
              </p>
              <div className="flex items-center gap-1">
                <p className="font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#111] leading-[1.2] tracking-[-0.08px]">
                  {voiceStorage}GB
                </p>
                <ChevronRight className="w-6 h-6 text-[#111]" />
              </div>
            </div>

            {/* Document Records */}
            <div className="h-[49px] flex items-center justify-between">
              <p className="font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#111] leading-[1.2] tracking-[-0.08px] ml-[14px]">
                회의 문서
              </p>
              <div className="flex items-center gap-1">
                <p className="font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#111] leading-[1.2] tracking-[-0.08px]">
                  {documentStorage}GB
                </p>
                <ChevronRight className="w-6 h-6 text-[#111]" />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
