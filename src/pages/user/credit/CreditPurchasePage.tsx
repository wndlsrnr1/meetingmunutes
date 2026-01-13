import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAppSelector } from "../../../store/hooks";
import { useLogout } from "../../../hooks/auth/useLogout";
import { useWallet } from "../../../hooks/wallet/useWallet";
import { useProducts } from "../../../hooks/products/useProducts";
import { useCreateOrder } from "../../../hooks/orders/useOrders";
import {
  useCreatePayment,
  useConfirmPaymentSuccess,
} from "../../../hooks/payment/usePayment";
import { alert } from "../../../utils/alertService";
import svgPaths from "../../../imports/svg-nny1mxa0lh";
import svgPathsProfile from "../../../imports/svg-tmpp8oqopu";

export default function CreditPurchasePage() {
  const navigate = useNavigate();
  const { mutate: logout } = useLogout();
  const user = useAppSelector((state) => state.user.currentUser);

  // 백엔드 지갑 API 호출
  const { data: wallet, isLoading: isLoadingWallet } = useWallet();

  const [selectedAmount, setSelectedAmount] = useState<number | null>(10); // 10시간 기본 선택
  const [selectedStorage, setSelectedStorage] = useState<boolean>(false); // 데이터 보관 선택
  const [isProcessing, setIsProcessing] = useState(false);

  // 백엔드에서 상품 목록 조회
  const { data: productsResponse, isLoading: isLoadingProducts } = useProducts({
    resourceType: "CREDIT",
  });
  const backendProducts = productsResponse?.results || [];

  const { mutateAsync: createOrder } = useCreateOrder();
  const { mutateAsync: createPayment } = useCreatePayment();
  const { mutateAsync: confirmPaymentSuccess } = useConfirmPaymentSuccess();

  // 프론트엔드 하드코딩 상품 (UI용)
  const packages = [
    { hours: 1, price: 2500, name: "1시간" },
    { hours: 5, price: 12500, name: "5시간" },
    { hours: 10, price: 19800, name: "10시간" },
    { hours: 100, price: 168000, name: "100시간" },
  ];

  // 데이터 보관 패키지
  const storagePackage = { name: "데이터 보관 1TB/년", price: 99000 };

  // 백엔드 상품과 매칭하는 함수 (가격 기준)
  const findBackendProductByPrice = (price: number) => {
    return backendProducts.find((p) => p.price === price);
  };

  const handleCharge = async () => {
    let chargeAmount = 0;
    let isStorage = false;
    let hoursToAdd = 0;
    let productName = "";

    if (selectedStorage) {
      chargeAmount = storagePackage.price;
      isStorage = true;
      productName = storagePackage.name;
    } else if (selectedAmount) {
      const selectedPackage = packages.find((p) => p.hours === selectedAmount);
      if (selectedPackage) {
        chargeAmount = selectedPackage.price;
        hoursToAdd = selectedPackage.hours;
        productName = selectedPackage.name;
      }
    }

    if (chargeAmount === 0) {
      await alert("금액을 선택하세요.");
      return;
    }

    // 백엔드 상품과 매칭
    const backendProduct = findBackendProductByPrice(chargeAmount);

    if (!backendProduct) {
      await alert(
        `백엔드에 "${productName} (${chargeAmount.toLocaleString()}원)" 상품이 등록되어 있지 않습니다.\n\n백엔드 개발자에게 상품 등록을 요청하세요.`
      );
      return;
    }

    setIsProcessing(true);

    try {
      // 1단계: 주문 생성
      const order = await createOrder({
        orderItems: [
          {
            productId: backendProduct.id,
            quantity: 1,
          },
        ],
      });

      console.log("✅ 주문 생성 성공:", order);

      // 2단계: 결제 처리
      const payment = await createPayment({
        orderId: order.id,
        amount: order.totalPrice,
        paymentMethod: "CARD",
      });

      console.log("✅ 결제 생성 성공:", payment);

      // 3단계: 결제 성공 확인 (이 단계에서 백엔드가 지갑에 충전)
      const confirmedPayment = await confirmPaymentSuccess({
        paymentKey: payment.pgTransactionId,
        orderId: order.id,
      });

      console.log("✅ 결제 확인 성공 (지갑 충전 완료):", confirmedPayment);

      // 성공 메시지 표시
      if (isStorage) {
        await alert(
          `${storagePackage.name} 구매가 완료되었습니다!\n결제 ID: ${confirmedPayment.id}`
        );
      } else {
        await alert(
          `${hoursToAdd}시간 충전이 완료되었습니다!\n결제 ID: ${confirmedPayment.id}`
        );
      }

      // React Query가 지갑 정보를 갱신할 시간을 준 후 페이지 이동
      await new Promise((resolve) => setTimeout(resolve, 500));

      // 크레딧 페이지로 이동
      navigate("/credit");
    } catch (error: any) {
      console.error("❌ 결제 실패:", error);
      await alert(
        error?.response?.data?.errorMessage ||
          "충전에 실패했습니다. 다시 시도해주세요."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const selectedPackage = packages.find((p) => p.hours === selectedAmount);

  // 현재 남은 이용시간 계산 (백엔드 wallet API 우선 사용)
  const creditBalance = wallet?.creditBalance ?? user?.totalMinutes ?? 0;
  const remainingHours = Math.floor(creditBalance / 60);
  const remainingMinutes = creditBalance % 60;

  // 충전 버튼 텍스트 결정
  let chargeButtonText = "금액을 선택하세요.";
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
          회의 시간 충전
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
              10시간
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
          * 10시간 기준 19,800원으로 충전 가능합니다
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
          disabled={isProcessing || (!selectedAmount && !selectedStorage)}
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
            {isProcessing ? "처리 중..." : chargeButtonText}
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
