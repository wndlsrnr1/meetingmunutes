import { CheckCircle2, Loader2, XCircle, X } from "lucide-react";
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
      return <Loader2 className="w-5 h-5 text-[#0088FF] animate-spin" />;
    case "success":
      return <CheckCircle2 className="w-5 h-5 text-[#0088FF]" />;
    case "error":
      return <XCircle className="w-5 h-5 text-[#FF5F57]" />;
    default:
      return <div className="w-5 h-5 rounded-full border-2 border-[#E9ECEF]" />;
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
    status === "success" || status === "processing"
      ? "text-[#111]"
      : "text-[#868E96]";

  return (
    <span
      className={`font-['SF_Pro:Medium',sans-serif] text-[13px] ${textColor}`}
    >
      {label}
    </span>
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

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}분 ${secs.toString().padStart(2, "0")}초`;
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

  // 현재 진행 중인 단계 메시지
  const getCurrentStepMessage = () => {
    if (processState.upload.status === "processing") {
      return "오디오 파일을 업로드하고 있습니다...";
    }
    if (processState.convert.status === "processing") {
      return "STT 변환을 시작하고 있습니다...";
    }
    if (processState.polling.status === "processing") {
      return "오디오 파일을 텍스트로 변환하고 있습니다.";
    }
    if (processState.minutes.status === "processing") {
      return "회의록을 생성하고 있습니다...";
    }
    return "";
  };

  return (
    <div className="fixed top-0 left-0 right-0 bottom-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-[16px] shadow-[0px_4px_20px_rgba(0,0,0,0.15)] max-w-[360px] w-full">
        {/* 헤더 */}
        <div className="px-5 py-4 border-b border-[#E9ECEF] flex items-center justify-between">
          <h2 className="font-['SF_Pro:Semibold',sans-serif] text-[16px] text-[#111]">
            {isComplete ? "✅ 변환 완료" : "STT 변환 중"}
          </h2>
          {(!isProcessing || hasError || isComplete) && onClose && (
            <button
              onClick={onClose}
              className="p-1 hover:bg-[#F8F9FA] rounded-lg transition-colors"
              aria-label="닫기"
            >
              <X className="w-5 h-5 text-[#868E96]" />
            </button>
          )}
        </div>

        {/* 프로세스 단계 */}
        <div className="p-5">
          {/* 진행 중 상태 표시 */}
          {isProcessing && !hasError && !isComplete && (
            <div className="mb-4 p-4 bg-[#F8F9FA] rounded-[12px]">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-7 h-7 text-[#0088FF] animate-spin" />
                <p className="font-['SF_Pro:Medium',sans-serif] text-[13px] text-[#111] text-center leading-tight">
                  {getCurrentStepMessage()}
                </p>
                <div className="w-full pt-3 border-t border-[#E9ECEF] flex items-center justify-between">
                  <span className="font-['SF_Pro:Regular',sans-serif] text-[12px] text-[#868E96]">
                    경과 시간
                  </span>
                  <span className="font-['SF_Pro:Medium',sans-serif] text-[12px] text-[#0088FF]">
                    {formatTime(elapsedTime)}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {/* 1단계: 오디오 업로드 */}
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5">
                <StepIcon status={processState.upload.status} />
              </div>
              <div className="flex-1 min-w-0">
                <StepLabel
                  label="1. 오디오 업로드"
                  status={processState.upload.status}
                />
                {processState.upload.fileName &&
                  processState.upload.status === "processing" && (
                    <p className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#868E96] mt-0.5 truncate">
                      {processState.upload.fileName}
                    </p>
                  )}
              </div>
            </div>

            {/* 2단계: STT 변환 시작 */}
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5">
                <StepIcon status={processState.convert.status} />
              </div>
              <div className="flex-1 min-w-0">
                <StepLabel
                  label="2. STT 변환 시작"
                  status={processState.convert.status}
                />
              </div>
            </div>

            {/* 3단계: STT 변환 폴링 */}
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5">
                <StepIcon status={processState.polling.status} />
              </div>
              <div className="flex-1 min-w-0">
                <StepLabel
                  label="3. STT 변환 대기"
                  status={processState.polling.status}
                />
                {processState.polling.status === "processing" && (
                  <p className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#868E96] mt-0.5">
                    텍스트 변환 중...
                  </p>
                )}
              </div>
            </div>

            {/* 4단계: 템플릿 선택 */}
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5">
                <StepIcon status={processState.minutes.status} />
              </div>
              <div className="flex-1 min-w-0">
                <StepLabel
                  label="4. 템플릿 선택"
                  status={processState.minutes.status}
                />
              </div>
            </div>
          </div>

          {/* 에러 메시지 */}
          {hasError && processState.error && (
            <div className="mt-4 p-3 bg-[#FFF5F5] rounded-[12px] border border-[#FFE0E0]">
              <div className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-[#FF5F57] flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <div className="font-['SF_Pro:Medium',sans-serif] text-[13px] text-[#FF5F57]">
                    오류 발생
                  </div>
                  <div className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#868E96] mt-1">
                    {processState.error}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 완료 메시지 */}
          {processState.minutes.status === "success" && (
            <div className="mt-4 p-3 bg-[#F0F9FF] rounded-[12px] border border-[#B3E0FF]">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#0088FF] flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <div className="font-['SF_Pro:Medium',sans-serif] text-[13px] text-[#0088FF]">
                    변환 완료!
                  </div>
                  <div className="font-['SF_Pro:Regular',sans-serif] text-[11px] text-[#868E96] mt-1">
                    템플릿 선택 페이지로 이동합니다.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 취소 버튼 - 처리 중이 아닐 때만 */}
        {!isProcessing && hasError && (
          <div className="px-5 pb-5">
            <button
              onClick={onClose}
              className="w-full py-2.5 bg-[#F8F9FA] text-[#111] rounded-[12px] font-['SF_Pro:Medium',sans-serif] text-[13px] hover:bg-[#E9ECEF] transition-colors"
            >
              닫기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
