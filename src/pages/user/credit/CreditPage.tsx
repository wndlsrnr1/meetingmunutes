import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Clock,
  MessageSquare,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useAppSelector } from "../../../store/hooks";
import { useLogout } from "../../../hooks/auth/useLogout";
import { useWallet, useTransactions } from "../../../hooks/wallet/useWallet";
import { useMinutesList } from "../../../hooks/minutes/useMinutes";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  CartesianGrid,
  Tooltip,
} from "recharts";
import svgPathsProfile from "../../../imports/svg-tmpp8oqopu";

export default function CreditPage() {
  const navigate = useNavigate();
  const { mutate: logout } = useLogout();
  const user = useAppSelector((state) => state.user.currentUser);

  // 백엔드 지갑 API 호출
  const { data: wallet, isLoading: isLoadingWallet } = useWallet();

  // 거래 내역 조회 (충전 내역만 필터링하기 위해 넉넉히 가져옴)
  const { data: transactionsData } = useTransactions({ page: 0, size: 100 });
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 5;

  // 회의록 목록 조회
  const { data: minutesData } = useMinutesList();
  const minutes = minutesData?.results || [];

  // 백엔드 wallet API를 우선 사용, 없으면 Redux fallback
  const creditBalance = wallet?.creditBalance ?? user?.totalMinutes ?? 0;
  const remainingHours = Math.floor(creditBalance / 60);
  const remainingMinutes = creditBalance % 60;

  // 디버깅: 데이터 ���
  console.log("🔍 CreditPage - minutes:", minutes);
  console.log("🔍 CreditPage - minutes.length:", minutes?.length);
  console.log("🔍 CreditPage - transactionsData:", transactionsData);
  console.log("🔍 CreditPage - wallet:", wallet);

  // 회의록 데이터가 있으면 첫 번째 항목 상세 출력
  if (minutes && minutes.length > 0) {
    console.log("📋 첫 번째 회의록 상세 (전체 객체):", minutes[0]);
    console.log("📋 회의록 필드 확인:", {
      id: minutes[0].id,
      title: minutes[0].title,
      createdAt: minutes[0].createdAt,
      meetingAt: minutes[0].meetingAt,
      allKeys: Object.keys(minutes[0]),
    });
  }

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

  // 최근 15일 일별 회의록 생성 횟수 계산
  const getLast15DaysData = () => {
    const today = new Date();
    const last15Days: { date: string; count: number; displayDate: string }[] =
      [];

    // 최근 15일 날짜 생성
    for (let i = 14; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = date.toISOString().split("T")[0]; // YYYY-MM-DD
      const displayDate = `${date.getMonth() + 1}/${date.getDate()}`; // M/D
      last15Days.push({ date: dateStr, count: 0, displayDate });
    }

    console.log(
      "📅 최근 15일 날짜 목록:",
      last15Days.map((d) => d.date)
    );

    // 회의록 데이터로 카운트 집계
    minutes.forEach((minute) => {
      console.log("📋 회의록 데이터:", {
        id: minute.id,
        title: minute.title,
        createdAt: minute.createdAt,
      });

      // ✅ createdAt 필드 사용 (ISO 8601 형식: "2025-01-11T10:28:40.627017")
      const minuteDateStr = minute.createdAt;

      if (!minuteDateStr) {
        console.warn("⚠️ 회의록에 createdAt 필드가 없습니다:", minute);
        return;
      }

      // ✅ UTC → KST(UTC+9) 변환 후 날짜 추출
      const utcDate = new Date(minuteDateStr);
      const kstDate = new Date(utcDate.getTime() + 9 * 60 * 60 * 1000); // KST = UTC+9
      const minuteDate = kstDate.toISOString().split("T")[0]; // YYYY-MM-DD

      console.log(
        "🔍 회의록 날짜:",
        minuteDateStr,
        "→ KST:",
        kstDate.toISOString(),
        "→",
        minuteDate
      );

      const dayData = last15Days.find((d) => d.date === minuteDate);
      if (dayData) {
        dayData.count++;
        console.log(
          "✅ 날짜 매칭 성공:",
          minuteDate,
          "→ count:",
          dayData.count
        );
      } else {
        console.log("❌ 15일 범위 밖:", minuteDate);
      }
    });

    console.log("📊 최종 차트 데이터:", last15Days);
    return last15Days;
  };

  const chartData = getLast15DaysData();

  // 충전 내역만 필터링 (PURCHASE만)
  const purchaseTransactions =
    transactionsData?.results?.filter(
      (tx) => tx.transactionType === "PURCHASE"
    ) || [];

  const totalPages = Math.ceil(purchaseTransactions.length / ITEMS_PER_PAGE);
  const paginatedTransactions = purchaseTransactions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Transaction 데이터를 UI용으로 변환
  const formatTransactionDisplay = (transaction: any) => {
    const { amount, resourceType, createdAt, price: apiPrice } = transaction;

    // 날짜/시간 처리 (UTC → KST 변환)
    const date = new Date(createdAt);
    const kstDate = new Date(date.getTime() + 9 * 60 * 60 * 1000); // KST = UTC+9
    const dateStr = `${kstDate.getFullYear()}.${String(kstDate.getMonth() + 1).padStart(2, "0")}.${String(kstDate.getDate()).padStart(2, "0")}`;
    const timeStr = `${String(kstDate.getHours()).padStart(2, "0")}:${String(kstDate.getMinutes()).padStart(2, "0")}`;

    // 내용 및 금액 계산
    let description = "";
    let price = 0;

    // API의 price 필드가 있으면 우선 사용
    if (apiPrice !== undefined && apiPrice !== null) {
      price = apiPrice;
    }

    if (resourceType === "CREDIT") {
      // amount는 크레딧(분) → 시간으로 변환
      const hours = amount / 60;
      description = `${hours}시간 충전`;

      // API price가 없을 경우에만 하드코딩된 가격표 사용
      if (price === 0) {
        if (hours === 1) price = 2500;
        else if (hours === 5) price = 12500;
        else if (hours === 10) price = 19800;
        else if (hours === 100) price = 168000;
        else price = hours * 2500; // 기본: 시간당 2,500원
      }
    } else if (resourceType === "STORAGE" || resourceType === "STORAGE_BYTE") {
      description = "데이터보관 활성화";
      // API price가 없을 경우에만 하드코딩된 가격 사용
      if (price === 0) {
        price = 99000; // 1TB/년 가격
      }
    }

    return { dateStr, timeStr, description, price };
  };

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

          {/* 데이터 보관 요금 Card */}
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
                {minutes.length}회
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

          {/* 일별 회의록 생성 추이 Title */}
          <p className="font-['SF_Pro:Semibold',sans-serif] text-[17px] text-[#111] mb-4">
            일별 회의록 생성 추이 (최근 15일)
          </p>

          {/* Graph */}
          <div className="bg-white rounded-[8px] p-4 mb-6">
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e9ecef" />
                  <XAxis
                    dataKey="displayDate"
                    tick={{ fontSize: 11, fill: "#868e96" }}
                    axisLine={{ stroke: "#e9ecef" }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#868e96" }}
                    axisLine={{ stroke: "#e9ecef" }}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e9ecef",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                    labelStyle={{ color: "#111", fontWeight: 600 }}
                    formatter={(value) => [`${value}회`, "회의록 생성"]}
                  />
                  <Bar dataKey="count" fill="#0088FF" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 충전 내역 Title */}
          <p className="font-['SF_Pro:Semibold',sans-serif] text-[17px] text-[#111] mb-4">
            충전 내역
          </p>

          {/* 충전 내역 Table */}
          <div className="bg-white rounded-[8px] overflow-hidden mb-6">
            {purchaseTransactions.length === 0 ? (
              <div className="p-8 text-center">
                <p className="font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#868e96]">
                  충전 내역이 없습니다
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[#e9ecef]">
                      <th className="px-4 py-3 text-left font-['SF_Pro:Semibold',sans-serif] text-[13px] text-[#111]">
                        날짜
                      </th>
                      <th className="px-4 py-3 text-left font-['SF_Pro:Semibold',sans-serif] text-[13px] text-[#111]">
                        내용
                      </th>
                      <th className="px-4 py-3 text-right font-['SF_Pro:Semibold',sans-serif] text-[13px] text-[#111]">
                        금액
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedTransactions.map((transaction) => {
                      const { dateStr, timeStr, description, price } =
                        formatTransactionDisplay(transaction);

                      return (
                        <tr
                          key={transaction.id}
                          className="border-b border-[#f1f3f5] last:border-b-0"
                        >
                          <td className="px-4 py-3 font-['SF_Pro:Regular',sans-serif] text-[13px] text-[#111]">
                            <div>{dateStr}</div>
                            <div className="text-[11px] text-[#868e96]">
                              {timeStr}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-['SF_Pro:Regular',sans-serif] text-[13px] text-[#111]">
                            {description}
                          </td>
                          <td className="px-4 py-3 text-right font-['SF_Pro:Semibold',sans-serif] text-[13px] text-[#0088FF]">
                            +{price.toLocaleString()}원
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Pagination */}
          {purchaseTransactions.length > ITEMS_PER_PAGE && (
            <div className="flex items-center justify-center gap-4 mt-2">
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-1 rounded-full hover:bg-gray-200 disabled:opacity-30 transition-colors"
                aria-label="이전 페이지"
              >
                <ChevronLeft className="w-5 h-5 text-[#111]" />
              </button>

              <div className="flex items-center gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-['SF_Pro:Medium',sans-serif] text-[13px] transition-colors ${
                        currentPage === pageNum
                          ? "bg-[#0088FF] text-white"
                          : "text-[#868e96] hover:bg-gray-200"
                      }`}
                    >
                      {pageNum}
                    </button>
                  )
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                }
                disabled={currentPage === totalPages}
                className="p-1 rounded-full hover:bg-gray-200 disabled:opacity-30 transition-colors"
                aria-label="다음 페이지"
              >
                <ChevronRight className="w-5 h-5 text-[#111]" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
