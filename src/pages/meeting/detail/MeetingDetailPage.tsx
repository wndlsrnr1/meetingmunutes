import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getMinutesDetail } from "../../../api/modules/minutes";
import svgPaths from "../../../imports/svg-uubzi7dm85";
import MeetingDocument from "../../../components/MeetingDocument";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  HeadingLevel,
} from "docx";
import { saveAs } from "file-saver";
import { useRef, useState } from "react";
import { getFullImageUrl } from "../../../utils/imageUrl";
import { ZoomIn, ZoomOut, FileDown } from "lucide-react";

export default function MeetingDetailPage() {
  const navigate = useNavigate();
  const { meetingId } = useParams<{ meetingId: string }>();
  const documentRef = useRef<HTMLDivElement>(null);
  const [zoomLevel, setZoomLevel] = useState(1);

  // 회의록 상세 조회
  const { data: minutesResponse, isLoading } = useQuery({
    queryKey: ["minutes", meetingId],
    queryFn: () => getMinutesDetail(Number(meetingId)),
    enabled: !!meetingId,
  });

  // API 응답에서 body 추출
  const minutesData = minutesResponse?.body;

  // Minutes 데이터를 Meeting 형식으로 변환
  const meeting = minutesData
    ? {
        id: String(minutesData.id),
        title: minutesData.title,
        date: minutesData.meetingAt,
        duration: 0,
        status: "completed" as const,
        participants: minutesData.participants || [],
        agenda: minutesData.meetingOverview || "",
        transcript: [], // fullContent를 transcript로 파싱 (아래에서 처리)
        summary: minutesData.summary || "",
        schedules:
          minutesData.schedules?.map((s) => ({
            id: String(s.id),
            title: s.name,
            date: s.dueAt,
            assignee: s.assignee,
          })) || [],
        templateData: {
          templateName: minutesData.templateName || "기본 템플릿",
          agenda: minutesData.meetingOverview || "",
          department: minutesData.departmentName || "",
          authorEmail: minutesData.author || "",
          participants: minutesData.participants || [],
          additionalEmail: "",
          logoPosition: minutesData.logPosition || "TOP_LEFT",
          logoPositions: [minutesData.logPosition || "TOP_LEFT"],
          logoPreview: minutesData.logoFileUrl || "",
          includeItems: {
            author: true,
            participants: true,
            title: true,
            summary: true,
            fullContent: true,
            schedule: true,
            meetingDate: true,
          },
          sections: [],
        },
      }
    : null;

  const handleBack = () => {
    navigate("/dashboard");
  };

  const getKoreanDateString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const handleDownload = async () => {
    if (!meeting) return;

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

      // 로고 URL 변환 (백엔드 도메인 추가)
      const logoUrl = getFullImageUrl(template?.logoPreview);

      console.log("📸 PDF 생성 (상세) - 로고 정:", {
        hasTemplate: !!template,
        logoPreview: template?.logoPreview,
        logoUrl,
        logoPosition: template?.logoPosition,
      });

      tempContainer.innerHTML = `
        <div style="background: white; position: relative; width: 100%; padding: 30px 20px; font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif;" data-name="A4 - 1">
          ${
            template?.logoPreview
              ? `
            <div style="position: absolute; width: 60px; height: 40px; z-index: 10; ${getLogoPositionStyle()}">
              <img src="${logoUrl}" alt="Company Logo" style="width: 100%; height: 100%; object-fit: contain;" crossorigin="anonymous" />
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
                ${meeting.summary || "AI로 요약된 내용이 작성될 예정���니다."}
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
                          const speakerMatch = segment.speaker.match(/(\\d+)/);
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

      // 이미지 크 계산 (픽셀 -> mm)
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

  const handleDownloadWord = async () => {
    if (!meeting) return;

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

      // 로고 URL 변환 (백엔드 도메인 추가)
      const logoUrl = getFullImageUrl(template?.logoPreview);

      console.log("📸 PDF 생성 (상세) - 로고 정보:", {
        hasTemplate: !!template,
        logoPreview: template?.logoPreview,
        logoUrl,
        logoPosition: template?.logoPosition,
      });

      tempContainer.innerHTML = `
        <div style="background: white; position: relative; width: 100%; padding: 30px 20px; font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, sans-serif;" data-name="A4 - 1">
          ${
            template?.logoPreview
              ? `
            <div style="position: absolute; width: 60px; height: 40px; z-index: 10; ${getLogoPositionStyle()}">
              <img src="${logoUrl}" alt="Company Logo" style="width: 100%; height: 100%; object-fit: contain;" crossorigin="anonymous" />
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
                          const speakerMatch = segment.speaker.match(/(\\d+)/);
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

      // 이미지 크 계산 (픽셀 -> mm)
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f1f3f5] w-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0088FF]"></div>
      </div>
    );
  }

  if (!meeting) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#f1f3f5] w-full">
        <p className="font-['SF_Pro:Semibold',sans-serif] text-[16px] text-[#111] mb-4">
          회의를 찾을 수 없습다.
        </p>
        <button
          type="button"
          onClick={handleBack}
          className="bg-[#0088FF] rounded-[20px] px-6 py-3 hover:bg-[#0077DD] transition-colors"
        >
          <p className="font-['SF_Pro:Medium',sans-serif] font-medium text-[14px] text-white leading-[1.2]">
            돌아가기
          </p>
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#f1f3f5] min-h-screen w-full relative overflow-x-hidden">
      <div className="bg-[#f1f3f5] w-full mx-auto relative min-h-screen">
        {/* Header - Toolbar */}
        <div className="absolute content-stretch flex gap-[16px] h-[48px] items-start left-0 pb-[10px] pt-0 px-[16px] top-[62px] w-full z-20 max-w-[1200px] mx-auto right-0">
          {/* Back Button */}
          <div className="content-stretch flex gap-[10px] items-center relative shrink-0">
            <div className="bg-white content-stretch flex gap-[12px] h-[44px] items-center justify-center min-w-[44px] mix-blend-multiply px-[2px] py-0 relative rounded-[296px] shrink-0">
              <button
                type="button"
                onClick={handleBack}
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

          {/* Download Button */}
          <div className="absolute right-4 top-[10px]">
            <button
              type="button"
              onClick={handleDownload}
              className="bg-white content-stretch flex gap-[12px] h-[44px] items-center justify-center min-w-[44px] mix-blend-multiply px-[12px] py-0 relative rounded-[296px] shrink-0"
              aria-label="다운로드"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 22 22">
                <path
                  d="M19.25 13.75V17.4167C19.25 17.8587 19.0744 18.2826 18.7618 18.5952C18.4492 18.9078 18.0253 19.0833 17.5833 19.0833H4.41667C3.97464 19.0833 3.55072 18.9078 3.23816 18.5952C2.92559 18.2826 2.75 17.8587 2.75 17.4167V13.75"
                  stroke="#0088FF"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
                <path
                  d="M6.41667 9.16667L11 13.75L15.5833 9.16667"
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
          </div>
        </div>

        {/* Preview Content - A4 사이즈로 중앙 정렬 */}
        <div className="pt-[120px] px-4 pb-8 flex justify-center">
          <div
            className="bg-white shadow-xl overflow-hidden"
            style={{
              width: "210mm",
              maxWidth: "100%",
              borderRadius: "2px",
            }}
          >
            <div
              ref={documentRef}
              className="w-full overflow-auto"
              style={{
                maxHeight: "calc(100vh - 200px)",
                transform: `scale(${zoomLevel})`,
                transformOrigin: "top center",
              }}
            >
              <MeetingDocument meeting={meeting} />
            </div>
          </div>
        </div>

        {/* Zoom Controls */}
        <div className="flex justify-center items-center gap-4 pb-8">
          <button
            type="button"
            onClick={() => setZoomLevel((prev) => Math.max(prev - 0.1, 0.5))}
            disabled={zoomLevel <= 0.5}
            className="flex items-center justify-center w-12 h-12 bg-white text-[#0088FF] rounded-full shadow-md hover:bg-[#f1f3f5] transition-colors disabled:bg-[#e9ecef] disabled:text-[#adb5bd] disabled:cursor-not-allowed"
            aria-label="축소"
          >
            <ZoomOut className="w-5 h-5" />
          </button>

          <div className="bg-white rounded-full px-4 py-2 shadow-sm">
            <span className="font-['SF_Pro:Medium',sans-serif] text-[14px] text-[#111]">
              {Math.round(zoomLevel * 100)}%
            </span>
          </div>

          <button
            type="button"
            onClick={() => setZoomLevel((prev) => Math.min(prev + 0.1, 2))}
            disabled={zoomLevel >= 2}
            className="flex items-center justify-center w-12 h-12 bg-white text-[#0088FF] rounded-full shadow-md hover:bg-[#f1f3f5] transition-colors disabled:bg-[#e9ecef] disabled:text-[#adb5bd] disabled:cursor-not-allowed"
            aria-label="확대"
          >
            <ZoomIn className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
