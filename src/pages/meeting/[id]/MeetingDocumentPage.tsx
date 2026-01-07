import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import svgPaths from "../../../imports/svg-uubzi7dm85";
import MeetingDocument from "../../../components/MeetingDocument";
import { getMinutesDetail } from "../../../api/modules/minutes";

export default function MeetingDocumentPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  // 회의록 상세 조회 (새로운 minutes API 사용)
  const {
    data: minutesResponse,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["minutes", Number(id)],
    queryFn: () => getMinutesDetail(Number(id)),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f1f3f5]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0088FF]"></div>
      </div>
    );
  }

  if (isError || !minutesResponse?.body) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#f1f3f5]">
        <p className="text-gray-600 mb-4">회의록을 찾을 수 없습니다.</p>
        <button
          onClick={() => navigate("/dashboard")}
          className="px-6 py-3 bg-[#0088FF] text-white rounded-lg hover:bg-[#0077DD] transition-colors"
        >
          돌아가기
        </button>
      </div>
    );
  }

  const minutes = minutesResponse.body;

  return (
    <div className="bg-[#f1f3f5] min-h-screen w-full relative overflow-x-hidden">
      <div className="bg-[#f1f3f5] w-full max-w-[768px] mx-auto relative min-h-screen">
        {/* Header - Toolbar */}
        <div className="absolute content-stretch flex gap-[16px] h-[48px] items-start left-0 pb-[10px] pt-0 px-[16px] top-[62px] w-full z-20">
          {/* Back Button */}
          <div className="content-stretch flex gap-[10px] items-center relative shrink-0">
            <div className="bg-white content-stretch flex gap-[12px] h-[44px] items-center justify-center min-w-[44px] mix-blend-multiply px-[2px] py-0 relative rounded-[296px] shrink-0">
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="content-stretch flex h-[36px] items-center justify-center min-w-[36px] px-[8px] py-0 relative rounded-[100px] shrink-0"
                aria-label="뒤로가기"
              >
                <div
                  className="flex flex-col font-['SF_Pro:Medium',sans-serif] font-[510] justify-center leading-[0] relative shrink-0 text-[#404040] text-[17px] text-center text-nowrap"
                  style={{ fontVariationSettings: "'wdth' 100" }}
                >
                  <p className="leading-[normal]">􀯶</p>
                </div>
              </button>
            </div>
          </div>

          {/* Title */}
          <div className="absolute content-stretch flex items-center justify-center left-1/2 top-[13px] translate-x-[-50%]">
            <p
              className="font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[22px] relative shrink-0 text-[#333] text-[17px] text-center text-nowrap tracking-[-0.43px]"
              style={{ fontVariationSettings: "'wdth' 100" }}
            >
              회의록
            </p>
          </div>
        </div>

        {/* Preview Content */}
        <div className="pt-[120px] px-4 pb-8">
          <div
            className="bg-white rounded-[8px] shadow-lg overflow-auto mx-auto custom-scrollbar"
            style={{ maxWidth: "370px", maxHeight: "calc(100vh - 140px)" }}
          >
            <div className="relative">
              <MeetingDocument meeting={minutes} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
