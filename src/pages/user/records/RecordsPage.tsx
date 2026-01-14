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
  MinutesResponse,
} from "../../../api/modules/minutes";
import { alert, confirm } from "../../../utils/alertService";
import { useLogout } from "../../../hooks/auth/useLogout";
import svgPaths from "../../../imports/svg-tmpp8oqopu";
import { getFullImageUrl } from "../../../utils/imageUrl";
import EditMinutesModal from "../../../components/meeting/EditMinutesModal";
import DownloadFormatModal from "../../../components/meeting/DownloadFormatModal";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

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
    queryFn: () => getMinutesList({ page: 0, size: 1000 }),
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

  // Word 다운로드 (HTML 기반) - 상세보기 디자인과 통일
  const downloadAsWord = async (detail: any) => {
    const formatDateFull = (dateStr: string) => {
      if (!dateStr) return "";
      const date = new Date(dateStr);
      return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
    };

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${detail.title || "회의록"}</title>
        <style>
          body {
            font-family: 'Malgun Gothic', '맑은 고딕', 'Apple SD Gothic Neo', sans-serif;
            margin: 50px;
            line-height: 1.6;
            color: #495057;
            font-size: 12px;
          }
          .title-main {
            text-align: center;
            font-size: 18px;
            font-weight: 600;
            color: #111;
            margin-bottom: 8px;
          }
          .title-sub {
            text-align: center;
            font-size: 13px;
            font-weight: 400;
            margin-bottom: 16px;
            color: #495057;
          }
          .main-divider {
            width: 100%;
            height: 1.5pt;
            background-color: #868E96;
            margin-bottom: 12px;
            border: none;
          }
          .meta-container {
            display: flex;
            justify-content: space-between;
            margin-bottom: 24px;
            font-size: 11px;
          }
          .meta-date {
            font-weight: 500;
          }
          .meta-author {
            text-align: right;
          }
          .author-label {
            font-weight: 600;
            font-size: 11px;
            color: #212529;
            display: block;
          }
          .author-value {
            font-weight: 400;
            font-size: 10px;
          }
          .section {
            margin-bottom: 20px;
          }
          .section-title {
            font-size: 13px;
            font-weight: 600;
            color: #212529;
            margin-bottom: 8px;
          }
          .section-divider {
            width: 100%;
            height: 0.5pt;
            background-color: #dee2e6;
            margin-bottom: 10px;
            border: none;
          }
          .section-content {
            font-size: 12px;
            white-space: pre-wrap;
          }
          ul {
            margin: 8px 0;
            padding-left: 20px;
          }
          li {
            margin-bottom: 8px;
          }
          .schedule-item {
            background-color: #f8f9fa;
            padding: 12px;
            margin-bottom: 8px;
            border-radius: 4px;
          }
          .schedule-title {
            font-weight: 500;
            font-size: 12px;
            color: #212529;
            margin: 0;
          }
          .schedule-date {
            font-size: 11px;
            color: #6c757d;
            margin: 2px 0 0 0;
          }
        </style>
      </head>
      <body>
        ${(() => {
          let logoUrl = getFullImageUrl(detail.logoFileUrl);

          // 로컬 스토리지에서 복원 시도
          if (!logoUrl && detail.id) {
            const meetingLogoKey = `meeting-logo-${detail.id}`;
            const cachedLogo = localStorage.getItem(meetingLogoKey);
            if (cachedLogo) {
              logoUrl = getFullImageUrl(cachedLogo);
            }
          }

          if (!logoUrl) return "";

          const rawPos = (detail.logPosition || "TOP_LEFT").toUpperCase();
          const isBottom = rawPos.includes("BOTTOM") || rawPos.includes("하단");
          const isRight = rawPos.includes("RIGHT") || rawPos.includes("우");
          const isCenter = rawPos.includes("CENTER") || rawPos.includes("중");
          const align = isRight ? "right" : isCenter ? "center" : "left";

          if (isBottom) return "";

          return `
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 20px;">
              <tr>
                <td align="${align}" style="text-align: ${align}; padding-top: 10px;">
                  <img src="${logoUrl}" width="80" height="50" style="width: 60pt; height: 40pt; display: inline-block;">
                </td>
              </tr>
            </table>
          `;
        })()}
        <div class="title-main" style="${(detail.logPosition || "").includes("TOP_CENTER") ? "margin-top: 60px;" : ""}">회의록</div>
        <div class="title-sub">${detail.title || ""}</div>
        <hr class="main-divider" />

        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 24px;">
          <tr>
            <td align="left" style="font-size: 11px; font-weight: 500; color: #495057;">
              ${formatDateFull(detail.meetingAt)}
            </td>
            ${
              detail.author
                ? `
            <td align="right" style="vertical-align: top;">
              <span style="font-size: 11px; font-weight: 600; color: #212529;">작성자</span><br/>
              <span style="font-size: 10px; font-weight: 400; color: #495057;">${detail.author}</span>
            </td>
            `
                : ""
            }
          </tr>
        </table>

        ${
          detail.participants && detail.participants.length > 0
            ? `
          <div class="section">
            <div class="section-title">참석자</div>
            <div class="section-content">${detail.participants.join(", ")}</div>
          </div>
        `
            : ""
        }

        ${
          detail.meetingOverview
            ? `
          <div class="section">
            <div class="section-title">회의 개요</div>
            <hr class="section-divider" />
            <div class="section-content">${detail.meetingOverview}</div>
          </div>
        `
            : ""
        }

        <div class="section">
          <div class="section-title">주요 요약</div>
          <hr class="section-divider" />
          <div class="section-content">${detail.summary || "내용이 없습니다."}</div>
        </div>

        <div class="section">
          <div class="section-title">결정 사항</div>
          <hr class="section-divider" />
          ${
            detail.decisions && detail.decisions.length > 0
              ? `
            <ul class="section-content">
              ${detail.decisions.map((d: string) => `<li>${d}</li>`).join("")}
            </ul>
          `
              : `<div class="section-content" style="color: #adb5bd;">회의에서 결정된 사항이 없습니다.</div>`
          }
        </div>

        <div class="section">
          <div class="section-title">향후 일정</div>
          <hr class="section-divider" />
          <div>
            ${
              detail.schedules && detail.schedules.length > 0
                ? detail.schedules
                    .map(
                      (s: any) => `
                  <div class="schedule-item">
                    <p class="schedule-title">${s.name || s.title}</p>
                    <p class="schedule-date">${formatDateFull(s.dueAt || s.date)} (담당: ${s.assignee})</p>
                  </div>
                `
                    )
                    .join("")
                : `<div class="section-content" style="color: #adb5bd;">등록된 일정이 없습니다.</div>`
            }
          </div>
        </div>

        ${Object.entries(detail.customFields || {})
          .map(
            ([name, value]) => `
          <div class="section">
            <div class="section-title">${name}</div>
            <hr class="section-divider" />
            <div class="section-content">${value || `${name} 내용이 없습니다.`}</div>
          </div>
        `
          )
          .join("")}

        ${(() => {
          let logoUrl = getFullImageUrl(detail.logoFileUrl);

          if (!logoUrl && detail.id) {
            const meetingLogoKey = `meeting-logo-${detail.id}`;
            const cachedLogo = localStorage.getItem(meetingLogoKey);
            if (cachedLogo) {
              logoUrl = getFullImageUrl(cachedLogo);
            }
          }

          if (!logoUrl) return "";

          const rawPos = (detail.logPosition || "TOP_LEFT").toUpperCase();
          if (!(rawPos.includes("BOTTOM") || rawPos.includes("하단")))
            return "";

          const isRight = rawPos.includes("RIGHT") || rawPos.includes("우");
          const isCenter = rawPos.includes("CENTER") || rawPos.includes("중");
          const align = isRight ? "right" : isCenter ? "center" : "left";

          return `
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top: 40px;">
              <tr>
                <td align="${align}" style="text-align: ${align};">
                  <img src="${logoUrl}" width="80" height="50" style="width: 60pt; height: 40pt; display: inline-block;">
                </td>
              </tr>
            </table>
          `;
        })()}
      </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: "application/msword" });
    downloadBlob(blob, `${detail.title || "회의록"}.doc`);
    alert("워드 파일 다운로드가 완료되었습니다.");
  };

  // PDF 다운로드 - 상세보기 디자인과 완벽 통일
  const downloadAsPDF = async (detail: any) => {
    try {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20; // 상세보기의 20mm 여백 반영
      const contentWidth = pageWidth - margin * 2;
      let yPosition = 15; // 상단 여백 15mm

      // 공통 날짜 포맷팅 함수
      const formatDateFull = (dateStr: string) => {
        if (!dateStr) {
          const now = new Date();
          return `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일`;
        }
        const date = new Date(dateStr);
        return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
      };

      // 공통 스타일
      const commonStyle = `
        font-family: 'Malgun Gothic', 'Apple SD Gothic Neo', '맑은 고딕', sans-serif;
        background-color: #ffffff;
        box-sizing: border-box;
        width: ${contentWidth}mm;
        color: #495057;
      `;

      // 섹션 생성 헬퍼 함수
      const createSection = (content: string, width?: string) => {
        const container = document.createElement("div");
        container.style.cssText = `
          ${commonStyle}
          position: absolute;
          left: -9999px;
          ${width ? `width: ${width};` : ""}
          padding: 0;
        `;
        container.innerHTML = content;
        document.body.appendChild(container);
        return container;
      };

      // 섹션을 PDF에 추가하는 함수
      const addSectionToPDF = async (
        container: HTMLElement,
        customY?: number
      ) => {
        const canvas = await html2canvas(container, {
          scale: 3, // 품질 향상을 위해 스케일 업
          useCORS: true,
          logging: false,
          backgroundColor: "#ffffff",
        });

        document.body.removeChild(container);

        const imgData = canvas.toDataURL("image/png");

        // canvas.width가 0인 경우 방지
        if (canvas.width === 0) return;

        // 원본 비율 유지하면서 contentWidth에 맞춤
        const finalWidth = contentWidth;
        const finalHeight = (canvas.height * contentWidth) / canvas.width;

        if (customY !== undefined) {
          yPosition = customY;
        }

        if (yPosition + finalHeight > pageHeight - margin) {
          pdf.addPage();
          yPosition = margin;
        }

        pdf.addImage(
          imgData,
          "PNG",
          margin,
          yPosition,
          finalWidth,
          finalHeight
        );
        yPosition += finalHeight;
      };

      const pos = (
        detail.logoPosition ||
        detail.logPosition ||
        "TOP_LEFT"
      ).toUpperCase();
      const isBottom = pos.includes("BOTTOM") || pos.includes("하단");
      const isRight = pos.includes("RIGHT") || pos.includes("우");
      const isCenter = pos.includes("CENTER") || pos.includes("중");
      const align = isRight ? "right" : isCenter ? "center" : "left";

      // 0. 로고 데이터 가져오기 (Base64 변환하여 모든 보안 이슈 우회)
      const logoSrc = await (async () => {
        let url = getFullImageUrl(detail.logoFileUrl);
        if (!url && detail.id) {
          const cached = localStorage.getItem(`meeting-logo-${detail.id}`);
          if (cached) url = getFullImageUrl(cached);
        }
        if (!url) return null;
        if (url.startsWith("data:")) return url;

        try {
          const res = await fetch(url);
          const blob = await res.blob();
          return new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(blob);
          });
        } catch (e) {
          return url;
        }
      })();

      const logoImgHtml = logoSrc
        ? `
        <table width="100%" border="0" cellpadding="0" cellspacing="0" style="margin-bottom: 10px;">
          <tr>
            <td align="${align}" style="text-align: ${align};">
              <img src="${logoSrc}" width="80" height="50" style="width: 80px; height: 50px; object-fit: contain; display: block;">
            </td>
          </tr>
        </table>
      `
        : "";

      // 1. 헤더 (디테일 뷰의 제목 스타일 + 로고 통합)
      const headerSection = createSection(`
        <div style="width: 100%;">
          ${!isBottom ? logoImgHtml : ""}
          <div style="text-align: center; margin-bottom: 16px;">
            <p style="font-size: 18px; font-weight: 600; color: #111; margin: 0 0 8px 0;">회의록</p>
            <p style="font-size: 13px; font-weight: 400; color: #495057; margin: 0;">${detail.title || ""}</p>
          </div>
          <div style="width: 100%; height: 1.5px; background-color: #868E96; margin-bottom: 12px;"></div>
        </div>
      `);
      await addSectionToPDF(headerSection);

      // 2. 메타 정보 (날짜 및 작성자)
      const metaSection = createSection(`
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; font-size: 11px;">
          <div style="font-weight: 500;">${formatDateFull(detail.meetingAt)}</div>
          ${
            detail.author
              ? `
            <div style="text-align: right;">
              <div style="font-size: 11px; font-weight: 600; color: #212529; margin-bottom: 4px;">작성자</div>
              <div style="font-size: 10px; font-weight: 400;">${detail.author}</div>
            </div>
          `
              : ""
          }
        </div>
      `);
      await addSectionToPDF(metaSection);
      yPosition += 10; // 메타 정보 후 여백

      // 1. 헤더 (디테일 뷰의 제목 스타일)
      const addContentSection = async (
        title: string,
        content: string | string[],
        isList = false
      ) => {
        const isEmpty =
          !isList &&
          typeof content === "string" &&
          (content.includes("않습니다") || content.includes("없습니다"));
        const sectionHtml = `
          <div style="margin-bottom: 20px;">
            <p style="font-size: 13px; font-weight: 600; color: #212529; margin: 0 0 8px 0;">${title}</p>
            <div style="width: 100%; height: 1px; background-color: #dee2e6; margin-bottom: 10px;"></div>
            ${
              isList && Array.isArray(content)
                ? `
              <ul style="margin: 0; padding-left: 20px; font-size: 12px; line-height: 1.6;">
                ${content.map((item) => `<li style="margin-bottom: 8px;">${item}</li>`).join("")}
              </ul>
            `
                : `
              <p style="font-size: 12px; line-height: 1.6; margin: 0; white-space: pre-wrap; color: ${isEmpty ? "#adb5bd" : "#495057"};">${content}</p>
            `
            }
          </div>
        `;
        const section = createSection(sectionHtml);
        await addSectionToPDF(section);
        yPosition += 5; // 섹션 간 간격
      };

      // 참석자
      if (detail.participants && detail.participants.length > 0) {
        const participantsHtml = `
          <div style="margin-bottom: 20px;">
            <p style="font-size: 13px; font-weight: 600; color: #212529; margin: 0 0 8px 0;">참석자</p>
            <p style="font-size: 12px; line-height: 1.6; margin: 0;">${detail.participants.join(", ")}</p>
          </div>
        `;
        await addSectionToPDF(createSection(participantsHtml));
        yPosition += 5;
      }

      // 회의 개요
      if (detail.meetingOverview) {
        await addContentSection("회의 개요", detail.meetingOverview);
      }

      // 주요 요약
      await addContentSection(
        "주요 요약",
        detail.summary || "내용이 없습니다."
      );

      // 결정 사항
      await addContentSection(
        "결정 사항",
        detail.decisions && detail.decisions.length > 0
          ? detail.decisions
          : "회의에서 결정된 사항이 없습니다.",
        detail.decisions && detail.decisions.length > 0
      );

      // 향후 일정
      const schedulesHtml = `
        <div style="margin-bottom: 20px;">
          <p style="font-size: 13px; font-weight: 600; color: #212529; margin: 0 0 8px 0;">향후 일정</p>
          <div style="width: 100%; height: 1px; background-color: #dee2e6; margin-bottom: 12px;"></div>
          ${
            detail.schedules && detail.schedules.length > 0
              ? `
            <div style="display: flex; flex-direction: column; gap: 8px;">
              ${detail.schedules
                .map(
                  (s: any) => `
                <div style="background-color: #f8f9fa; border-radius: 4px; padding: 12px; display: flex; align-items: center; margin-bottom: 8px;">
                  <div style="display: flex; flex-direction: column; gap: 2px;">
                    <p style="font-size: 12px; font-weight: 500; color: #212529; margin: 0;">${s.name || s.title}</p>
                    <p style="font-size: 11px; color: #6c757d; margin: 0;">${formatDateFull(s.dueAt || s.date)} (담당: ${s.assignee})</p>
                  </div>
                </div>
              `
                )
                .join("")}
            </div>
          `
              : `<p style="font-size: 12px; color: #adb5bd; margin: 0;">등록된 일정이 없습니다.</p>`
          }
        </div>
      `;
      await addSectionToPDF(createSection(schedulesHtml));
      yPosition += 5;

      // 커스텀 섹션 추가
      if (detail.customFields && Object.keys(detail.customFields).length > 0) {
        for (const [name, value] of Object.entries(detail.customFields)) {
          await addContentSection(
            name,
            (value as string) || `${name} 내용이 없습니다.`
          );
        }
      }

      // 마지막 단계: 하단 로고 통합 처리
      if (isBottom && logoSrc) {
        const footerSection = createSection(`
          <div style="margin-top: 20px; width: 100%;">
            ${logoImgHtml}
          </div>
        `);
        await addSectionToPDF(footerSection);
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
                participants: selectedMinutesDetail.participants,
                customFields: selectedMinutesDetail.customFields,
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
