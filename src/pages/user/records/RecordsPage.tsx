import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Mic, LogOut, RefreshCw, AlertCircle } from "lucide-react";
import { useLogout } from "../../../hooks/auth/useLogout";
import { getMinutesList, deleteMinutes } from "../../../api/modules/minutes";
import { confirm, alert } from "../../../utils/alertService";
import svgPaths from "../../../imports/svg-qda68o638d";
import svgPathsProfile from "../../../imports/svg-tmpp8oqopu";

export default function RecordsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { mutate: logout } = useLogout();
  const [searchQuery, setSearchQuery] = useState("");

  // 회의록 목록 조회 (새로운 minutes API 사용)
  const {
    data: minutesList = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["minutes"],
    queryFn: getMinutesList,
    staleTime: 1000 * 60 * 5, // 5분
    retry: 1, // 1번만 재시도
  });

  // 회의록 삭제
  const deleteMutation = useMutation({
    mutationFn: deleteMinutes,
    onSuccess: () => {
      // 목록 새로고침
      queryClient.invalidateQueries({ queryKey: ["minutes"] });
      alert("회의록이 삭제되었습니다.");
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.errorMessage || "회의록 삭제에 실패했습니다.";
      alert(errorMessage);
    },
  });

  // 검색 필터링
  const filteredMeetings = searchQuery
    ? minutesList.filter((minutes) =>
        minutes.title?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : minutesList;

  // 회의록 삭제 함수
  const handleDeleteMeeting = async (minutesId: number, title: string) => {
    const confirmed = await confirm(`"${title}" 회의록을 삭제하시겠습니까?`);
    if (confirmed) {
      deleteMutation.mutate(minutesId);
    }
  };

  // 날짜 포맷팅
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  };

  // 시간 포맷팅
  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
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

        {/* Error State */}
        {isError && (
          <div className="px-4 mt-6">
            <div className="bg-white rounded-[13px] p-6 text-center">
              <AlertCircle className="w-12 h-12 text-[#FF5F57] mx-auto mb-4" />
              <p className="font-['SF_Pro:Medium',sans-serif] text-[16px] text-[#111] mb-2">
                회의록을 불러올 수 없습니다
              </p>
              <p className="font-['SF_Pro:Regular',sans-serif] text-[13px] text-[#868E96] mb-4">
                {(error as any)?.response?.data?.errorMessage ||
                  "서버 연결에 문제가 발생했습니다."}
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#0088FF] text-white rounded-[13px] font-['SF_Pro:Medium',sans-serif] text-[14px] hover:bg-[#0077DD] transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                다시 시도
              </button>
            </div>
          </div>
        )}

        {/* Meeting Cards */}
        {!isError && (
          <div className="px-4 mt-6 pb-8 space-y-4">
            {filteredMeetings.length > 0 ? (
              filteredMeetings.map((minutes) => (
                <div
                  key={minutes.id}
                  className="bg-white rounded-[13px] p-4 relative cursor-pointer hover:bg-neutral-50 transition-colors"
                  onClick={() => navigate(`/meeting/${minutes.id}`)}
                >
                  {/* Title */}
                  <p className="font-['SF_Pro:Semibold',sans-serif] font-semibold text-[14px] text-[#111] leading-[1.2] tracking-[-0.08px] pr-16">
                    {minutes.title || "회의"}
                  </p>

                  {/* Date and Time */}
                  <div className="flex items-center gap-1 mt-[6px]">
                    <p className="font-['SF_Pro:Regular',sans-serif] text-[9px] text-[#868e96] leading-[1.2] tracking-[-0.08px]">
                      {formatDate(minutes.meetingAt || minutes.createdAt)}
                    </p>
                    {minutes.meetingAt && (
                      <p className="font-['SF_Pro:Regular',sans-serif] text-[9px] text-[#868e96] leading-[1.2] tracking-[-0.08px]">
                        {formatTime(minutes.meetingAt)}
                      </p>
                    )}
                    {minutes.participants &&
                      minutes.participants.length > 0 && (
                        <p className="font-['SF_Pro:Regular',sans-serif] text-[9px] text-[#868e96] leading-[1.2] tracking-[-0.08px]">
                          {minutes.participants.length}명 참석
                        </p>
                      )}
                  </div>

                  {/* Summary */}
                  {minutes.summary && (
                    <div className="mt-4">
                      <span className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.08px]">
                        요약:{" "}
                      </span>
                      <span
                        className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#343a40] tracking-[-0.08px]"
                        style={{
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                          lineHeight: "1.4",
                          maxHeight: "calc(1.4em * 2)",
                        }}
                      >
                        {minutes.summary}
                      </span>
                    </div>
                  )}

                  {/* Participants */}
                  {minutes.participants && minutes.participants.length > 0 && (
                    <div className="mt-[6px]">
                      <span className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.08px]">
                        참석자:{" "}
                      </span>
                      <span className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#343a40] leading-[1.2] tracking-[-0.08px]">
                        {minutes.participants.slice(0, 3).join(", ")}
                        {minutes.participants.length > 3 &&
                          ` 외 ${minutes.participants.length - 3}명`}
                      </span>
                    </div>
                  )}

                  {/* Template */}
                  {minutes.templateName && (
                    <div className="mt-[6px]">
                      <span className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.08px]">
                        양식:{" "}
                      </span>
                      <span className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#343a40] leading-[1.2] tracking-[-0.08px]">
                        {minutes.templateName}
                        {minutes.departmentName &&
                          ` (${minutes.departmentName})`}
                      </span>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="absolute top-4 right-4 flex items-center gap-2">
                    {/* Delete Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteMeeting(minutes.id, minutes.title);
                      }}
                      disabled={deleteMutation.isPending}
                      className="w-[22px] h-[22px]"
                      aria-label="삭제"
                    >
                      <svg
                        className="block size-full"
                        fill="none"
                        preserveAspectRatio="none"
                        viewBox="0 0 22 22"
                      >
                        <path
                          d="M2.75 5.5H4.58333H19.25"
                          stroke="#FF5F57"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                        />
                        <path
                          d={svgPaths.p39c3da00}
                          stroke="#FF5F57"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                        />
                        <path
                          d="M9.16667 10.0833V15.5833"
                          stroke="#FF5F57"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                        />
                        <path
                          d="M12.8333 10.0833V15.5833"
                          stroke="#FF5F57"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <p className="font-['SF_Pro:Regular',sans-serif] text-[14px] text-[#868e96]">
                  {searchQuery
                    ? "검색 결과가 없습니다."
                    : "회의 기록이 없습니다."}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
