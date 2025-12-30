import { UseQueryOptions, UseMutationOptions } from "@tanstack/react-query";
import axiosInstance from "../axiosInstance";

export interface TranscriptSegment {
  id: string;
  speaker: string;
  text: string;
  timestamp: string;
}

export interface Schedule {
  id: string;
  title: string;
  date: string;
  assignee: string;
}

export interface ExtractedSchedule {
  title: string;
  date: string; // YYYY-MM-DD 형식
  time?: string; // HH:MM 형식 (선택적)
  description?: string;
}

export interface Meeting {
  id: string;
  title: string;
  date: string;
  duration: number;
  status: "ongoing" | "completed" | "cancelled";
  participants: string[];
  agenda?: string;
  transcript: TranscriptSegment[];
  summary?: string;
  schedules?: Schedule[];
  extractedSchedules?: ExtractedSchedule[]; // AI가 추출한 일정들
  templateData?: {
    templateName: string;
    agenda?: string;
    department: string;
    authorEmail: string;
    participants?: string[];
    additionalEmail: string;
    logoPosition: string; // 하위 호환성을 위해 유지
    logoPositions?: string[]; // ⭐ 이 줄 추가 - 다중 로고 위치
    logoPreview?: string;
    includeItems: {
      author: boolean;
      participants: boolean;
      title: boolean;
      summary: boolean;
      fullContent: boolean;
      schedule: boolean;
      meetingDate: boolean;
    };
    sections?: string[];
  };
}

