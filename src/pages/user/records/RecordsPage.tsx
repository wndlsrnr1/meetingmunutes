import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  FileText,
  Trash2,
  Eye,
  Calendar,
  User,
  ChevronLeft,
  LogOut,
  Edit,
  Download,
  ChevronRight,
} from "lucide-react";
import {
  getMinutesList,
  getMinutesDetail,
  deleteMinutes,
  updateMinutes,
  MinutesListItem,
  MinutesSchedule,
  MinutesResponse,
} from "../../../api/modules/minutes";
import { alert, confirm } from "../../../utils/alertService";
import { useLogout } from "../../../hooks/auth/useLogout";
import svgPaths from "../../../imports/svg-tmpp8oqopu";
import EditMinutesModal from "../../../components/meeting/EditMinutesModal";
import DownloadFormatModal from "../../../components/meeting/DownloadFormatModal";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import calendar from "../../../api/modules/calendar";

// File download helper function
const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export default function RecordsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const { mutate: logout } = useLogout();

  // 모달 상태 관리
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [selectedMinutes, setSelectedMinutes] =
    useState<MinutesListItem | null>(null);
  const [selectedMinutesDetail, setSelectedMinutesDetail] = useState<
    MinutesResponse["body"] | null
  >(null);

  // 회의록 목록 조회
  const {
    data: minutesData,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["minutes"],
    queryFn: getMinutesList,
  });

  // 회의록 수정 mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      updateMinutes(id, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["minutes"] });
      queryClient.invalidateQueries({ queryKey: ["minutes", variables.id] }); // 특정 회의록 상세도 갱신
      queryClient.invalidateQueries({ queryKey: ["calendars"] }); // 캘린더도 갱신
      alert("회의록이 수정되었습니다.");
      setEditModalOpen(false);
    },
    onError: () => {
      alert("회의록 수정에 실패했습니다.");
    },
  });

  // 캘린더 생성 mutation
  const createCalendarMutation = useMutation(calendar.createCalendar());

  // 캘린더 삭제 mutation
  const deleteCalendarMutation = useMutation(calendar.deleteCalendar());

  // 회의록 삭제
  const deleteMutation = useMutation({
    mutationFn: deleteMinutes,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["minutes"] });
      alert("회의록이 삭제되었습니다.");
    },
    onError: () => {
      alert("회의록 삭제에 실패했습니다.");
    },
  });

  const handleDelete = async (id: number, title: string) => {
    const confirmed = await confirm(`"${title}" 회의록을 삭제하시겠습니까?`);
    if (confirmed) {
      deleteMutation.mutate(id);
    }
  };

  const handleViewDetail = (id: number) => {
    navigate(`/meeting/detail/${id}`);
  };

  const handleEdit = async (item: MinutesListItem) => {
    try {
      setSelectedMinutes(item);
      // 상세 정보 조회
      const detailResponse = await getMinutesDetail(item.id);
      setSelectedMinutesDetail(detailResponse.body);
      setEditModalOpen(true);
    } catch (error) {
      console.error("회의록 상세 조회 실패:", error);
      alert("회의록 상세 정보를 불러올 수 없습니다.");
    }
  };

  const handleDownload = (item: MinutesListItem) => {
    setSelectedMinutes(item);
    setDownloadModalOpen(true);
  };

  const handleSaveEdit = (updatedData: any) => {
    if (selectedMinutes) {
      updateMutation.mutate({
        id: selectedMinutes.id,
        data: updatedData,
      });
    }
  };

  const handleDownloadFormat = async (format: "word" | "pdf") => {
    if (!selectedMinutes) return;

    try {
      // 회의록 상세 정보 조회
      const detailResponse = await getMinutesDetail(selectedMinutes.id);
      const detail = detailResponse.body;

      if (format === "word") {
        await downloadAsWord(detail);
      } else {
        await downloadAsPDF(detail);
      }
    } catch (error) {
      console.error("다운로드 실패:", error);
      alert("다운로드에 실패했습니다.");
    }
  };

  // Word 다운로드 (HTML 기반)
  const downloadAsWord = async (detail: any) => {
    // HTML 문서 생성
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${detail.title || "회의록"}</title>
        <style>
          body {
            font-family: 'Malgun Gothic', '맑은 고딕', Arial, sans-serif;
            margin: 40px;
            line-height: 1.6;
          }
          h1 {
            text-align: center;
            font-size: 24px;
            margin-bottom: 10px;
          }
          h2 {
            text-align: center;
            font-size: 20px;
            margin-bottom: 20px;
          }
          h3 {
            font-size: 16px;
            margin-top: 20px;
            margin-bottom: 10px;
            border-bottom: 2px solid #333;
            padding-bottom: 5px;
          }
          .meta-info {
            margin-bottom: 20px;
          }
          .meta-info p {
            margin: 5px 0;
          }
          .content {
            margin: 20px 0;
          }
          ul {
            margin: 10px 0;
            padding-left: 20px;
          }
          li {
            margin: 5px 0;
          }
        </style>
      </head>
      <body>
        <h1>회의록</h1>
        <h2>${detail.title || ""}</h2>
        
        <div class="meta-info">
          <p><strong>회의 날짜:</strong> ${new Date(detail.meetingAt).toLocaleDateString("ko-KR")}</p>
          ${detail.departmentName ? `<p><strong>부서:</strong> ${detail.departmentName}</p>` : ""}
          ${detail.author ? `<p><strong>작성자:</strong> ${detail.author}</p>` : ""}
          ${detail.participants && detail.participants.length > 0 ? `<p><strong>참석자:</strong> ${detail.participants.join(", ")}</p>` : ""}
        </div>
        
        <h3>요약</h3>
        <div class="content">
          <p>${detail.summary || ""}</p>
        </div>
        
        ${
          detail.meetingOverview
            ? `
          <h3>회의 개요</h3>
          <div class="content">
            <p>${detail.meetingOverview}</p>
          </div>
        `
            : ""
        }
        
        ${
          detail.fullContent
            ? `
          <h3>회의 내용</h3>
          <div class="content">
            <p>${detail.fullContent.replace(/\n/g, "<br>")}</p>
          </div>
        `
            : ""
        }
        
        ${
          detail.decisions && detail.decisions.length > 0
            ? `
          <h3>결정 사항</h3>
          <ul>
            ${detail.decisions.map((decision: string) => `<li>${decision}</li>`).join("")}
          </ul>
        `
            : ""
        }
        
        ${
          detail.schedules && detail.schedules.length > 0
            ? `
          <h3>일정</h3>
          <ul>
            ${detail.schedules
              .map(
                (schedule: any) =>
                  `<li>${schedule.name} (담당: ${schedule.assignee}, 기한: ${new Date(schedule.dueAt).toLocaleDateString("ko-KR")})</li>`
              )
              .join("")}
          </ul>
        `
            : ""
        }
      </body>
      </html>
    `;

    // HTML을 Blob으로 변환하여 다운로드
    const blob = new Blob([htmlContent], { type: "application/msword" });
    downloadBlob(blob, `${detail.title || "회의록"}.doc`);
    alert("워드 파일 다운로드가 완료되었습니다.");
  };

  // PDF 다운로드 (html2canvas 사용 - 섹션별 처리)
  const downloadAsPDF = async (detail: any) => {
    try {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      const contentWidth = pageWidth - margin * 2;
      let yPosition = margin;

      // 공통 스타일
      const commonStyle = `
        font-family: 'Pretendard', 'Malgun Gothic', '맑은 고딕', sans-serif;
        background-color: #ffffff;
        box-sizing: border-box;
      `;

      // 섹션 생성 헬퍼 함수
      const createSection = (content: string) => {
        const container = document.createElement("div");
        container.style.cssText = `
          ${commonStyle}
          position: absolute;
          left: -9999px;
          width: ${contentWidth}mm;
          padding: 10mm;
        `;
        container.innerHTML = content;
        document.body.appendChild(container);
        return container;
      };

      // 섹션을 PDF에 추가하는 함수
      const addSectionToPDF = async (container: HTMLElement) => {
        const canvas = await html2canvas(container, {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: "#ffffff",
        });

        document.body.removeChild(container);

        const imgData = canvas.toDataURL("image/png");
        const imgWidth = contentWidth;
        const imgHeight = (canvas.height * contentWidth) / canvas.width;

        // 현재 페이지에 공간이 충분한지 확인
        if (yPosition + imgHeight > pageHeight - margin) {
          // 새 페이지 추가
          pdf.addPage();
          yPosition = margin;
        }

        // 이미지가 한 페이지보다 크면 분할
        if (imgHeight > pageHeight - margin * 2) {
          let remainingHeight = imgHeight;
          let sourceY = 0;

          while (remainingHeight > 0) {
            const availableHeight = pageHeight - yPosition - margin;
            const sliceHeight = Math.min(availableHeight, remainingHeight);

            // 원본 이미지에서 잘라낼 영역 계산
            const sourceHeight = (sliceHeight * canvas.height) / imgHeight;

            // 임시 canvas 생성하여 이미지 일부만 추출
            const tempCanvas = document.createElement("canvas");
            tempCanvas.width = canvas.width;
            tempCanvas.height = sourceHeight;
            const tempCtx = tempCanvas.getContext("2d");

            if (tempCtx) {
              tempCtx.drawImage(
                canvas,
                0,
                sourceY,
                canvas.width,
                sourceHeight,
                0,
                0,
                canvas.width,
                sourceHeight
              );

              const slicedImgData = tempCanvas.toDataURL("image/png");
              pdf.addImage(
                slicedImgData,
                "PNG",
                margin,
                yPosition,
                imgWidth,
                sliceHeight
              );
            }

            remainingHeight -= sliceHeight;
            sourceY += sourceHeight;

            if (remainingHeight > 0) {
              pdf.addPage();
              yPosition = margin;
            } else {
              yPosition += sliceHeight;
            }
          }
        } else {
          pdf.addImage(imgData, "PNG", margin, yPosition, imgWidth, imgHeight);
          yPosition += imgHeight + 5; // 섹션 간 여백
        }
      };

      // 1. 헤더 (제목)
      const headerSection = createSection(`
        <div>
          <h1 style="text-align: center; font-size: 24px; font-weight: 600; margin: 0 0 8px 0; color: #111;">
            회의록
          </h1>
          <h2 style="text-align: center; font-size: 20px; font-weight: 500; margin: 0 0 20px 0; color: #111;">
            ${detail.title || ""}
          </h2>
        </div>
      `);
      await addSectionToPDF(headerSection);

      // 2. 메타 정보
      const metaSection = createSection(`
        <div style="font-size: 13px; color: #495057; line-height: 1.8;">
          <p style="margin: 4px 0;"><strong>회의 날짜:</strong> ${new Date(detail.meetingAt).toLocaleDateString("ko-KR")}</p>
          ${detail.departmentName ? `<p style="margin: 4px 0;"><strong>부서:</strong> ${detail.departmentName}</p>` : ""}
          ${detail.author ? `<p style="margin: 4px 0;"><strong>작성자:</strong> ${detail.author}</p>` : ""}
          ${detail.participants && detail.participants.length > 0 ? `<p style="margin: 4px 0;"><strong>참석자:</strong> ${detail.participants.join(", ")}</p>` : ""}
        </div>
      `);
      await addSectionToPDF(metaSection);

      // 3. 요약
      const summarySection = createSection(`
        <div>
          <h3 style="font-size: 16px; font-weight: 600; margin: 10px 0 10px 0; padding-bottom: 6px; border-bottom: 2px solid #333; color: #111;">
            요약
          </h3>
          <p style="font-size: 13px; line-height: 1.7; color: #333; margin: 8px 0; white-space: pre-wrap;">
            ${detail.summary || ""}
          </p>
        </div>
      `);
      await addSectionToPDF(summarySection);

      // 4. 회의 개요
      if (detail.meetingOverview) {
        const overviewSection = createSection(`
          <div>
            <h3 style="font-size: 16px; font-weight: 600; margin: 10px 0 10px 0; padding-bottom: 6px; border-bottom: 2px solid #333; color: #111;">
              회의 개요
            </h3>
            <p style="font-size: 13px; line-height: 1.7; color: #333; margin: 8px 0; white-space: pre-wrap;">
              ${detail.meetingOverview}
            </p>
          </div>
        `);
        await addSectionToPDF(overviewSection);
      }

      // 5. 회의 내용
      if (detail.fullContent) {
        const contentSection = createSection(`
          <div>
            <h3 style="font-size: 16px; font-weight: 600; margin: 10px 0 10px 0; padding-bottom: 6px; border-bottom: 2px solid #333; color: #111;">
              회의 내용
            </h3>
            <p style="font-size: 13px; line-height: 1.7; color: #333; margin: 8px 0; white-space: pre-wrap;">
              ${detail.fullContent}
            </p>
          </div>
        `);
        await addSectionToPDF(contentSection);
      }

      // 6. 결정 사항
      if (detail.decisions && detail.decisions.length > 0) {
        const decisionsSection = createSection(`
          <div>
            <h3 style="font-size: 16px; font-weight: 600; margin: 10px 0 10px 0; padding-bottom: 6px; border-bottom: 2px solid #333; color: #111;">
              결정 사항
            </h3>
            <ul style="margin: 8px 0; padding-left: 24px; font-size: 13px; line-height: 1.8; color: #333;">
              ${detail.decisions.map((decision: string) => `<li style="margin: 6px 0;">${decision}</li>`).join("")}
            </ul>
          </div>
        `);
        await addSectionToPDF(decisionsSection);
      }

      // 7. 일정
      if (detail.schedules && detail.schedules.length > 0) {
        const schedulesSection = createSection(`
          <div>
            <h3 style="font-size: 16px; font-weight: 600; margin: 10px 0 10px 0; padding-bottom: 6px; border-bottom: 2px solid #333; color: #111;">
              일정
            </h3>
            <ul style="margin: 8px 0; padding-left: 24px; font-size: 13px; line-height: 1.8; color: #333;">
              ${detail.schedules
                .map(
                  (schedule: any) => `
                <li style="margin: 6px 0;">
                  ${schedule.name} 
                  <span style="color: #666;">(담당: ${schedule.assignee}, 기한: ${new Date(schedule.dueAt).toLocaleDateString("ko-KR")})</span>
                </li>
              `
                )
                .join("")}
            </ul>
          </div>
        `);
        await addSectionToPDF(schedulesSection);
      }

      pdf.save(`${detail.title || "회의록"}.pdf`);
      alert("PDF 파일 다운로드가 완료되었습니다.");
    } catch (error) {
      console.error("PDF 생성 실패:", error);
      alert("PDF 생성에 실패했습니다.");
    }
  };

  // 검색 필터링 및 최신순 정렬
  const filteredMinutes = (
    minutesData?.results?.filter(
      (item: MinutesListItem) =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.departmentName
          ?.toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        item.author?.toLowerCase().includes(searchQuery.toLowerCase())
    ) || []
  ).sort(
    (a, b) => new Date(b.meetingAt).getTime() - new Date(a.meetingAt).getTime()
  );

  // 날짜 포맷팅
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}.${month}.${day}`;
  };

  // 페이징 처리
  const totalPages = Math.ceil(filteredMinutes.length / itemsPerPage);
  const currentMinutes = filteredMinutes.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="bg-[#f1f3f5] min-h-screen w-full relative overflow-x-hidden">
      <div className="bg-[#f1f3f5] w-full max-w-[768px] mx-auto relative min-h-screen">
        {/* Header - Toolbar (대시보드와 동일) */}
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
                    d={svgPaths.p82039c0}
                    stroke="#111111"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                  <path
                    d={svgPaths.p2c19cb00}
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

        {/* Page Header */}
        <div className="px-4 py-4">
          <div className="flex items-center gap-3 mb-4">
            <button
              onClick={() => navigate("/dashboard")}
              className="w-8 h-8 flex items-center justify-center"
            >
              <ChevronLeft className="w-5 h-5 text-[#404040]" />
            </button>
            <h1 className="font-['SF_Pro:Semibold',sans-serif] font-[590] text-[20px] text-[#111] tracking-[-0.43px]">
              회의록 기록
            </h1>
          </div>

          {/* Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="회의록 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-[44px] px-4 py-2 bg-white rounded-[12px] border border-[#e9ecef] font-['Pretendard:Regular',sans-serif] text-[14px] text-[#111] placeholder:text-[#adb5bd] focus:outline-none focus:border-[#0088FF]"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[#868e96]">
              🔍
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-4 pb-8">
          {isLoading && !minutesData ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-12 h-12 border-4 border-[#0088FF] border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="font-['Pretendard:Regular',sans-serif] text-[14px] text-[#868e96]">
                회의록을 불러오는 중...
              </p>
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-16 h-16 bg-[#ff6b6b] bg-opacity-10 rounded-full flex items-center justify-center mb-4">
                <p className="text-[32px]">⚠️</p>
              </div>
              <p className="font-['Pretendard:Medium',sans-serif] text-[16px] text-[#111] mb-2">
                회의록을 불러올 수 없습니다
              </p>
              <p className="font-['Pretendard:Regular',sans-serif] text-[14px] text-[#868e96] mb-4">
                {error instanceof Error
                  ? error.message
                  : "잠시 후 다시 시도해주세요"}
              </p>
              <button
                onClick={() =>
                  queryClient.invalidateQueries({ queryKey: ["minutes"] })
                }
                className="px-6 py-2 bg-[#0088FF] text-white rounded-[8px] font-['Pretendard:Medium',sans-serif] text-[14px] hover:bg-[#0077ee] transition-colors"
              >
                다시 시도
              </button>
            </div>
          ) : filteredMinutes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-16 h-16 bg-[#f1f3f5] rounded-full flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-[#868e96]" />
              </div>
              <p className="font-['Pretendard:Medium',sans-serif] text-[16px] text-[#111] mb-2">
                {searchQuery ? "검색 결과가 없습니다" : "회의록이 없습니다"}
              </p>
              <p className="font-['Pretendard:Regular',sans-serif] text-[14px] text-[#868e96]">
                {searchQuery
                  ? "다른 검색어를 입력해보세요"
                  : "새로운 회의록을 생성해보세요"}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {currentMinutes.map((item: MinutesListItem) => (
                <div
                  key={item.id}
                  className="bg-white rounded-[12px] p-4 shadow-sm hover:shadow-md transition-shadow"
                >
                  {/* Title */}
                  <h3 className="font-['SF_Pro:Semibold',sans-serif] font-[590] text-[16px] text-[#111] mb-2 tracking-[-0.43px]">
                    {item.title}
                  </h3>

                  {/* Meta Info */}
                  <div className="flex flex-wrap gap-3 mb-3">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#868e96]" />
                      <span className="font-['Pretendard:Regular',sans-serif] text-[12px] text-[#868e96]">
                        {formatDate(item.meetingAt)}
                      </span>
                    </div>
                    {item.departmentName && (
                      <div className="flex items-center gap-1.5">
                        <div className="w-3.5 h-3.5 flex items-center justify-center">
                          <span className="text-[12px]">🏢</span>
                        </div>
                        <span className="font-['Pretendard:Regular',sans-serif] text-[12px] text-[#868e96]">
                          {item.departmentName}
                        </span>
                      </div>
                    )}
                    {item.author && (
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-[#868e96]" />
                        <span className="font-['Pretendard:Regular',sans-serif] text-[12px] text-[#868e96]">
                          {item.author}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-4 gap-2">
                    <button
                      onClick={() => handleViewDetail(item.id)}
                      className="flex items-center justify-center gap-1 h-[36px] bg-[#0088FF] text-white rounded-[8px] font-['Pretendard:Medium',sans-serif] text-[13px] hover:bg-[#0077ee] transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      상세
                    </button>
                    <button
                      onClick={() => handleEdit(item)}
                      className="flex items-center justify-center gap-1 h-[36px] bg-[#27c840] bg-opacity-10 text-[#27c840] rounded-[8px] font-['Pretendard:Medium',sans-serif] text-[13px] hover:bg-opacity-20 transition-colors"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      수정
                    </button>
                    <button
                      onClick={() => handleDownload(item)}
                      className="flex items-center justify-center gap-1 h-[36px] bg-[#868e96] bg-opacity-10 text-[#495057] rounded-[8px] font-['Pretendard:Medium',sans-serif] text-[13px] hover:bg-opacity-20 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      저장
                    </button>
                    <button
                      onClick={() => handleDelete(item.id, item.title)}
                      className="flex items-center justify-center gap-1 h-[36px] bg-[#ff6b6b] bg-opacity-10 text-[#ff6b6b] rounded-[8px] font-['Pretendard:Medium',sans-serif] text-[13px] hover:bg-opacity-20 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      삭제
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {filteredMinutes.length > 0 && totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 px-4 pb-8 mt-6">
            {/* Previous Button */}
            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className={`flex items-center justify-center w-9 h-9 rounded-lg transition-colors ${
                currentPage === 1
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Page Numbers */}
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-9 h-9 rounded-lg font-['SF_Pro:Medium',sans-serif] text-[14px] transition-colors ${
                      currentPage === page
                        ? "bg-[#0088FF] text-white"
                        : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {page}
                  </button>
                )
              )}
            </div>

            {/* Next Button */}
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`flex items-center justify-center w-9 h-9 rounded-lg transition-colors ${
                currentPage === totalPages
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <EditMinutesModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onSave={handleSaveEdit}
        minutesData={selectedMinutes}
        isSaving={updateMutation.isPending}
        fullMinutesData={
          selectedMinutesDetail
            ? {
                meetingOverview: selectedMinutesDetail.meetingOverview,
                decisions: selectedMinutesDetail.decisions,
                schedules: selectedMinutesDetail.schedules,
              }
            : undefined
        }
      />

      {/* Download Format Modal */}
      <DownloadFormatModal
        isOpen={downloadModalOpen}
        onClose={() => setDownloadModalOpen(false)}
        onSelectFormat={handleDownloadFormat}
        minutesTitle={selectedMinutes?.title || ""}
      />
    </div>
  );
}
