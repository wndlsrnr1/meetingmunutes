import {
  CheckCircle2,
  Clock,
  Loader2,
  XCircle,
  FileAudio,
  ArrowRight,
} from "lucide-react";
import { useEffect, useState } from "react";

export type ProcessStep = "upload" | "convert" | "polling" | "minutes";
export type StepStatus = "waiting" | "processing" | "success" | "error";

export interface STTProcessState {
  currentStep: ProcessStep | null;
  upload: {
    status: StepStatus;
    sessionId?: number;
    fileId?: number;
    fileName?: string;
    fileSize?: number;
  };
  convert: { status: StepStatus; message?: string };
  polling: {
    status: StepStatus;
    attempts?: number;
    maxAttempts?: number;
    sttText?: string;
  };
  minutes: { status: StepStatus; minutesId?: number };
  error?: string;
}

interface STTProcessMonitorProps {
  processState: STTProcessState;
  isVisible: boolean;
  onClose?: () => void;
}

const StepIcon = ({ status }: { status: StepStatus }) => {
  switch (status) {
    case "processing":
      return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
    case "success":
      return <CheckCircle2 className="w-5 h-5 text-green-500" />;
    case "error":
      return <XCircle className="w-5 h-5 text-red-500" />;
    default:
      return <Clock className="w-5 h-5 text-gray-300" />;
  }
};

const StepLabel = ({
  label,
  status,
}: {
  label: string;
  status: StepStatus;
}) => {
  const textColor =
    status === "success"
      ? "text-green-700"
      : status === "error"
        ? "text-red-700"
        : status === "processing"
          ? "text-blue-700"
          : "text-gray-400";

  return (
    <span
      className={`font-['SF_Pro',sans-serif] text-[14px] font-medium ${textColor}`}
    >
      {label}
    </span>
  );
};

const StepDetails = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="mt-2 ml-7 text-[12px] text-gray-600 font-['SF_Pro',sans-serif]">
      {children}
    </div>
  );
};

