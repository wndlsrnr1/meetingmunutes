import api from "../axiosInstance";

// 오디오 파일 업로드 응답 타입 (실제 백엔드 응답 기준)
/**
 * 오디오 업로드 API 응답 구조.
 *
 * Properties:
 *   errorCode: 에러 코드 (성공 시 null).
 *   errorMessage: 에러 메시지 (성공 시 null).
 *   body: 업로드된 세션 및 파일 정보.
 */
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
 * 오디오 파일을 서버에 업로드하고 세션을 생성하거나 기존 세션에 추가합니다.
 * 
 * POST /api/v1/sessions/audio/upload
 *
 * Args:
 *   file: 업로드할 오디오 파일 객체.
 *   sessionId: 기존 세션에 추가할 경우 세션 ID (optional).
 *
 * Returns:
 *   AudioUploadResponse 객체 (생성된 세션 ID 및 파일 정보 포함).
 *
 * Throws:
 *   Error: 업로드 실패 또는 응답 데이터 누락 시 에러.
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
    console.error("=== 오디오 파일 업로드 실패 ===");
    console.error("📛 에러 객체:", error);
    throw error;
  }
};
