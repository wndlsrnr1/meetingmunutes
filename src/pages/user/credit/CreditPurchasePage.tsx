import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, CreditCard, LogOut } from "lucide-react";
import { useAppSelector, useAppDispatch } from "../../../store/hooks";
import { useLogout } from "../../../hooks/auth/useLogout";
import { updateUser } from "../../../store/slices/userSlice";
import { useCreatePayment } from "../../../hooks/payment/usePayment";
import { alert } from "../../../utils/alertService";
import svgPaths from "../../../imports/svg-nny1mxa0lh";
import svgPathsProfile from "../../../imports/svg-tmpp8oqopu";

export default function CreditPurchasePage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { mutate: logout } = useLogout();
  const user = useAppSelector((state) => state.user.currentUser);
  const [selectedAmount, setSelectedAmount] = useState<number | null>(10); // 10시간 기본 선택
  const [selectedStorage, setSelectedStorage] = useState<boolean>(false); // 데이터 보관 선택

  const { mutate: createPayment, isPending } = useCreatePayment();

  // 크레딧 패키지 (시간 단위)
  const packages = [
    { hours: 1, price: 2500 },
    { hours: 5, price: 12500 },
    { hours: 10, price: 19800 },
    { hours: 100, price: 168000 },
  ];

  // 데이터 보관 패키지
  const storagePackage = { name: "데이터 보 1TB/년", price: 99000 };

  const handleCharge = async () => {
    let chargeAmount = 0;
    let isStorage = false;
    let hoursToAdd = 0;

    if (selectedStorage) {
      chargeAmount = storagePackage.price;
      isStorage = true;
    } else if (selectedAmount) {
      const selectedPackage = packages.find((p) => p.hours === selectedAmount);
      if (selectedPackage) {
        chargeAmount = selectedPackage.price;
        hoursToAdd = selectedPackage.hours;
      }
    }

    if (chargeAmount === 0) {
      await alert("금액을 선택하세요.");
      return;
    }

    // orderId 생성 (타임스탬프 + 랜덤 숫자)
    const orderId = `ORDER_${Date.now()}_${Math.floor(Math.random() * 10000)}`;

    createPayment(
      {
        orderId,
        amount: chargeAmount,
        paymentMethod: "CARD", // 기본값은 카드 결제
      },
      {
        onSuccess: async (payment) => {
          // 결제 성공 후 사용자 정보 업데이트
          if (isStorage) {
            // 데이터 보관 구독 활성화 (365일)
            const purchaseDate = new Date();
            const expiryDate = new Date();
            expiryDate.setDate(expiryDate.getDate() + 365);

            const updatedUserData = {
              storageSubscription: {
                isActive: true,
                purchaseDate: purchaseDate.toISOString(),
                expiryDate: expiryDate.toISOString(),
                capacity: "1TB",
              },
            };

            dispatch(updateUser(updatedUserData));

            await alert(
              `데이터 보관 1TB/년이 활성화되었습니다.\n결제 ID: ${payment.id}`
            );
          } else {
            // 크레딧 충전 (남은 이용시간 증가)
            const currentMinutes = user?.totalMinutes || 0;
            const minutesToAdd = hoursToAdd * 60;

            const updatedUserData = {
              credit: (user?.credit || 0) + chargeAmount,
              totalMinutes: currentMinutes + minutesToAdd,
            };

            dispatch(updateUser(updatedUserData));

            await alert(
              `${hoursToAdd}시간이 충전되었습니다.\n결제 ID: ${payment.id}`
            );
          }
          navigate("/credit");
        },
        onError: async (error: any) => {
          console.error("결제 실패:", error);
          await alert("충전에 실패했습니다. 다시 시도해주세요.");
        },
      }
    );
  };

  const selectedPackage = packages.find((p) => p.hours === selectedAmount);

  // 현재 남은 이용시간 계산 (totalMinutes 기준)
  const totalMinutes = user?.totalMinutes || 0;
  const remainingHours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  // 충전 버튼 텍스트 결정
  let chargeButtonText = "금액을 선택하요.";
  if (selectedStorage) {
    chargeButtonText = `${storagePackage.price.toLocaleString()}원 충전하기`;
  } else if (selectedPackage) {
    chargeButtonText = `${selectedPackage.price.toLocaleString()}원 충전하기`;
  }

  return (
    <div className="bg-[#f1f3f5] min-h-screen relative">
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

      {/* Title */}
      <div className="px-4 mt-4">
        <h1 className="text-[17px] font-semibold text-[#333] tracking-[-0.43px]">
          크레딧 충전
        </h1>
      </div>

      {/* 현재 남은 이용시간 카드 */}
      <div className="px-4 mt-6">
        <div className="bg-white rounded-[13px] p-6">
          <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[14px] text-[#868e96] leading-[1.2] mb-3">
            현재 남은 이용시간
          </p>
          <p className="font-['SF_Pro:Semibold',sans-serif] font-semibold text-[28px] text-[#111] leading-[1.1]">
            {remainingHours}시간 {remainingMinutes}분
          </p>
        </div>
      </div>

      {/* Section Title */}
      <div className="px-4 mt-8">
        <p className="font-['SF_Pro:Semibold',sans-serif] font-semibold text-[17px] text-[#111] leading-[22px]">
          회의 간 충전
        </p>
      </div>

      {/* Package Grid */}
      <div className="px-[28.5px] mt-6">
        <div className="grid grid-cols-2 gap-[11px]">
          {/* 1시간 */}
          <button
            type="button"
            onClick={() => {
              setSelectedAmount(1);
              setSelectedStorage(false);
            }}
            className={`h-[76px] rounded-[8px] flex flex-col items-center justify-center gap-1 transition-colors ${
              selectedAmount === 1 && !selectedStorage
                ? "bg-[#0088FF] text-white"
                : "bg-white"
            }`}
          >
            <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[17px] leading-[22px]">
              1시간
            </p>
            <p
              className={`font-['SF_Pro:Semibold',sans-serif] font-semibold text-[17px] leading-[22px] ${
                selectedAmount === 1 && !selectedStorage
                  ? "text-white"
                  : "text-[#0088FF]"
              }`}
            >
              2,500원
            </p>
          </button>

          {/* 5시간 */}
          <button
            type="button"
            onClick={() => {
              setSelectedAmount(5);
              setSelectedStorage(false);
            }}
            className={`h-[76px] rounded-[8px] flex flex-col items-center justify-center gap-1 transition-colors ${
              selectedAmount === 5 && !selectedStorage
                ? "bg-[#0088FF] text-white"
                : "bg-white"
            }`}
          >
            <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[17px] leading-[22px]">
              5시간
            </p>
            <p
              className={`font-['SF_Pro:Semibold',sans-serif] font-semibold text-[17px] leading-[22px] ${
                selectedAmount === 5 && !selectedStorage
                  ? "text-white"
                  : "text-[#0088FF]"
              }`}
            >
              12,500원
            </p>
          </button>

          {/* 10시간 */}
          <button
            type="button"
            onClick={() => {
              setSelectedAmount(10);
              setSelectedStorage(false);
            }}
            className={`h-[77px] rounded-[8px] flex flex-col items-center justify-center gap-1 transition-colors ${
              selectedAmount === 10 && !selectedStorage
                ? "bg-[#0088FF] text-white"
                : "bg-white"
            }`}
          >
            <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[17px] leading-[22px]">
              10간
            </p>
            <p
              className={`font-['SF_Pro:Semibold',sans-serif] font-semibold text-[17px] leading-[22px] ${
                selectedAmount === 10 && !selectedStorage
                  ? "text-white"
                  : "text-[#0088FF]"
              }`}
            >
              19,800원
            </p>
          </button>

          {/* 100시간 */}
          <button
            type="button"
            onClick={() => {
              setSelectedAmount(100);
              setSelectedStorage(false);
            }}
            className={`h-[77px] rounded-[8px] flex flex-col items-center justify-center gap-1 transition-colors ${
              selectedAmount === 100 && !selectedStorage
                ? "bg-[#0088FF] text-white"
                : "bg-white"
            }`}
          >
            <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[17px] leading-[22px]">
              100시간
            </p>
            <p
              className={`font-['SF_Pro:Semibold',sans-serif] font-semibold text-[17px] leading-[22px] ${
                selectedAmount === 100 && !selectedStorage
                  ? "text-white"
                  : "text-[#0088FF]"
              }`}
            >
              168,000원
            </p>
          </button>
        </div>

        {/* Note */}
        <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[11px] text-[#868e96] leading-[22px] text-center mt-[6px]">
          * 10시간 기준 19,800원으로 충전 가능합니
        </p>
      </div>

      {/* 데이터 보관 섹션 */}
      <div className="px-[28.5px] mt-6">
        <button
          type="button"
          onClick={() => {
            setSelectedStorage(true);
            setSelectedAmount(null);
          }}
          className={`w-full h-[76px] rounded-[8px] flex flex-col items-center justify-center gap-1 transition-colors ${
            selectedStorage ? "bg-[#0088FF] text-white" : "bg-white"
          }`}
        >
          <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[17px] leading-[22px]">
            데이터 보관 1TB/년
          </p>
          <p
            className={`font-['SF_Pro:Semibold',sans-serif] font-semibold text-[17px] leading-[22px] ${
              selectedStorage ? "text-white" : "text-[#0088FF]"
            }`}
          >
            99,000원
          </p>
        </button>
      </div>

      {/* Charge Button */}
      <div className="px-[28.5px] mt-6">
        <button
          type="button"
          onClick={handleCharge}
          disabled={isPending || (!selectedAmount && !selectedStorage)}
          className={`w-full h-[45px] rounded-[13px] flex items-center justify-center gap-[10px] ${
            selectedAmount || selectedStorage ? "bg-[#0088FF]" : "bg-[#ced4da]"
          } disabled:opacity-50`}
        >
          <div className="w-6 h-6">
            <svg
              className="block size-full"
              fill="none"
              preserveAspectRatio="none"
              viewBox="0 0 24 24"
            >
              <path
                d={svgPaths.p3017f500}
                stroke="white"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
              />
              <path
                d="M1 10H23"
                stroke="white"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
              />
            </svg>
          </div>
          <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[14px] text-white leading-[22px]">
            {chargeButtonText}
          </p>
        </button>
      </div>

      {/* Payment Info */}
      <div className="px-4 mt-8">
        <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[14px] text-[#868e96] leading-[22px] mb-1">
          결제 안내
        </p>
        <ul className="font-['SF_Pro:Medium',sans-serif] font-medium text-[11px] text-[#868e96] leading-[22px] space-y-0">
          <li className="ml-4 list-disc">신용카드, 체크카드, 계좌이체 가능</li>
          <li className="ml-4 list-disc">결제 내역은 사용내역에서 확인 가능</li>
          <li className="ml-4 list-disc">환불은 결제 후 7일 이내 가능</li>
          <li className="ml-4 list-disc">미사용 크레딧은 무기한 보관됩니다</li>
        </ul>
      </div>

      {/* Credit Pricing Table */}
      <div className="px-4 mt-8">
        <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[14px] text-[#868e96] leading-[22px] mb-1">
          크레딧 충전 요금표
        </p>
        <ul className="font-['SF_Pro:Medium',sans-serif] font-medium text-[11px] text-[#868e96] leading-[22px] space-y-0">
          <li className="ml-4 list-disc">1시간: 2,500원</li>
          <li className="ml-4 list-disc">5시간: 12,500원</li>
          <li className="ml-4 list-disc">10시간: 19,800원 (기본 패키지)</li>
          <li className="ml-4 list-disc">100시간: 168,000원</li>
        </ul>
      </div>

      {/* Storage Pricing Table */}
      <div className="px-4 mt-8 pb-8">
        <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[14px] text-[#868e96] leading-[22px] mb-1">
          데이터 보관 요금표
        </p>
        <ul className="font-['SF_Pro:Medium',sans-serif] font-medium text-[11px] text-[#868e96] leading-[22px] space-y-0">
          <li className="ml-4 list-disc">음성 회의록 1TB/년: 99,000원</li>
          <li className="ml-4 list-disc">
            회의록 문서 1년 보관: 무료 (1TB 구매 시)
          </li>
          <li className="ml-4 list-disc">30일 이내 음성 파일 보관: 무료</li>
          <li className="ml-4 list-disc">30일 이후 보관: 1GB당 1만원/월</li>
        </ul>
      </div>
    </div>
  );
}