export default function STTProcessMonitor({
  processState,
  isVisible,
  onClose,
}: STTProcessMonitorProps) {
  const [elapsedTime, setElapsedTime] = useState(0);

  // 진행 중일 때 경과 시간 계산
  useEffect(() => {
    if (processState.currentStep && processState.currentStep !== null) {
      const interval = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);

      return () => clearInterval(interval);
    } else {
      setElapsedTime(0);
    }
  }, [processState.currentStep]);

  if (!isVisible) return null;

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return "";
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(2)} MB`;
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const isProcessing = processState.currentStep !== null;
  const hasError = !!(
    processState.error ||
    processState.upload.status === "error" ||
    processState.convert.status === "error" ||
    processState.polling.status === "error" ||
    processState.minutes.status === "error"
  );

  const isComplete = processState.minutes.status === "success";

  return (
    <div className="fixed top-0 left-0 right-0 bottom-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-[20px] shadow-[0px_4px_20px_rgba(0,0,0,0.25)] max-w-[600px] w-full max-h-[90vh] overflow-y-auto">
        {/* 헤더 */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-[20px]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileAudio className="w-6 h-6 text-blue-500" />
              <h2 className="font-['SF_Pro',sans-serif] text-[18px] font-semibold text-gray-900">
                음성 → 회의록 변환
              </h2>
            </div>
            {(!isProcessing || hasError || isComplete) && onClose && (
              <button
                onClick={onClose}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="닫기"
              >
                <XCircle className="w-5 h-5 text-gray-500" />
              </button>
            )}
          </div>

          {isProcessing && !hasError && !isComplete && (
            <div className="mt-3 flex items-center gap-2">
              <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
              <span className="text-[12px] text-gray-600 font-['SF_Pro',sans-serif]">
                진행 중... {formatTime(elapsedTime)}
              </span>
            </div>
          )}
        </div>

        {/* 프로세스 단계 */}
        <div className="p-6 space-y-6">
          {/* 1단계: 오디오 업로드 */}
          <div className="flex items-start gap-3">
            <StepIcon status={processState.upload.status} />
            <div className="flex-1">
              <StepLabel
                label="1. 오디오 파일 업로드"
                status={processState.upload.status}
              />
              {processState.upload.status !== "waiting" && (
                <StepDetails>
                  {processState.upload.fileName && (
                    <div>📁 파일명: {processState.upload.fileName}</div>
                  )}
                  {processState.upload.fileSize && (
                    <div>
                      📦 크기: {formatFileSize(processState.upload.fileSize)}
                    </div>
                  )}
                  {processState.upload.sessionId && (
                    <div className="text-green-600 font-medium">
                      ✓ Session ID: {processState.upload.sessionId}
                    </div>
                  )}
                  {processState.upload.fileId && (
                    <div className="text-green-600 font-medium">
                      ✓ File ID: {processState.upload.fileId}
                    </div>
                  )}
                </StepDetails>
              )}
            </div>
          </div>

          {processState.upload.status !== "waiting" && (
            <div className="flex justify-center">
              <ArrowRight className="w-5 h-5 text-gray-300" />
            </div>
          )}

          {/* 2단계: STT 변환 시작 */}
          <div className="flex items-start gap-3">
            <StepIcon status={processState.convert.status} />
            <div className="flex-1">
              <StepLabel
                label="2. STT 변환 시작"
                status={processState.convert.status}
              />
              {processState.convert.status !== "waiting" &&
                processState.convert.message && (
                  <StepDetails>
                    <div>{processState.convert.message}</div>
                  </StepDetails>
                )}
            </div>
          </div>

          {processState.convert.status !== "waiting" && (
            <div className="flex justify-center">
              <ArrowRight className="w-5 h-5 text-gray-300" />
            </div>
          )}

          {/* 3단계: STT 변환 폴링 */}
          <div className="flex items-start gap-3">
            <StepIcon status={processState.polling.status} />
            <div className="flex-1">
              <StepLabel
                label="3. STT 변환 대기 (폴링)"
                status={processState.polling.status}
              />
              {processState.polling.status !== "waiting" && (
                <StepDetails>
                  {processState.polling.attempts !== undefined &&
                    processState.polling.maxAttempts && (
                      <div>
                        🔄 시도: {processState.polling.attempts} /{" "}
                        {processState.polling.maxAttempts}
                      </div>
                    )}
                  {processState.polling.status === "processing" && (
                    <div className="text-blue-600 mt-1">
                      AI가 음성을 분석하고 텍스트로 변환하는 중입니다...
                    </div>
                  )}
                  {processState.polling.sttText && (
                    <div className="mt-2 p-3 bg-green-50 rounded-lg border border-green-200">
                      <div className="text-green-700 font-medium mb-1">
                        ✓ STT 변환 완료
                      </div>
                      <div className="text-gray-700 text-[11px] max-h-[100px] overflow-y-auto">
                        {processState.polling.sttText.substring(0, 200)}
                        {processState.polling.sttText.length > 200 && "..."}
                      </div>
                    </div>
                  )}
                </StepDetails>
              )}
            </div>
          </div>

          {processState.polling.status !== "waiting" && (
            <div className="flex justify-center">
              <ArrowRight className="w-5 h-5 text-gray-300" />
            </div>
          )}

          {/* 4단계: 회의록 생성 */}
          <div className="flex items-start gap-3">
            <StepIcon status={processState.minutes.status} />
            <div className="flex-1">
              <StepLabel
                label="4. 회의록 생성"
                status={processState.minutes.status}
              />
              {processState.minutes.status !== "waiting" && (
                <StepDetails>
                  {processState.minutes.status === "processing" && (
                    <div className="text-blue-600">
                      AI가 회의록을 작성하는 중입니다...
                    </div>
                  )}
                  {processState.minutes.minutesId && (
                    <div className="text-green-600 font-medium">
                      ✓ 회의록 ID: {processState.minutes.minutesId}
                    </div>
                  )}
                </StepDetails>
              )}
            </div>
          </div>

          {/* 에러 메시지 */}
          {hasError && processState.error && (
            <div className="mt-4 p-4 bg-red-50 rounded-lg border border-red-200">
              <div className="flex items-start gap-2">
                <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-red-700 font-medium text-[14px]">
                    오류 발생
                  </div>
                  <div className="text-red-600 text-[12px] mt-1">
                    {processState.error}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 완료 메시지 */}
          {processState.minutes.status === "success" && (
            <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-green-700 font-medium text-[14px]">
                    변환 완료!
                  </div>
                  <div className="text-green-600 text-[12px] mt-1">
                    회의록이 성공적으로 생성되었습니다.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 푸터 */}
        {!isProcessing && (
          <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 rounded-b-[20px]">
            <button
              onClick={onClose}
              className="w-full py-3 bg-blue-500 text-white rounded-lg font-['SF_Pro',sans-serif] font-medium hover:bg-blue-600 transition-colors"
            >
              확인
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
