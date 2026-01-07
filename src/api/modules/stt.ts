import api from "../axiosInstance";
import { urlSettings } from "../../settings/url-settings";

/**
 * STT 변환 응답 타입 (Swagger 스키마 기준)
 * POST /api/v1/stt/sessions/{sessionId}/convert → 200 OK
 * GET /api/v1/stt/sessions/{sessionId} → 200 OK
 *
 * 실제 백엔드 응답:
 * {
 *   "body": {
 *     "text": "string",
 *     "segments": [...]
 *   },
 *   "speakers": [...],
 *   "language": "string",
 *   "duration": 0
 * }
 */
export interface STTSegment {
  id: number;
  seek: number;
  start: number;
  end: number;
  text: string;
  tokens: number[];
  temperature: number;
  avgLogprob: number;
  compressionRatio: number;
  noSpeechProb: number;
}

export interface STTSpeaker {
  speaker: string;
  start: number;
  end: number;
}

export interface STTResponse {
  body: {
    fullText: string; // 백엔드가 fullText로 보냄! (text 아님)
    segments: STTSegment[];
  };
  speakers: STTSpeaker[];
  language: string;
  duration: number;
}

/**
 * STT 변환 시작
 * POST /api/v1/stt/sessions/{sessionId}/convert
 *
 * Swagger 스펙:
 * - Parameters: sessionId (required, integer, path)
 * - Request Body: 없음
 * - Response: 200/204 - Conversion successful
 *
 * 중요 사항:
 * ✅ 필수 조건:
 *    1. 세션(sessionId)이 존재해야 함
 *    2. 세��이 현재 인증된 사용자(토큰의 user_id)의 유여야 함
 *    3. Authorization 헤더에 유효한 Bearer 토큰 필수
 *
 * ⚠️ 에러 케이스:
 *    - 401 Unauthorized: 토큰이 없거나 만료됨
 *    - 403 Forbidden: 세션이 다른 사용자 소유 (권한 없음)
 *    - 404 Not Found: 세션이 존재하지 않음
 *
 * 📝 응답:
 *    - 204 No Content: STT 변환 요청이 성공적으로 접수됨 (비동기 처리 시작)
 *    - 폴링으로 GET /stt/sessions/{sessionId}를 호출하여 변환 완료 여부 확인
 */
export const convertSTT = async (sessionId: number): Promise<STTResponse> => {
  console.log("");
  console.log("🚀 ===== STT CONVERT 요청 시작 =====");
  console.log("📌 Session ID:", sessionId);
  console.log("📌 요청 URL:", `/stt/sessions/${sessionId}/convert`);
  console.log(
    "📌 Full URL:",
    `${urlSettings.apiBaseUrl}/stt/sessions/${sessionId}/convert`
  );
  console.log(
    "📌 Authorization:",
    localStorage.getItem("accessToken")
      ? "Bearer " +
          localStorage.getItem("accessToken")?.substring(0, 20) +
          "..."
      : "NONE (토큰 없음!)"
  );
  console.log("📌 Timeout: 무제한 (1~2시간 오디오도 처리 가능)");
  console.log("🚀 POST 요청 전송 중...");

  const startTime = Date.now();

  try {
    // POST 요청 - body 없음
    // convert는 백엔드에서 응답이 매우 늦을 수 있으므로 timeout 무제한
    const response = await api.post<STTResponse>(
      `/stt/sessions/${sessionId}/convert`,
      undefined,
      {
        timeout: 0, // 무제한 - 1시간~2시간 오디오 파일도 처리 가능
      }
    );

    const elapsedTime = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log("");
    console.log(`✅ STT 변환 응답 수신 완료 (소요시간: ${elapsedTime}초)`);
    console.log("=".repeat(50));
    console.log("📥 HTTP 상태 코드:", response.status);
    console.log("📥 응답 헤더:", JSON.stringify(response.headers, null, 2));
    console.log("📥 응답 데이터 타입:", typeof response.data);
    console.log("📥 응답 데이터 내용:", JSON.stringify(response.data, null, 2));
    console.log("=".repeat(50));

    // 204 No Content인 경우 - 비동기 처리 시작
    if (response.status === 204) {
      console.log("");
      console.log("✅ 204 No Content 응답 감지");
      console.log(
        "✅ STT 변환 요청이 성공적으로 접수되었습니다 (비동기 처리 시작)"
      );
      console.log("✅ 폴링을 시작하여 변환 상태를 확인할 수 있습니다");

      return {
        body: {
          fullText: "",
          segments: [],
        },
        speakers: [],
        language: "",
        duration: 0,
      };
    }

    // 200 OK - 응답 데이터가 있는 경��
    if (response.status === 200) {
      console.log("");
      console.log("✅ 200 OK 응답 감지");
      console.log("📦 응답 데이터 파싱:");
      console.log("  - body:", response.data?.body ? "present" : "null");

      // 백엔드가 보낸 실제 응답 데이터 반환
      if (response.data) {
        console.log("✅ STT 변환 응답 데이터 반환");
        return response.data;
      }

      // 200이지만 data가 없는 경우
      console.log("⚠️ 200 OK이지만 응답 데이터가 없음");
      return {
        body: {
          fullText: "",
          segments: [],
        },
        speakers: [],
        language: "",
        duration: 0,
      };
    }

    // 그 외 성공 응답 (2xx)
    if (response.status >= 200 && response.status < 300) {
      console.log("");
      console.log(`✅ ${response.status} 응답 감지`);

      if (response.data) {
        console.log("📦 응답 데이터:", JSON.stringify(response.data, null, 2));
        return response.data;
      }

      return {
        body: {
          fullText: "",
          segments: [],
        },
        speakers: [],
        language: "",
        duration: 0,
      };
    }

    // 예상치 못한 상태 코드
    console.warn("⚠️ 예상치 못한 HTTP 상태 코드:", response.status);
    return (
      response.data || {
        body: {
          fullText: "",
          segments: [],
        },
        speakers: [],
        language: "",
        duration: 0,
      }
    );
  } catch (error: any) {
    const elapsedTime = ((Date.now() - startTime) / 1000).toFixed(2);
    const status = error?.response?.status;

    console.log("");
    console.log("❌".repeat(25));
    console.log("=== STT 변환 요청 실패 ===");
    console.log("❌".repeat(25));
    console.error("📛 sessionId:", sessionId);
    console.error("📛 소요시간:", elapsedTime, "초");
    console.error("📛 에러 타입:", error?.code || error?.name);
    console.error("📛 에러 메시지:", error?.message);
    console.error("📛 HTTP 상태:", status);
    console.error(
      "📛 응답 데이터:",
      JSON.stringify(error?.response?.data, null, 2)
    );
    console.error("📛 요청 URL:", error?.config?.url);
    console.error("📛 요청 메서드:", error?.config?.method?.toUpperCase());
    console.error(
      "📛 요청 헤더 (Authorization):",
      error?.config?.headers?.Authorization ? "Bearer ***" : "NONE"
    );
    console.log("❌".repeat(25));

    // 403/401 에러는 즉시 실패 (권한 문제)
    if (status === 403 || status === 401) {
      console.error("");
      console.error("⛔".repeat(25));
      console.error("⛔ 인증/권한 에러 - 즉시 실패 처리");
      console.error("⛔ Status:", status);
      console.error("⛔ 원인: 토큰이 만료되었거나 세션에 대한 권한이 없습니다");
      console.error(
        " sessionId:",
        sessionId,
        "가 현재 사용자 소유인지 확인 필요"
      );
      console.error("⛔".repeat(25));
    }

    throw error;
  }
};

