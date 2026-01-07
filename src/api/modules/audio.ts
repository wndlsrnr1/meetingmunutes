import api from "../axiosInstance";

// 오디오 파일 업로드 응답 타입 (실제 백엔드 응답 기준)
export interface AudioUploadResponse {
  errorCode: string | null;
  errorMessage: string | null;
  body: {
    session: {
      id: number;
      companyId: number;
      createdById: number;
      departmentId: number | null;
      status: string;
      createdAt: string;
      updatedAt: string;
    };
    file: {
      id: number;
      filePath: string;
      sizeBytes: number;
      extension: string;
      durationSec: number | null;
      status: string;
      createdAt: string;
      updatedAt: string;
    };
  };
}

/**
 * 오디오 파일 업로드
 * POST /api/v1/sessions/audio/upload
 *
 * Swagger 스펙:
 * - Parameters: sessionId (optional, integer, formData)
 * - Request Body: multipart/form-data
 *   - audio: file (required)
 *
 * Response:
 * - 200: Upload successful
 */
export const uploadAudioFile = async (
  file: File,
  sessionId?: number
): Promise<AudioUploadResponse> => {
  const formData = new FormData();
  formData.append("audio", file);

  // sessionId가 있으면 추가 (optional parameter)
  if (sessionId !== undefined) {
    formData.append("sessionId", sessionId.toString());
  }

  console.log("");
  console.log("=".repeat(60));
  console.log("=== 오디오 파일 업로드 요청 시작 ===");
  console.log("=".repeat(60));
  console.log("📁 파일명:", file.name);
  console.log("📁 파일 크기:", (file.size / 1024 / 1024).toFixed(2), "MB");
  console.log("📁 파일 타입:", file.type);
  console.log("📁 sessionId:", sessionId || "(신규 세션)");
  console.log(
    "📁 API 전체 경로:",
    `${api.defaults.baseURL}/sessions/audio/upload`
  );
  console.log("📁 FormData 항목:");
  for (const [key, value] of formData.entries()) {
    if (value instanceof File) {
      console.log(`  - ${key}: File(${value.name}, ${value.size} bytes)`);
    } else {
      console.log(`  - ${key}: ${value}`);
    }
  }

  try {
    console.log("");
    console.log("🚀 POST 요청 전송 중...");

    const response = await api.post<AudioUploadResponse>(
      "/sessions/audio/upload",
      formData
      // FormData일 때는 Content-Type을 자동으로 설정 (axiosInstance에서 처리)
    );

    console.log("");
    console.log("✅".repeat(30));
    console.log("=== 오디오 파일 업로드 성공 ===");
    console.log("✅".repeat(30));
    console.log("📥 HTTP 상태:", response.status);
    console.log("📥 응답 헤더:", JSON.stringify(response.headers, null, 2));
    console.log("📥 응답 데이터 타입:", typeof response.data);
    console.log("📥 응답 데이터 전체:", JSON.stringify(response.data, null, 2));
    console.log("");
    console.log("📦 파싱된 데이터:");
    console.log("  - errorCode:", response.data?.errorCode);
    console.log("  - errorMessage:", response.data?.errorMessage);
    console.log("  - body 존재:", !!response.data?.body);
    console.log("  - session.id:", response.data?.body?.session?.id);
    console.log(
      "  - session.companyId:",
      response.data?.body?.session?.companyId
    );
    console.log(
      "  - session.createdById:",
      response.data?.body?.session?.createdById
    );
    console.log(
      "  - session.departmentId:",
      response.data?.body?.session?.departmentId
    );
    console.log("  - session.status:", response.data?.body?.session?.status);
    console.log(
      "  - session.createdAt:",
      response.data?.body?.session?.createdAt
    );
    console.log(
      "  - session.updatedAt:",
      response.data?.body?.session?.updatedAt
    );
    console.log("  - file.id:", response.data?.body?.file?.id);
    console.log("  - file.filePath:", response.data?.body?.file?.filePath);
    console.log("  - file.sizeBytes:", response.data?.body?.file?.sizeBytes);
    console.log("  - file.extension:", response.data?.body?.file?.extension);
    console.log(
      "  - file.durationSec:",
      response.data?.body?.file?.durationSec
    );
    console.log("  - file.status:", response.data?.body?.file?.status);
    console.log("  - file.createdAt:", response.data?.body?.file?.createdAt);
    console.log("  - file.updatedAt:", response.data?.body?.file?.updatedAt);
    console.log("=".repeat(60));

    // 응답 데이터 검증
    if (!response.data) {
      throw new Error("응답 데이터가 없습니다.");
    }

    if (!response.data.body) {
      console.error("⚠️ 경고: response.data.body가 null입니다!");
      throw new Error("업로드 응답에 body가 없습니다.");
    }

    if (!response.data.body.session.id) {
      console.error("⚠️ 경고: session.id가 없습니다!");
      throw new Error("업로드 응답에 session.id가 없습니다.");
    }

    return response.data;
  } catch (error: any) {
    console.log("");
    console.error("❌".repeat(30));
    console.error("=== 오디오 파일 업로드 실패 ===");
    console.error("❌".repeat(30));
    console.error("📛 파일명:", file.name);
    console.error("📛 파일 크기:", file.size);
    console.error("📛 sessionId:", sessionId);
    console.error("📛 에러 객체:", error);
    console.error("📛 에러 메시지:", error?.message);
    console.error("📛 에러 코드:", error?.code);
    console.error("📛 HTTP 상태:", error?.response?.status);
    console.error("📛 응답 헤더:", error?.response?.headers);
    console.error(
      "📛 응답 데이터:",
      JSON.stringify(error?.response?.data, null, 2)
    );
    console.error("📛 요청 URL:", error?.config?.url);
    console.error("📛 요청 메서드:", error?.config?.method);
    console.error(
      "📛 요청 헤더:",
      JSON.stringify(error?.config?.headers, null, 2)
    );
    console.error("❌".repeat(30));
    throw error;
  }
};