const meetings = {
  /**
   * 회의 목록 조회
   */
  getMeetings: (): UseQueryOptions<Meeting[], Error, Meeting[], string[]> => ({
    queryKey: ["meetings"],
    queryFn: async () => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // const { data } = await axiosInstance.get<Meeting[]>('/meetings');
      // return data;

      // Mock 데이터 (개발용)
      await new Promise((resolve) => setTimeout(resolve, 500));

      // localStorage에서 먼저 읽기
      try {
        const existingMeetings = JSON.parse(
          localStorage.getItem("meetings") || "[]"
        );
        if (existingMeetings.length > 0) {
          return existingMeetings;
        }
      } catch (error) {
        console.error("Failed to load meetings from localStorage:", error);
      }

      // localStorage에 없으면 기본 mock 데이터 반환
      return [
        {
          id: "1",
          title: "2024년 1분기 전략 회의",
          date: "2024-03-15T14:00:00",
          duration: 3600,
          status: "completed",
          participants: ["홍길동", "김철수", "이영희"],
          transcript: [
            {
              id: "1",
              speaker: "홍길동",
              text: "안녕하세요, 회의를 시작하겠습니다.",
              timestamp: "00:00:00",
            },
          ],
          summary: "2024년 1분기 목표 달성을 위한 전략 수립",
        },
        {
          id: "2",
          title: "프로젝트 킥오프 미팅",
          date: "2024-03-10T10:00:00",
          duration: 1800,
          status: "completed",
          participants: ["홍길동", "박민수"],
          transcript: [],
          summary: "신규 프로젝트 착수 및 역할 분담",
        },
      ];
    },
    staleTime: 1 * 60 * 1000, // 1분
  }),

  /**
   * 단일 회의 조회
   */
  getMeeting: (
    id: string
  ): UseQueryOptions<Meeting, Error, Meeting, string[]> => ({
    queryKey: ["meeting", id],
    queryFn: async () => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // const { data } = await axiosInstance.get<Meeting>(`/meetings/${id}`);
      // return data;

      // Mock 데이터 (개발용)
      await new Promise((resolve) => setTimeout(resolve, 500));

      // localStorage에서 먼저 찾기
      try {
        const existingMeetings = JSON.parse(
          localStorage.getItem("meetings") || "[]"
        );
        const meeting = existingMeetings.find((m: Meeting) => m.id === id);
        if (meeting) {
          return meeting;
        }
      } catch (error) {
        console.error("Failed to load meeting from localStorage:", error);
      }

      // localStorage에 없으면 기본 mock 데이터 반환
      return {
        id: id,
        title: "2024년 1분기 전략 회��",
        date: "2024-03-15T14:00:00",
        duration: 3600,
        status: "completed",
        participants: ["홍길동", "김철수", "이영희"],
        transcript: [
          {
            id: "1",
            speaker: "",
            text: "안녕하세요, 회의를 시작하겠습니다.",
            timestamp: "00:00:00",
          },
          {
            id: "2",
            speaker: "김철수",
            text: "네, 준비되었습니다.",
            timestamp: "00:00:05",
          },
        ],
        summary:
          "2024년 1분기 목표 달성을 위한 전략 수립\n\n주요 논의사항:\n1. 매출 목표 설정\n2. 마케팅 전략\n3. 인력 충원 계획",
        schedules: [
          {
            id: "1",
            title: "1분기 실적 검토",
            date: "2024-04-01",
            assignee: "홍길동",
          },
        ],
      };
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5분
  }),

  /**
   * 회의 시작
   */
  startMeeting: (): UseMutationOptions<Meeting, Error, string, unknown> => ({
    mutationFn: async (title) => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // const { data } = await axiosInstance.post<Meeting>('/meetings', { title });
      // return data;

      // Mock 데이터 (개발용)
      await new Promise((resolve) => setTimeout(resolve, 300));
      return {
        id: Date.now().toString(),
        title: title,
        date: new Date().toISOString(),
        duration: 0,
        status: "ongoing",
        participants: [],
        transcript: [],
      };
    },
  }),

  /**
   * 회의 종료
   */
  stopMeeting: (): UseMutationOptions<void, Error, string, unknown> => ({
    mutationFn: async (meetingId) => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // await axiosInstance.patch(`/meetings/${meetingId}/stop`);

      // Mock 데이터 (개발용)
      await new Promise((resolve) => setTimeout(resolve, 300));
    },
  }),

  /**
   * 트랜스크립트 추가
   */
  addTranscript: (): UseMutationOptions<
    void,
    Error,
    { meetingId: string; segment: TranscriptSegment },
    unknown
  > => ({
    mutationFn: async ({ meetingId, segment }) => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // await axiosInstance.post(`/meetings/${meetingId}/transcript`, segment);

      // Mock 데이터 (개발용)
      await new Promise((resolve) => setTimeout(resolve, 100));
    },
  }),

  /**
   * 회의 요약 생성
   */
  generateSummary: (): UseMutationOptions<string, Error, string, unknown> => ({
    mutationFn: async (meetingId) => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // const { data } = await axiosInstance.post<{ summary: string }>(`/meetings/${meetingId}/summary`);
      // return data.summary;

      // Mock 데이터 (개발용)
      await new Promise((resolve) => setTimeout(resolve, 2000));
      return "회의 요약 내용이 여기에 표시됩니다.";
    },
  }),

  /**
   * 회의 삭제
   */
  deleteMeeting: (): UseMutationOptions<void, Error, string, unknown> => ({
    mutationFn: async (meetingId) => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // await axiosInstance.delete(`/meetings/${meetingId}`);

      // Mock 데이터 (개발용) - localStorage에서 실제 삭제
      await new Promise((resolve) => setTimeout(resolve, 300));

      try {
        const existingMeetings = JSON.parse(
          localStorage.getItem("meetings") || "[]"
        );
        const updatedMeetings = existingMeetings.filter(
          (meeting: Meeting) => meeting.id !== meetingId
        );
        localStorage.setItem("meetings", JSON.stringify(updatedMeetings));
      } catch (error) {
        console.error("Failed to delete meeting from localStorage:", error);
        throw error;
      }
    },
  }),

  /**
   * 회의록 생성
   */
  createMeeting: (): UseMutationOptions<
    Meeting,
    Error,
    {
      title: string;
      agenda?: string;
      participants: string[];
      summary?: string;
      transcript?: TranscriptSegment[];
      templateData?: Meeting["templateData"];
    },
    unknown
  > => ({
    mutationFn: async (meetingData) => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // const { data } = await axiosInstance.post<Meeting>('/meetings', meetingData);
      // return data;

      // Mock 데이터 (개발용)
      await new Promise((resolve) => setTimeout(resolve, 500));
      const newMeeting: Meeting = {
        id: Date.now().toString(),
        title: meetingData.title,
        agenda: meetingData.agenda,
        date: new Date().toISOString(),
        duration: 3600,
        status: "completed",
        participants: meetingData.participants,
        transcript: meetingData.transcript || [
          {
            id: "1",
            speaker: "참가자 1",
            text: "네 준비되었습니다.",
            timestamp: "00:00:10",
          },
          {
            id: "2",
            speaker: "참가자 2",
            text: "먼저 프로젝트 진행상황에 대해 논의하겠습니다. 현재 개발 진행률은 어떻게 되나요?",
            timestamp: "00:00:15",
          },
          {
            id: "3",
            speaker: "참가자 3",
            text: "현재 70% 정도 완료되었습니다. 다음 주 월요일까지 베타 버전을 완성할 예정입니다.",
            timestamp: "00:00:25",
          },
          {
            id: "4",
            speaker: "참가자 1",
            text: "좋습니다. 그럼 다음 주 회의��� 오후 2시에 베타 테스트 회의를 진행하도록 하겠습니다.",
            timestamp: "00:00:35",
          },
          {
            id: "5",
            speaker: "참가자 3",
            text: "UI 디자인도 이번 주 금요일까지 완료 예정입니다.",
            timestamp: "00:00:45",
          },
          {
            id: "6",
            speaker: "참가자 2",
            text: "감사합니다. 모두 수고하셨습니다.",
            timestamp: "00:00:55",
          },
        ],
        summary: meetingData.summary,
        schedules: [
          {
            id: "1",
            title: "베타 버전 완성",
            date: "2025-12-15",
            assignee: "개발팀",
          },
          {
            id: "2",
            title: "베타 테스트 회의",
            date: "2025-12-16 14:00",
            assignee: "전체",
          },
          {
            id: "3",
            title: "UI디자인 완료",
            date: "2025-12-12",
            assignee: "디자인팀",
          },
        ],
        templateData: meetingData.templateData,
      };

      // localStorage에 저장
      try {
        const existingMeetings = JSON.parse(
          localStorage.getItem("meetings") || "[]"
        );
        localStorage.setItem(
          "meetings",
          JSON.stringify([newMeeting, ...existingMeetings])
        );
      } catch (error) {
        console.error("Failed to save meeting to localStorage:", error);
      }

      return newMeeting;
    },
  }),

  /**
   * AI를 사용한 회의록 자동 생성
   */
  generateMeetingWithAI: (): UseMutationOptions<
    Meeting,
    Error,
    {
      transcript: Array<{ speaker: string; text: string; time: string }>;
      template: {
        id: string;
        name: string;
        description: string;
        department: string;
        sections: string[];
        logoUrl?: string;
        logoPosition?: string;
        logoPositions?: string[]; // ⭐ 이 줄 추가
        authorEmail?: string;
      };
    },
    unknown
  > => ({
    mutationFn: async ({ transcript, template }) => {
      // Mock: AI 처리 시뮬레이션 (2-3초 소요)
      await new Promise((resolve) => setTimeout(resolve, 2500));

      // 실제 API 연동 시 사용할 코드:
      // const { data } = await axiosInstance.post<Meeting>('/meetings/generate-ai', {
      //   transcript,
      //   templateId: template.id,
      //   templateSections: template.sections,
      // });
      // return data;

      // Mock: 트랜스크립트를 기반으로 회의록 생성
      const participants = [...new Set(transcript.map((t) => t.speaker))];

      // AI가 트랜스크립트를 분석하여 제목 생성
      const analyzeTitle = (): string => {
        const fullText = transcript.map((t) => t.text).join(" ");

        // 키워드 분석
        const keywords = [
          { word: "프로젝트", title: "프로젝트 진행상황 논의" },
          { word: "개발", title: "개발 현황 공유 회의" },
          { word: "베타", title: "베타 테스트 준비 회의" },
          { word: "디자인", title: "UI/UX 디자인 리뷰" },
          { word: "전략", title: "전략 수립 회의" },
          { word: "분기", title: "분기 실적 검토 회의" },
          { word: "마케팅", title: "마케팅 전략 회의" },
          { word: "런칭", title: "제품 런칭 준비 회의" },
          { word: "검토", title: "프로젝트 검토 회의" },
        ];

        for (const { word, title } of keywords) {
          if (fullText.includes(word)) {
            return title;
          }
        }

        return template.name || "회의록";
      };

      // AI가 트랜스크립트를 분석하여 회의 개요 생성
      const analyzeAgenda = (): string => {
        const fullText = transcript.map((t) => t.text).join(" ");

        if (fullText.includes("프로젝트") && fullText.includes("진행")) {
          return `본 회의는 현재 진행 중인 프로젝트의 전반적인 현황을 공유하고, 향후 일정 및 주요 과제에 대해 논하기 위해 ${participants.join(", ")} 님이 참석하였습니다. 개발 진행률, 일정 관리, 디자인 현황 등 프로젝트 전반에 걸친 주요 사항들을 점검하였습니다.`;
        }

        if (fullText.includes("베타") || fullText.includes("테스트")) {
          return `베타 버전 출시를 앞두고 현재 개발 진행상황을 점검하고, 테스트 일정 및 준비사항을 논의하기 위한 회의입니다. ${participants.join(", ")} 님이 참석하여 각 파트별 진행상황을 공유하였습니다.`;
        }

        return `${participants.join(", ")} 님이 참석하여 주요 안건에 대해 논의하고 향후 진행 방향을 수립하였습니다. 회의를 통해 현황을 점검하고 필요한 의사결정을 진행하였습니다.`;
      };

      // AI가 트랜스크립트를 분석하여 결정 사항 생성
      const analyzeSummary = (): string => {
        const fullText = transcript.map((t) => t.text).join(" ");
        const decisions: string[] = [];

        // 진행률 관련
        if (fullText.includes("70%") || fullText.includes("진행")) {
          decisions.push(
            "• 현재 프로젝트 개발 진행률은 약 70%로 확인되었으며, 일정대로 진행 중입니다."
          );
        }

        // 베타 버전 관련
        if (fullText.includes("베타") && fullText.includes("완성")) {
          decisions.push(
            "• 베타 버전은 다음 주 월요일까지 완성하기로 결정하였습니다."
          );
        }

        // 테스트 관련
        if (fullText.includes("테스트") && fullText.includes("회의")) {
          decisions.push(
            "• 베타 테스트 회의는 다음 주 화요일 오후 2시에 진행하기로 확정하였습니다."
          );
        }

        // 디자인 관련
        if (fullText.includes("디자인") && fullText.includes("완료")) {
          decisions.push(
            "• UI 디자인 작업은 이번 주 금요일까지 완료 예정이며, 디자인팀에서 최종 검토를 진합니다."
          );
        }

        if (decisions.length === 0) {
          return `본 회의에서는 ${participants.join(", ")} ���이 참석하여 주요 안건에 대해 논의하였습니다. 현재 진행 상황을 점검하고, 향후 일정 및 과제에 대한 의사결정을 완료하였습니다.`;
        }

        return decisions.join("\n");
      };

      // AI가 트랜스크립트를 분석하여 향후 일정 생성
      const analyzeSchedules = (): Schedule[] => {
        const fullText = transcript.map((t) => t.text).join(" ");
        const schedules: Schedule[] = [];
        let idCounter = 1;

        // 베타 버전 완성 일정
        if (
          fullText.includes("베타") &&
          (fullText.includes("월요일") || fullText.includes("완성"))
        ) {
          const nextMonday = new Date();
          nextMonday.setDate(
            nextMonday.getDate() + ((1 + 7 - nextMonday.getDay()) % 7 || 7)
          );
          schedules.push({
            id: (idCounter++).toString(),
            title: "베타 버전 완성",
            date: nextMonday.toISOString().split("T")[0],
            assignee: "개발팀",
          });
        }

        // 베타 테스트 회의
        if (fullText.includes("테스트") && fullText.includes("회의")) {
          const nextTuesday = new Date();
          nextTuesday.setDate(
            nextTuesday.getDate() + ((2 + 7 - nextTuesday.getDay()) % 7 || 7)
          );
          schedules.push({
            id: (idCounter++).toString(),
            title: "베타 테��트 회의",
            date: `${nextTuesday.toISOString().split("T")[0]} 14:00`,
            assignee: "전체",
          });
        }

        // UI 디자인 완료
        if (fullText.includes("디자인") && fullText.includes("금요일")) {
          const nextFriday = new Date();
          nextFriday.setDate(
            nextFriday.getDate() + ((5 + 7 - nextFriday.getDay()) % 7 || 7)
          );
          schedules.push({
            id: (idCounter++).toString(),
            title: "UI 디자인 완료",
            date: nextFriday.toISOString().split("T")[0],
            assignee: "디자인팀",
          });
        }

        // 기본 일정이 없으면 다음 회의 일정 추가
        if (schedules.length === 0) {
          schedules.push({
            id: "1",
            title: "다음 회의 일정",
            date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
              .toISOString()
              .split("T")[0],
            assignee: "전체",
          });
        }

        return schedules;
      };

      // AI가 캘린더에 자동 등록할 일정 추출
      const analyzeExtractedSchedules = (): ExtractedSchedule[] => {
        const fullText = transcript.map((t) => t.text).join(" ");
        const schedules: ExtractedSchedule[] = [];

        // 오늘 날짜 기준
        const today = new Date();
        const currentYear = today.getFullYear();
        const currentMonth = today.getMonth() + 1;

        // 날짜 패턴 감지 함수들
        const getNextDayOfWeek = (dayOfWeek: number): Date => {
          const result = new Date();
          result.setDate(
            result.getDate() + ((dayOfWeek + 7 - result.getDay()) % 7 || 7)
          );
          return result;
        };

        const parseKoreanDate = (month: number, day: number): Date => {
          const result = new Date(currentYear, month - 1, day);
          // 날짜가 과거라면 내년으로 설정
          if (result < today) {
            result.setFullYear(currentYear + 1);
          }
          return result;
        };

        // 패턴 1: "X월 Y일까지 Z" (예: "12월 30일까지 보고서 제출")
        const monthDayPattern =
          /(\d{1,2})월\s*(\d{1,2})일(?:까지)?\s*([가-힣\s]+(?:제출|완료|준비|회의|미팅|발표|검토|승인))/g;
        let match;
        while ((match = monthDayPattern.exec(fullText)) !== null) {
          const month = parseInt(match[1]);
          const day = parseInt(match[2]);
          const title = match[3].trim();

          if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
            const date = parseKoreanDate(month, day);
            schedules.push({
              title: title,
              date: date.toISOString().split("T")[0],
              description: `회의에서 결정된 일정: ${title}`,
            });
          }
        }

        // 패턴 2: "다음 주 X요일" (예: "다음 주 월요일 베타 버전 완성")
        const dayOfWeekMap: Record<string, number> = {
          월요일: 1,
          화요일: 2,
          수요일: 3,
          목요일: 4,
          금요일: 5,
          토요일: 6,
          일요일: 0,
        };

        for (const [dayName, dayNum] of Object.entries(dayOfWeekMap)) {
          const pattern = new RegExp(
            `다음\\s*주\\s*${dayName}[^가-힣]*([가-힣\\s]+(?:완성|회의|미팅|제출|발표|검토|승인|준비))`,
            "g"
          );
          while ((match = pattern.exec(fullText)) !== null) {
            const title = match[1].trim();
            const date = getNextDayOfWeek(dayNum);

            schedules.push({
              title: title,
              date: date.toISOString().split("T")[0],
              description: `회의에서 결정된 일정: ${title}`,
            });
          }
        }

        // 패턴 3: "이번 주 X요일" (예: "이번 주 금요일까지 UI 디자인 완료")
        for (const [dayName, dayNum] of Object.entries(dayOfWeekMap)) {
          const pattern = new RegExp(
            `이번\\s*주\\s*${dayName}[^가-힣]*([가-힣\\s]+(?:완성|완료|제출|발표|검토|승인|준비))`,
            "g"
          );
          while ((match = pattern.exec(fullText)) !== null) {
            const title = match[1].trim();
            const targetDate = new Date();
            const currentDay = targetDate.getDay();
            const daysUntilTarget = (dayNum - currentDay + 7) % 7;
            targetDate.setDate(targetDate.getDate() + daysUntilTarget);

            schedules.push({
              title: title,
              date: targetDate.toISOString().split("T")[0],
              description: `회의에서 결정된 일정: ${title}`,
            });
          }
        }

        // 패턴 4: "오후 X시" 또는 "오전 X시" 시간 정보 추출
        const timePattern = /(오전|오후)\s*(\d{1,2})\s*시/g;
        for (let i = 0; i < schedules.length; i++) {
          const schedule = schedules[i];
          const scheduleContext = fullText.substring(
            Math.max(0, fullText.indexOf(schedule.title) - 50),
            Math.min(
              fullText.length,
              fullText.indexOf(schedule.title) + schedule.title.length + 50
            )
          );

          const timeMatch = timePattern.exec(scheduleContext);
          if (timeMatch) {
            const period = timeMatch[1];
            let hour = parseInt(timeMatch[2]);

            if (period === "오후" && hour !== 12) {
              hour += 12;
            } else if (period === "오전" && hour === 12) {
              hour = 0;
            }

            schedules[i].time = `${String(hour).padStart(2, "0")}:00`;
          }
        }

        // 중복 제거 (같은 날짜, 같은 제목)
        const uniqueSchedules = schedules.filter(
          (schedule, index, self) =>
            index ===
            self.findIndex(
              (s) => s.date === schedule.date && s.title === schedule.title
            )
        );

        return uniqueSchedules;
      };

      // AI가 생성한 것처럼 보이는 회의록 데이터
      const aiGeneratedMeeting: Meeting = {
        id: Date.now().toString(),
        title: analyzeTitle(),
        date: new Date().toISOString(),
        duration:
          transcript.length > 0
            ? parseInt(transcript[transcript.length - 1].time.split(":")[1]) *
              60
            : 0,
        status: "completed",
        participants: participants,
        agenda: analyzeAgenda(),
        transcript: transcript.map((item, index) => ({
          id: (index + 1).toString(),
          speaker: item.speaker,
          text: item.text,
          timestamp: item.time,
        })),
        summary: analyzeSummary(),
        schedules: analyzeSchedules(),
        extractedSchedules: analyzeExtractedSchedules(),
        templateData: {
          templateName: template.name,
          department: template.department,
          authorEmail: template.authorEmail || "",
          additionalEmail: "",
          logoPosition:
            template.logoPositions?.[0] || template.logoPosition || "상단 좌", // ⭐ 수정
          logoPositions:
            template.logoPositions ||
            (template.logoPosition ? [template.logoPosition] : undefined), // ⭐ 추가
          logoPreview: template.logoUrl,
          includeItems: {
            author: true,
            participants: template.sections.includes("참석자"),
            title: true,
            summary: true,
            fullContent: true,
            schedule:
              template.sections.includes("향후 일정") ||
              template.sections.includes("일정"),
            meetingDate: true,
          },
          sections: template.sections,
        },
      };

      // localStorage에 저장
      try {
        const existingMeetings = JSON.parse(
          localStorage.getItem("meetings") || "[]"
        );
        localStorage.setItem(
          "meetings",
          JSON.stringify([aiGeneratedMeeting, ...existingMeetings])
        );
      } catch (error) {
        console.error(
          "Failed to save AI-generated meeting to localStorage:",
          error
        );
      }

      return aiGeneratedMeeting;
    },
  }),
};

export default meetings;