/**
 * STT 상태 확인 및 결과 조회
 * GET /api/v1/stt/sessions/{sessionId}
 *
 * Swagger 스펙:
 * - Parameters: sessionId (required, integer, path)
 * - Response: 200 - Get session STT result
 * - 중요: STT 변환이 완료되어야 200 OK를 반환함
 * - 변환 진행 중이거나 미완료 시 404 Not Found를 반환할 수 있음 (정상 동작)
 */
export const getSTTStatus = async (sessionId: number): Promise<STTResponse> => {
  console.log("");
  console.log("🔍".repeat(30));
  console.log("🔍 STT 상태 확인 요청 시작");
  console.log("🔍".repeat(30));
  console.log("📌 sessionId:", sessionId);
  console.log("📌 API 경로:", `/stt/sessions/${sessionId}`);
  console.log(
    "📌 Full URL:",
    `${urlSettings.apiBaseUrl}/stt/sessions/${sessionId}`
  );
  console.log("📌 Base URL:", urlSettings.apiBaseUrl);
  console.log(
    "📌 Authorization:",
    localStorage.getItem("accessToken")
      ? "Bearer " +
          localStorage.getItem("accessToken")?.substring(0, 20) +
          "..."
      : "NONE"
  );

  try {
    const response = await api.get<STTResponse>(`/stt/sessions/${sessionId}`);

    console.log("");
    console.log("✅ STT 상태 응답 수신 (200 OK)");
    console.log("📥 HTTP 상태:", response.status);
    console.log("📥 body 존재:", !!response.data.body);
    console.log("📥 segments 개수:", response.data.body?.segments?.length || 0);
    console.log("📥 fullText 길이:", response.data.body?.fullText?.length || 0);
    console.log("🔍".repeat(30));

    return response.data;
  } catch (error: any) {
    const status = error?.response?.status;

    // 404 에러는 STT 변환이 아직 완료되지 않은 정상 상태
    if (status === 404) {
      console.log("");
      console.log("⏳".repeat(30));
      console.log("⏳ STT 변환 진행 중 (404 - 아직 완료되지 않음)");
      console.log("⏳".repeat(30));
      console.log("📌 sessionId:", sessionId);
      console.log(
        "📌 설명: STT 변환이 완료될 때까지 404를 반환하는 것이 정상입니다"
      );
      console.log("📌 대응: 폴링을 계속 진행하여 200 OK를 기다립니다");
      console.log("⏳".repeat(30));

      // 404는 "아직 처리 중"을 의미하므로 특별한 응답 반환
      return {
        body: {
          fullText: "",
          segments: [],
        },
        speakers: [],
        language: "",
        duration: 0,
      };
    }

    // 404 외 다른 에러는 실제 에러로 처리
    console.log("");
    console.error("❌".repeat(30));
    console.error("❌ STT 상태 확인 실패 (실제 에러)");
    console.error("❌".repeat(30));
    console.error("📛 sessionId:", sessionId);
    console.error("📛 요청 URL:", error?.config?.url);
    console.error("📛 Full URL:", error?.config?.baseURL + error?.config?.url);
    console.error("📛 HTTP 메서드:", error?.config?.method?.toUpperCase());
    console.error("📛 HTTP 상태:", status);
    console.error(
      "📛 응답 헤더:",
      JSON.stringify(error?.response?.headers, null, 2)
    );
    console.error(
      "📛 응답 데이터:",
      JSON.stringify(error?.response?.data, null, 2)
    );
    console.error("📛 에러 메시지:", error?.message);
    console.error("❌".repeat(30));
    throw error;
  }
};

/**
 * STT 결과 회 (getSTTStatus와 동일)
 */
export const getSTTResult = async (sessionId: number): Promise<STTResponse> => {
  return getSTTStatus(sessionId);
};
