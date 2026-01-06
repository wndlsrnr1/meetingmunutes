import api from "../axiosInstance";

// 오디오 파일 업로드 응답 타입
export interface AudioFile {
  id: number;
  filePath: string;
  fileName: string;
  extension: string;
  durationSec: number;
  fileSize: number;
  createdAt: string;
  updatedAt: string;
}

export interface AudioUploadResponse {
  currentTime: string;
  responsemessage: string;
  body: {
    files: Array<{
      id: number;
      companyId: number;
      sessionId: number;
      departmentId: number;
      status: string;
      createdAt: string;
      updatedAt: string;
    }>;
    files2: AudioFile[];
  };
}

/**
 * 오디오 파일 업로드
 * POST /api/v1/sessions/audio/upload
 */
export const uploadAudioFile = async (
  file: File
): Promise<AudioUploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);

  console.log("=== 오디오 파일 업로드 요청 ===");
  console.log("파일명:", file.name);
  console.log("파일 크기:", file.size, "bytes");
  console.log("파일 타입:", file.type);

  const response = await api.post<AudioUploadResponse>(
    "/sessions/audio/upload",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  console.log("=== 오디오 파일 업로드 성공 ===");
  console.log("응답 데이터:", response.data);

  return response.data;
};
