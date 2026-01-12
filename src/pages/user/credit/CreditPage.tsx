import { useNavigate } from "react-router-dom";
import { Clock, MessageSquare, LogOut } from "lucide-react";
import { useAppSelector } from "../../../store/hooks";
import { useLogout } from "../../../hooks/auth/useLogout";
import svgPaths from "../../../imports/svg-7p9jyejf2l";
import svgPathsProfile from "../../../imports/svg-tmpp8oqopu";

export default function CreditPage() {
  const navigate = useNavigate();
  const { mutate: logout } = useLogout();
  const user = useAppSelector((state) => state.user.currentUser);

  // 현재 남은 이용시간 계산 (totalMinutes 기준)
  const totalMinutes = user?.totalMinutes || 0;
  const remainingHours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  // 스토리지 구독 상태 계산
  const storageSubscription = user?.storageSubscription;
  const isStorageActive = storageSubscription?.isActive || false;

  // 잔여일 수 계산
  const calculateRemainingDays = () => {
    if (!storageSubscription?.expiryDate) return 0;
    const expiryDate = new Date(storageSubscription.expiryDate);
    const today = new Date();
    const diffTime = expiryDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const remainingDays = calculateRemainingDays();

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

        <div className="px-4 mt-6">
          {/* 크레딧 충전 Title */}
          <p className="font-['SF_Pro:Semibold',sans-serif] text-[17px] text-[#111] mb-4">
            크레딧 충전
          </p>

          {/* 남은 이용시간 Card */}
          <div
            className="rounded-[11px] p-5 mb-6"
            style={{
              backgroundImage:
                "linear-gradient(92.764deg, rgb(0, 136, 255) 19.144%, rgb(79, 57, 246) 99.215%)",
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-['SF_Pro:Medium',sans-serif] text-[17px] text-white mb-3">
                  남은 이용시간
                </p>
                <p className="font-['SF_Pro:Semibold',sans-serif] text-[28px] text-white">
                  {remainingHours}시간 {remainingMinutes}분
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate("/credit/purchase")}
                className="bg-[rgba(17,17,17,0.1)] border-2 border-white rounded-full px-[17px] py-[6px] text-white font-['SF_Pro:Semibold',sans-serif] text-[14px]"
              >
                충전
              </button>
            </div>
          </div>

          {/* 데이터 보관 요금 Title */}
          <p className="font-['SF_Pro:Semibold',sans-serif] text-[17px] text-[#111] mb-4">
            데이터 보관 요금
          </p>

          {/* 데터 보관 요금 Card */}
          <div className="bg-white rounded-[8px] p-5 mb-6">
            <div className="flex items-start justify-between mb-3">
              <p className="font-['SF_Pro:Semibold',sans-serif] text-[17px] text-[#111]">
                <span>1TB/년 </span>
                <span className="text-[#08f]">99,000원</span>
              </p>
              {isStorageActive ? (
                <div className="flex flex-col items-end gap-0.5">
                  <span className="font-['SF_Pro:Medium',sans-serif] text-[13px] text-[#27c840]">
                    활성화
                  </span>
                  {remainingDays > 0 && (
                    <span className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#868e96]">
                      {remainingDays}일 뒤 플랜 종료
                    </span>
                  )}
                </div>
              ) : (
                <span className="font-['SF_Pro:Regular',sans-serif] text-[13px] text-[#6b7280]">
                  사용중이 아님
                </span>
              )}
            </div>
            <p className="font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#111] mb-3">
              음성 회의록 보관
            </p>
            <p className="font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#27c840]">
              회의록 1년 보관 무료
            </p>
          </div>

          {/* 사용 내역 Title */}
          <p className="font-['SF_Pro:Semibold',sans-serif] text-[17px] text-[#111] mb-4">
            사용 내역
          </p>

          {/* 사용 내역 Cards */}
          <div className="grid grid-cols-3 gap-2 mb-6">
            {/* 총 이용시간 */}
            <div className="bg-white rounded-[8px] p-4 flex flex-col items-center">
              <div className="bg-[#08f] rounded-full w-9 h-9 flex items-center justify-center mb-3">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <p className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#111] mb-2">
                총 이용시간
              </p>
              <p className="font-['SF_Pro:Medium',sans-serif] text-[14px] text-[#111]">
                20시간 50분
              </p>
            </div>

            {/* 총 회의횟수 */}
            <div className="bg-white rounded-[8px] p-4 flex flex-col items-center">
              <div className="bg-[#08f] rounded-full w-9 h-9 flex items-center justify-center mb-3">
                <MessageSquare className="w-5 h-5 text-white" />
              </div>
              <p className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#111] mb-2">
                총 회의횟수
              </p>
              <p className="font-['SF_Pro:Medium',sans-serif] text-[14px] text-[#111]">
                48회
              </p>
            </div>

            {/* 활성 부서 */}
            <div className="bg-white rounded-[8px] p-4 flex flex-col items-center">
              <div className="bg-[#08f] rounded-full w-9 h-9 flex items-center justify-center mb-3 text-white font-['SF_Pro:Regular',sans-serif] text-[18px]">
                􀮅
              </div>
              <p className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#111] mb-2">
                활성 부서
              </p>
              <p className="font-['SF_Pro:Medium',sans-serif] text-[14px] text-[#111]">
                4개
              </p>
            </div>
          </div>

          {/* 월별 사용량 추이 Title */}
          <p className="font-['SF_Pro:Semibold',sans-serif] text-[17px] text-[#111] mb-4">
            월별 사용량 추이
          </p>

          {/* Graph */}
          <div className="h-[160px] w-full">
            <svg
              className="block size-full"
              fill="none"
              preserveAspectRatio="none"
              viewBox="0 0 345.032 161"
            >
              <g>
                <path
                  d="M0.0318515 0.5H345.032"
                  stroke="#0088FF"
                  strokeDasharray="3 3"
                  strokeOpacity="0.1"
                />
                <path
                  d="M0.0318515 40.5H345.032"
                  stroke="#0088FF"
                  strokeDasharray="3 3"
                  strokeOpacity="0.1"
                />
                <path
                  d="M0.0318515 80.5H345.032"
                  stroke="#0088FF"
                  strokeDasharray="3 3"
                  strokeOpacity="0.1"
                />
                <path
                  d="M0.0318515 120.5H345.032"
                  stroke="#0088FF"
                  strokeDasharray="3 3"
                  strokeOpacity="0.1"
                />
                <path
                  d="M0.0318515 160.5H345.032"
                  stroke="#0088FF"
                  strokeOpacity="0.1"
                />
                <g>
                  <path
                    d={svgPaths.p127ef360}
                    fill="url(#paint0_linear_2195_2918)"
                  />
                  <path d={svgPaths.p234cac00} stroke="#0088FF" />
                </g>
              </g>
              <defs>
                <linearGradient
                  gradientUnits="userSpaceOnUse"
                  id="paint0_linear_2195_2918"
                  x1="175.558"
                  x2="175.558"
                  y1="160.501"
                  y2="19.5009"
                >
                  <stop stopColor="#0088FF" stopOpacity="0" />
                  <stop offset="1" stopColor="#0088FF" stopOpacity="0.2" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
