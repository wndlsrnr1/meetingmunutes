import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronRight,
  Plus,
  Menu,
  Mic,
  Upload,
  FileText,
  Calendar,
  CreditCard,
  LogOut,
  X,
} from "lucide-react";
import { MeetingControlSection } from "./components/MeetingControlSection";
import { MeetingMinutesSection } from "./components/MeetingMinutesSection";
import { useTemplates } from "../../../hooks/templates/useTemplates";
import { useMeetingRecording } from "../../../hooks/meetings/useMeetingRecording";
import {
  useMeetings,
  useDeleteMeeting,
} from "../../../hooks/meetings/useMeetings";
import { useLogout } from "../../../hooks/auth/useLogout";
import { useUploadAudioFile } from "../../../hooks/audio/useAudioUpload";
import { useAppSelector } from "../../../store/hooks";
import { Template } from "../../../api/modules/templates";
import { alert, confirm } from "../../../utils/alertService";
import { getKoreanDateString, getKoreanDate } from "../../../utils/dateUtils";
import { getFullImageUrl } from "../../../utils/imageUrl";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import svgPaths from "../../../imports/svg-tmpp8oqopu";

export default function DashboardPage() {
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.user.currentUser);
  const { data: templates = [], isLoading } = useTemplates();
  const { data: meetings = [] } = useMeetings();
  const { isRecording, transcript, startRecording, stopRecording } =
    useMeetingRecording();
  const { mutate: logout } = useLogout();
  const { mutate: deleteMeeting } = useDeleteMeeting();
  const { mutate: uploadAudioFile, isPending: isUploading } =
    useUploadAudioFile();
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(
    null
  );
  const [isPlusFabOpen, setIsPlusFabOpen] = useState(false);
  const [isMenuFabOpen, setIsMenuFabOpen] = useState(false);
  const [showStorageAlert, setShowStorageAlert] = useState(false);

  // 디버깅: user 정보 확인
  console.log("DashboardPage - user:", user);
  console.log("DashboardPage - totalMinutes:", user?.totalMinutes);

  // 남은 이용시간 계산 (totalMinutes 기준)
  const totalMinutes = user?.totalMinutes || 0;
  const remainingHours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  const usedPercentage = 45;
  const isStorageActive = user?.storageSubscription?.isActive || false; // Redux store에서 가져오기
  const totalStorage = 1024; // GB
  const usedStorage = 0; // 초기 상태: 0TB (백엔드 연결 전)

  // 플랜 종료까지 남은 일수 계산
  const daysUntilExpiry = (() => {
    if (!isStorageActive || !user?.storageSubscription?.expiryDate) return 0;
    const today = new Date();
    const endDate = new Date(user.storageSubscription.expiryDate);
    const diffTime = endDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  })();

  // 회의록 PDF 다운로드 함수
  const downloadMeeting = async (meeting: any) => {
    try {
      // 임시 컨테이너 생성
      const tempContainer = document.createElement("div");
      tempContainer.style.position = "absolute";
      tempContainer.style.left = "-9999px";
      tempContainer.style.top = "0";
      tempContainer.style.width = "210mm"; // A4 너비
      document.body.appendChild(tempContainer);

      // MeetingDocument와 동일한 HTML 구조 생성
      const template = meeting.templateData;
      const includeItems = template?.includeItems || {
        author: true,
        participants: true,
        title: true,
        summary: true,
        fullContent: true,
        schedule: true,
        meetingDate: true,
      };

      const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
      };

      // 회의 날짜와 같은 달의 일정만 필터링
      const filterSchedulesByMonth = () => {
        if (!meeting.schedules || !includeItems.schedule) return [];

        const meetingDate = new Date(meeting.date);
        const meetingYear = meetingDate.getFullYear();
        const meetingMonth = meetingDate.getMonth();

        return meeting.schedules.filter((schedule: any) => {
          const scheduleDate = new Date(schedule.date);
          return (
            scheduleDate.getFullYear() === meetingYear &&
            scheduleDate.getMonth() === meetingMonth
          );
        });
      };

      const filteredSchedules = filterSchedulesByMonth();

      // 로고 위치 스타일 계산
      const getLogoPositionStyle = () => {
        if (!template?.logoPreview) return "";

        const positions: Record<string, string> = {
          "top-left": "top: 20px; left: 20px;",
          "top-center": "top: 20px; left: 50%; transform: translateX(-50%);",
          "top-right": "top: 20px; right: 20px;",
          "bottom-left": "bottom: 20px; left: 20px;",
          "bottom-center":
            "bottom: 20px; left: 50%; transform: translateX(-50%);",
          "bottom-right": "bottom: 20px; right: 20px;",
        };

        return positions[template.logoPosition] || positions["top-left"];
      };

      const getTitleMarginTop = () => {
        if (!template?.logoPreview) return "0px";
        if (template.logoPosition === "top-center") {
          return "70px";
        }
        return "0px";
      };

      // 로고 URL 변환 (백엔드 도메인 추��)
      const logoUrl = getFullImageUrl(template?.logoPreview);

      tempContainer.innerHTML = `
        <div style="background: white; position: relative; width: 100%; padding: 30px 20px; font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif;" data-name="A4 - 1">
          ${
            template?.logoPreview
              ? `
            <div style="position: absolute; width: 60px; height: 40px; z-index: 10; ${getLogoPositionStyle()}">
              <img src="${logoUrl}" alt="Company Logo" style="width: 100%; height: 100%; object-fit: contain;" />
            </div>
          `
              : ""
          }

          <p style="font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif; font-weight: 510; line-height: 20px; color: #111; font-size: 15px; text-align: center; margin-bottom: 12px; margin-top: ${getTitleMarginTop()};">
            회의록
          </p>

          ${
            includeItems.title
              ? `
            <p style="font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif; font-weight: normal; line-height: 20px; color: #111; font-size: 11px; text-align: center; margin-bottom: 19px;">
              ${meeting.title}
            </p>
          `
              : ""
          }

          <div style="width: 100%; height: 1px; background: #868E96; margin-bottom: 11px;"></div>

          <div style="display: flex; justify-content: space-between; margin-bottom: 52px;">
            ${
              includeItems.meetingDate
                ? `
              <p style="font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif; font-weight: 510; line-height: 1.2; color: #111; font-size: 8px;">
                ${formatDate(meeting.date)}
              </p>
            `
                : ""
            }

            ${
              includeItems.participants
                ? `
              <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 3px;">
                <p style="font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif; font-weight: 510; line-height: 1.2; color: #111; font-size: 11px;">
                  참석자
                </p>
                ${
                  meeting.participants
                    ?.map(
                      (participant: string) => `
                  <p style="font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif; font-weight: normal; line-height: 1.2; color: #111; font-size: 8px;">
                    ${participant}
                  </p>
                `
                    )
                    .join("") || ""
                }
              </div>
            `
                : ""
            }
          </div>

          ${
            template
              ? `
            <div style="margin-bottom: 27px; page-break-inside: avoid;">
              <p style="font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif; font-weight: 510; line-height: 1.2; color: #111; font-size: 11px; margin-bottom: 6px;">
                부서
              </p>
              <p style="font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif; font-weight: normal; line-height: 1.2; color: #111; font-size: 8px;">
                ${template.department || template.templateName}
              </p>
            </div>
          `
              : ""
          }

          <div style="margin-bottom: 8px; page-break-inside: avoid;">
            <p style="font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif; font-weight: 510; line-height: 1.2; color: #111; font-size: 11px; margin-bottom: 6px;">
              주요 요약
            </p>
            <div style="width: 100%; height: 1px; background: #868E96; margin-bottom: 8px;"></div>
            <p style="font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif; font-weight: normal; line-height: 1.4; color: #111; font-size: 8px;">
              ${meeting.agenda || template?.agenda || "프로젝트 진행상황 논의 및 향후 일정 계획"}
            </p>
          </div>

          ${
            includeItems.summary
              ? `
            <div style="margin-bottom: 30px; margin-top: 30px; page-break-inside: avoid;">
              <p style="font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif; font-weight: 510; line-height: 1.2; color: #111; font-size: 11px; margin-bottom: 6px;">
                요약
              </p>
              <div style="width: 100%; height: 1px; background: #868E96; margin-bottom: 8px;"></div>
              <p style="font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif; font-weight: normal; line-height: 1.4; color: #111; font-size: 8px; word-wrap: break-word;">
                ${meeting.summary || "AI로 요약된 내용이 작성될 예정입니다."}
              </p>
            </div>
          `
              : ""
          }

          ${
            includeItems.fullContent
              ? `
            <div style="margin-bottom: 30px;">
              <p style="font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif; font-weight: 510; line-height: 20px; color: #111; font-size: 11px; margin-bottom: 6px;">
                회의 내용
              </p>
              <div style="width: 100%; height: 1px; background: #868E96; margin-bottom: 8px;"></div>

              <div style="display: flex; flex-direction: column; gap: 8px;">
                ${
                  meeting.transcript && meeting.transcript.length > 0
                    ? meeting.transcript
                        .map((segment: any) => {
                          const colors = ["#0088FF", "#FF5F57", "#FEBC2F"];
                          const speakerMatch = segment.speaker.match(/(\d+)/);
                          const speakerNumber = speakerMatch
                            ? parseInt(speakerMatch[1], 10)
                            : 1;
                          const color =
                            colors[(speakerNumber - 1) % colors.length];

                          return `
                    <div style="display: flex; gap: 7.8px; align-items: flex-start; page-break-inside: avoid;">
                      <div style="display: flex; align-items: center; justify-content: center; flex-shrink: 0; width: 0; min-height: 24px;">
                        <div style="transform: rotate(90deg);">
                          <div style="height: 2px; width: 24px; background-color: ${color}; border-radius: 1px;"></div>
                        </div>
                      </div>
                      <div style="display: flex; flex-direction: column; gap: 2.4px; flex: 1;">
                        <div style="display: flex; gap: 4.2px; align-items: flex-end;">
                          <p style="font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif; font-weight: normal; line-height: 1.4; color: #212529; font-size: 8.4px;">
                            ${segment.speaker}
                          </p>
                          <p style="font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif; font-weight: normal; line-height: 1.4; color: #495057; font-size: 6.6px;">
                            ${segment.timestamp}
                          </p>
                        </div>
                        <p style="font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif; font-weight: normal; line-height: 1.5; color: #111; font-size: 9.6px; word-wrap: break-word;">
                          ${segment.text}
                        </p>
                      </div>
                    </div>
                  `;
                        })
                        .join("")
                    : `
                  <p style="font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif; font-weight: normal; line-height: 1.4; color: #111; font-size: 9.6px;">
                    회의 내용이 없습니다.
                  </p>
                `
                }
              </div>
            </div>
          `
              : ""
          }

          ${
            filteredSchedules.length > 0
              ? `
            <div style="margin-bottom: 30px;">
              <p style="font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif; font-weight: normal; line-height: 1.2; color: #111; font-size: 11px; margin-bottom: 6px;">
                일정
              </p>
              <div style="width: 100%; height: 1px; background: #868E96; margin-bottom: 20px;"></div>

              <div style="display: flex; flex-direction: column; gap: 4px;">
                ${filteredSchedules
                  .map(
                    (schedule: any) => `
                  <div style="background: #f0fdf4; height: 45px; border-radius: 3px; padding: 0 15px; display: flex; align-items: center; page-break-inside: avoid;">
                    <div style="display: flex; gap: 8px; align-items: center;">
                      <div style="flex-shrink: 0; width: 16px; height: 16px; background-color: #27C840; border-radius: 2px;"></div>
                      <div style="display: flex; flex-direction: column;">
                        <p style="font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif; font-weight: normal; line-height: 1.2; color: #111; font-size: 9px;">
                          ${schedule.title}
                        </p>
                        <p style="font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif; font-weight: normal; line-height: 1.2; color: #343a40; font-size: 7px;">
                          ${schedule.date}
                        </p>
                      </div>
                    </div>
                  </div>
                `
                  )
                  .join("")}
              </div>
            </div>
          `
              : ""
          }
        </div>
      `;

      const documentElement = tempContainer.querySelector(
        '[data-name="A4 - 1"]'
      ) as HTMLElement;
      if (!documentElement) {
        throw new Error("문서를 찾을 수 없습니다.");
      }

      // 약간 대기여 이미지 로딩 완료
      await new Promise((resolve) => setTimeout(resolve, 300));

      // html2canvas로 캡처
      const canvas = await html2canvas(documentElement, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
        logging: false,
      });

      // 임시 컨테이너 제거
      document.body.removeChild(tempContainer);

      // Canvas를 이미지로 변환
      const imgData = canvas.toDataURL("image/png", 1.0);

      // PDF 생성
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      // 이미지 크기 계산 (픽셀 -> mm)
      const imgWidthPx = canvas.width / 2; // scale 2이므로 나누기 2
      const imgHeightPx = canvas.height / 2;

      // PDF 너비에 맞춰 이미지 크기 조정
      const ratio = pdfWidth / imgWidthPx;
      const imgWidth = pdfWidth;
      const imgHeight = imgHeightPx * ratio;

      // 여러 페이지로 나누기
      let heightLeft = imgHeight;
      let position = 0;

      // 첫 페이지
      pdf.addImage(
        imgData,
        "PNG",
        0,
        position,
        imgWidth,
        imgHeight,
        undefined,
        "FAST"
      );
      heightLeft -= pdfHeight;

      // 추가 페이지들
      while (heightLeft > 0) {
        position = -(imgHeight - heightLeft); // 남은 높이만큼 위로 이동
        pdf.addPage();
        pdf.addImage(
          imgData,
          "PNG",
          0,
          position,
          imgWidth,
          imgHeight,
          undefined,
          "FAST"
        );
        heightLeft -= pdfHeight;
      }

      // 파일명 생성
      const fileName = `${meeting.title || "회의록"}_${getKoreanDateString()}.pdf`;

      // PDF 저장
      pdf.save(fileName);
    } catch (error) {
      console.error("PDF 생성 실패:", error);
      alert("PDF 생성에 실패했습니다. 다시 시도해주세요.");
    }
  };

  // 회의록 삭제 함수
  const handleDeleteMeeting = async (meetingId: string) => {
    const confirmed = await confirm("회의록을 삭제하시겠습니까?");
    if (confirmed) {
      deleteMeeting(meetingId, {
        onError: (error) => {
          console.error("Failed to delete meeting:", error);
          alert("회의록 삭제에 실패했습니다. 다시 시도해주세요.");
        },
      });
    }
  };

  // 녹음/���의 시작 전 시간 체크 함수
  const checkRemainingTime = (): boolean => {
    if (totalMinutes === 0) {
      alert("크레딧을 충전해주세요.");
      return false;
    }
    return true;
  };

  // 녹음 시작 핸들러
  const handleStartRecording = () => {
    if (!checkRemainingTime()) {
      return;
    }
    navigate("/recording");
  };

  // 새 의 생 핸들러
  const handleNewMeeting = () => {
    if (!checkRemainingTime()) {
      return;
    }
    navigate("/recording");
  };

  // 기 템플릿 선택
  useEffect(() => {
    const defaultTemplate =
      templates.find((t) => t.isDefault) || templates[0] || null;
    if (defaultTemplate && !selectedTemplate) {
      setSelectedTemplate(defaultTemplate);
    }
  }, [templates, selectedTemplate]);

  // 회의록 데이터 - DashboardPage에서는 표시하지 않음 (RecordsPage에서만 표시)
  const recentMeetings: any[] = [];

  // Handle template selection
  const handleTemplateSelect = (template: Template) => {
    setSelectedTemplate(template);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f1f3f5] w-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0088FF]"></div>
      </div>
    );
  }

  return (
    <div className="bg-[#f1f3f5] min-h-screen w-full relative overflow-x-hidden">
      <div className="bg-[#f1f3f5] w-full max-w-[768px] mx-auto relative min-h-screen">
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

        {/* Usage Stats Cards */}
        <div className="px-4 mt-6">
          <div className="w-full">
            {/* Time Usage Card */}
            <div
              onClick={() => navigate("/credit/purchase")}
              className="bg-white rounded-[13px] p-4 cursor-pointer h-[177px] flex flex-col"
            >
              <div className="flex items-center justify-between mb-6">
                <p
                  className="font-['SF_Pro:Medium',sans-serif] font-[510] text-[16px] text-[#111] leading-[22px]"
                  style={{ fontVariationSettings: "'wdth' 100" }}
                >
                  남은 이용시간
                </p>
                <p className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#868e96] leading-[1.2]">
                  최초 회원가입 시 3시간 무료 제공
                </p>
              </div>
              <p
                className="font-['SF_Pro:Semibold',sans-serif] font-[590] text-[22px] text-[#111] leading-[1.2] mb-6"
                style={{ fontVariationSettings: "'wdth' 100" }}
              >
                {remainingHours}시간 {remainingMinutes}분
              </p>
              <div className="mt-auto w-full h-[4px] bg-[#e9ecef] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0088FF] rounded-full transition-all duration-300"
                  style={{ width: `${usedPercentage}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Meetings Section */}
        <div className="px-4 mt-6">
          <button
            type="button"
            onClick={() => navigate("/records")}
            className="w-full bg-white rounded-[13px] px-4 py-3 flex items-center justify-between hover:bg-neutral-50 transition-colors"
          >
            <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[14px] text-[#111] leading-[1.2]">
              최근 회의
            </p>
            <ChevronRight className="w-5 h-5 text-[#868e96]" />
          </button>
        </div>

        {/* Meeting Cards */}
        <div className="px-4 mt-4 pb-32 space-y-4">
          {recentMeetings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <button
                type="button"
                onClick={() => handleNewMeeting()}
                className="bg-[#0088FF] rounded-[20px] px-12 py-4 hover:bg-[#0077DD] transition-colors min-w-[200px]"
              >
                <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[14px] text-white leading-[1.2]">
                  새 회의 시작하기
                </p>
              </button>
              <button
                type="button"
                onClick={() => navigate("/templates")}
                className="bg-white rounded-[20px] px-12 py-4 hover:bg-neutral-50 transition-colors border border-[#dee2e6] min-w-[200px]"
              >
                <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[14px] text-[#111] leading-[1.2]">
                  보고서 양식
                </p>
              </button>
            </div>
          ) : (
            recentMeetings.map((meeting) => (
              <div
                key={meeting.id}
                className="bg-white rounded-[13px] p-4 relative cursor-pointer hover:bg-neutral-50 transition-colors"
                onClick={() => navigate(`/meeting/detail/${meeting.id}`)}
              >
                {/* Title */}
                <p className="font-['SF_Pro:Semibold',sans-serif] font-semibold text-[14px] text-[#111] leading-[1.2] tracking-[-0.08px] pr-16">
                  {meeting.title || "프로젝트 진행 상황 점"}
                </p>

                {/* Date and Time */}
                <div className="flex items-center gap-1 mt-[6px]">
                  <p className="font-['SF_Pro:Regular',sans-serif] text-[9px] text-[#868e96] leading-[1.2] tracking-[-0.08px]">
                    {meeting.date || "2025-12-03"}
                  </p>
                  <p className="font-['SF_Pro:Regular',sans-serif] text-[9px] text-[#868e96] leading-[1.2] tracking-[-0.08px]">
                    {meeting.startTime || "14:00"} -{" "}
                    {meeting.endTime || "15:30"}
                  </p>
                  <p className="font-['SF_Pro:Regular',sans-serif] text-[9px] text-[#868e96] leading-[1.2] tracking-[-0.08px]">
                    {meeting.participants?.length || 3}명 참석
                  </p>
                </div>

                {/* Main Agenda */}
                <div className="mt-4">
                  <span className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.08px]">
                    주요 요약:{" "}
                  </span>
                  <span className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#343a40] leading-[1.2] tracking-[-0.08px]">
                    {meeting.agenda ||
                      "프로젝트 진행 상 논의 및 향후 일정 계획"}
                  </span>
                </div>

                {/* Summary */}
                <div className="mt-[6px]">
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
                    {meeting.summary ||
                      "현재 70% 료, 다음 주 베타 버전 출시 예정. UI 디자인 금요일지 완료."}
                  </span>
                </div>

                {/* Participants */}
                <div className="mt-[6px]">
                  <span className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.08px]">
                    참석자:{" "}
                  </span>
                  <span className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#343a40] leading-[1.2] tracking-[-0.08px]">
                    {meeting.participants?.join(", ") || "김부장, 이장, 박대리"}
                  </span>
                </div>

                {/* Schedule (if available) */}
                {meeting.scheduleCount && (
                  <div className="mt-[6px]">
                    <span className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.08px]">
                      일정:{" "}
                    </span>
                    <span className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#343a40] leading-[1.2] tracking-[-0.08px]">
                      {meeting.scheduleCount}건
                    </span>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="absolute top-[11px] right-4 flex items-center gap-2">
                  {/* Download Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      downloadMeeting(meeting);
                    }}
                    className="w-[22px] h-[22px]"
                    aria-label="운로드"
                  >
                    <svg
                      className="block size-full"
                      fill="none"
                      preserveAspectRatio="none"
                      viewBox="0 0 22 22"
                    >
                      <path
                        d={svgPaths.p286f6f80}
                        stroke="#0088FF"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                      />
                      <path
                        d={svgPaths.p16404180}
                        stroke="#0088FF"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                      />
                      <path
                        d="M11 13.75V2.75"
                        stroke="#0088FF"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                      />
                    </svg>
                  </button>

                  {/* Delete Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteMeeting(meeting.id);
                    }}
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
          )}
        </div>

        {/* Floating Action Menu - Plus FAB (녹음, 파일 업로드) */}
        {isPlusFabOpen && (
          <div className="fixed bottom-[80px] right-[20px] bg-white rounded-[15px] p-5 shadow-[0px_4px_12px_0px_rgba(0,0,0,0.25)] z-40">
            <div className="flex flex-col gap-5">
              {/* 녹음 */}
              <button
                type="button"
                onClick={() => handleStartRecording()}
                className="flex items-center gap-[15px] hover:opacity-70 transition-opacity"
              >
                <Mic className="w-[22px] h-[22px] text-[#111]" />
                <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.43px]">
                  녹음
                </p>
              </button>

              {/* 파일 업로드 */}
              <button
                type="button"
                onClick={() => {
                  // File upload functionality
                  const fileInput = document.createElement("input");
                  fileInput.type = "file";
                  fileInput.accept = "audio/*";
                  fileInput.onchange = async (event) => {
                    const target = event.target as HTMLInputElement;
                    if (target.files && target.files.length > 0) {
                      const file = target.files[0];

                      uploadAudioFile(file, {
                        onSuccess: (response) => {
                          console.log("오디오 파일 업로드 성공:", response);
                          alert("파일이 업로드되었습니다.");
                          // 응답에서 세션 ID가 있으면 해당 페이지로 이동
                          if (response.body?.files?.[0]?.sessionId) {
                            navigate(
                              `/meeting/detail/${response.body.files[0].sessionId}`
                            );
                          }
                        },
                        onError: (error: any) => {
                          console.error("파일 업로드 실패:", error);
                          const errorMessage =
                            error?.response?.data?.errorMessage ||
                            error?.message ||
                            "파일 업로드에 실패했습니다.";
                          alert(errorMessage);
                        },
                      });
                    }
                  };
                  fileInput.click();
                  setIsPlusFabOpen(false);
                }}
                className="flex items-center gap-[15px] hover:opacity-70 transition-opacity"
              >
                <Upload className="w-[22px] h-[22px] text-[#111]" />
                <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.43px]">
                  파일 업로드
                </p>
              </button>
            </div>
          </div>
        )}

        {/* Floating Action Menu - Menu FAB (캘린더, 크레딧) */}
        {isMenuFabOpen && (
          <div className="fixed bottom-[80px] right-[24px] bg-white rounded-[15px] p-5 shadow-[0px_4px_12px_0px_rgba(0,0,0,0.25)] z-40">
            <div className="flex flex-col gap-5">
              {/* 캘린더 */}
              <button
                type="button"
                onClick={() => {
                  navigate("/calendar");
                  setIsMenuFabOpen(false);
                }}
                className="flex items-center gap-[15px] hover:opacity-70 transition-opacity"
              >
                <Calendar className="w-6 h-6 text-[#111]" />
                <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.43px]">
                  캘린더
                </p>
              </button>

              {/* 데이터 보관 */}
              <button
                type="button"
                onClick={() => {
                  if (!isStorageActive) {
                    setShowStorageAlert(true);
                    setIsMenuFabOpen(false);
                  } else {
                    navigate("/storage");
                    setIsMenuFabOpen(false);
                  }
                }}
                className="flex items-center gap-[15px] hover:opacity-70 transition-opacity"
              >
                <svg
                  className="w-[22px] h-[22px]"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M21 16V8C20.9996 7.64927 20.9071 7.30481 20.7315 7.00116C20.556 6.69751 20.3037 6.44536 20 6.27L13 2.27C12.696 2.09446 12.3511 2.00205 12 2.00205C11.6489 2.00205 11.304 2.09446 11 2.27L4 6.27C3.69626 6.44536 3.44398 6.69751 3.26846 7.00116C3.09294 7.30481 3.00036 7.64927 3 8V16C3.00036 16.3507 3.09294 16.6952 3.26846 16.9988C3.44398 17.3025 3.69626 17.5546 4 17.73L11 21.73C11.304 21.9055 11.6489 21.9979 12 21.9979C12.3511 21.9979 12.696 21.9055 13 21.73L20 17.73C20.3037 17.5546 20.556 17.3025 20.7315 16.9988C20.9071 16.6952 20.9996 16.3507 21 16Z"
                    stroke="#111111"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                  <path
                    d="M3.27002 6.96001L12 12.01L20.73 6.96001"
                    stroke="#111111"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                  <path
                    d="M12 22.08V12"
                    stroke="#111111"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                </svg>
                <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.43px]">
                  데이터 보관
                </p>
              </button>

              {/* 크레딧 */}
              <button
                type="button"
                onClick={() => {
                  navigate("/credit");
                  setIsMenuFabOpen(false);
                }}
                className="flex items-center gap-[15px] hover:opacity-70 transition-opacity"
              >
                <CreditCard className="w-[22px] h-[22px] text-[#111]" />
                <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.43px]">
                  크레딧
                </p>
              </button>

              {/* 프롬포트 관리 */}
              <button
                type="button"
                onClick={() => {
                  navigate("/prompts");
                  setIsMenuFabOpen(false);
                }}
                className="flex items-center gap-[15px] hover:opacity-70 transition-opacity"
              >
                <FileText className="w-[22px] h-[22px] text-[#111]" />
                <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.43px]">
                  프롬포트 관리
                </p>
              </button>

              {/* 로그아웃 */}
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate("/login");
                  setIsMenuFabOpen(false);
                }}
                className="flex items-center gap-[15px] hover:opacity-70 transition-opacity"
              >
                <LogOut className="w-[22px] h-[22px] text-[#111]" />
                <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[12px] text-[#111] leading-[1.2] tracking-[-0.43px]">
                  로그아웃
                </p>
              </button>
            </div>
          </div>
        )}

        {/* Floating Action Buttons */}
        <div className="fixed bottom-6 right-6 flex items-center gap-3 z-50">
          {/* Plus FAB (Blue) */}
          <button
            type="button"
            onClick={() => {
              setIsPlusFabOpen(!isPlusFabOpen);
              if (isMenuFabOpen) setIsMenuFabOpen(false);
            }}
            className="w-[50px] h-[50px] bg-[#0088FF] rounded-full flex items-center justify-center shadow-[0px_4px_12px_0px_rgba(0,0,0,0.25)] hover:bg-[#0077DD] transition-colors"
            aria-label={isPlusFabOpen ? "닫기" : "녹음/업로드 메뉴"}
          >
            {isPlusFabOpen ? (
              <X className="w-6 h-6 text-white" />
            ) : (
              <Plus className="w-6 h-6 text-white" />
            )}
          </button>

          {/* Menu FAB (Gray) */}
          <button
            type="button"
            onClick={() => {
              setIsMenuFabOpen(!isMenuFabOpen);
              if (isPlusFabOpen) setIsPlusFabOpen(false);
            }}
            className="w-[50px] h-[50px] bg-[#dee2e6] rounded-full flex items-center justify-center shadow-[0px_4px_12px_0px_rgba(0,0,0,0.25)] hover:bg-[#ced4da] transition-colors"
            aria-label={isMenuFabOpen ? "닫기" : "설정 메뉴"}
          >
            {isMenuFabOpen ? (
              <X className="w-6 h-6 text-white" />
            ) : (
              <Menu className="w-6 h-6 text-white" />
            )}
          </button>
        </div>
      </div>

      {/* 데이터 보관 활성화 알 모달 */}
      {showStorageAlert && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] px-4">
          <div className="bg-white rounded-[14px] w-full max-w-[270px] overflow-hidden">
            {/* 제목 */}
            <div className="px-4 pt-5 pb-2 text-center">
              <p className="font-['SF_Pro:Semibold',sans-serif] font-semibold text-[17px] text-[#111] leading-[22px]">
                데이터 보관
              </p>
            </div>

            {/* 메시지 */}
            <div className="px-4 pb-5 text-center">
              <p className="font-['SF_Pro:Regular',sans-serif] text-[13px] text-[#111] leading-[16px]">
                크레딧을 충전해주세요
              </p>
            </div>

            {/* 구분선 */}
            <div className="h-[0.5px] bg-[#c6c6c8]" />

            {/* 버튼들 */}
            <div className="flex">
              {/* 취소 버튼 */}
              <button
                type="button"
                onClick={() => setShowStorageAlert(false)}
                className="flex-1 h-[44px] font-['SF_Pro:Regular',sans-serif] text-[17px] text-[#0088FF] hover:bg-neutral-50 transition-colors border-r border-[#c6c6c8]"
              >
                취소
              </button>

              {/* 확인 버튼 */}
              <button
                type="button"
                onClick={() => {
                  setShowStorageAlert(false);
                  navigate("/credit/purchase");
                }}
                className="flex-1 h-[44px] font-['SF_Pro:Semibold',sans-serif] font-semibold text-[17px] text-[#0088FF] hover:bg-neutral-50 transition-colors"
              >
                충전하기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
