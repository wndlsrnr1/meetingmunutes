import { useMemo } from "react";
import { useSttStream } from "../hooks/useSttStream";

export default function RecordingTest(): JSX.Element {
  const endpoint: string = useMemo(
    () => import.meta.env.VITE_STT_WS_URL ?? "ws://localhost:8001/ws/stt",
    []
  );
  const { status, transcript, partialText, errorMessage, start, stop } =
    useSttStream(endpoint);

  const finalSentences: string[] = useMemo(() => {
    return transcript ? transcript.split("\n").filter((s) => s.trim()) : [];
  }, [transcript]);

  return (
    <div className="flex min-h-screen flex-col bg-[#f8f9fa] px-4 py-6">
      <h1 className="text-lg font-semibold text-[#111]">STT 실시간 테스트</h1>

      <p className="mt-2 text-sm text-[#555]">
        백엔드: {endpoint.replace("ws://", "").replace("wss://", "")}
      </p>

      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={start}
          className="h-11 flex-1 rounded-full bg-[#0088FF] text-white text-base font-medium active:bg-[#0a7ae0]"
          disabled={status === "connecting" || status === "streaming"}
        >
          {status === "connecting" ? "연결 중..." : "연결 시작"}
        </button>
        <button
          type="button"
          onClick={stop}
          className="h-11 w-24 rounded-full bg-[#ff6b6b] text-white text-base font-medium active:bg-[#e85c5c]"
        >
          정지
        </button>
      </div>

      <div className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
        <p className="text-sm text-[#666]">상태: {status}</p>
        {errorMessage ? (
          <p className="mt-2 text-sm text-[#e03131]">{errorMessage}</p>
        ) : null}
      </div>

      <div className="mt-4 flex-1 rounded-2xl bg-white p-4 shadow-sm">
        <p className="text-sm font-semibold text-[#111]">실시간 기록</p>
        <div className="mt-2 space-y-2">
          {finalSentences.length === 0 && !partialText ? (
            <p className="text-base text-[#868E96]">대기 중...</p>
          ) : (
            <>
              {finalSentences.map((sentence, index) => (
                <p key={index} className="text-base text-[#111] leading-relaxed">
                  {sentence}
                </p>
              ))}
              {partialText ? (
                <p className="text-base italic text-[#868E96] leading-relaxed">
                  {partialText}
                  <span className="ml-1 animate-pulse">...</span>
                </p>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}