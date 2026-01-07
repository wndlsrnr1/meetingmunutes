import { useMutation } from "@tanstack/react-query";
import { uploadAudioFile, AudioUploadResponse } from "../../api/modules/audio";

/**
 * 오디오 파일 업로드 mutation hook
 *
 * 사용법:
 * const { mutate: uploadAudio } = useUploadAudioFile();
 * uploadAudio({ file, sessionId }, { onSuccess: ..., onError: ... });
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
