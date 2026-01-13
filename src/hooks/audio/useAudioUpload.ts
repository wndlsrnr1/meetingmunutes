import { useMutation } from "@tanstack/react-query";
import { uploadAudioFile, AudioUploadResponse } from "../../api/modules/audio";

/**
 * 오디오 파일을 서버에 업로드하기 위한 React Query Mutation Hook입니다.
 *
 * 이 훅은 `uploadAudioFile` API 함수를 래핑하여 비동기 업로드 상태(로딩, 에러, 성공)를 관리합니다.
 *
 * Returns:
 *   UseMutationResult 객체. `mutate` 함수를 통해 업로드를 실행할 수 있습니다.
 *
 * Example:
 *   const { mutate: uploadAudio, isPending } = useUploadAudioFile();
 *   
 *   const handleUpload = (file: File) => {
 *     uploadAudio(
 *       { file, sessionId: 123 },
 *       {
 *         onSuccess: (data) => console.log("Upload success:", data),
 *         onError: (error) => console.error("Upload failed:", error)
 *       }
 *     );
 *   };
 */
export const useUploadAudioFile = () => {
  return useMutation<
    AudioUploadResponse,
    Error,
    { file: File; sessionId?: number }
  >({
    mutationFn: ({ file, sessionId }) => uploadAudioFile(file, sessionId),
  });
};
