import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ChevronLeft, FileText, Loader2 } from "lucide-react";


import { useTemplates } from "../../../hooks/templates/useTemplates";
import { createMinutes, getMinutesList, CreateMinutesRequest } from "../../../api/modules/minutes";
import { alert } from "../../../utils/alertService";
import { useUploadAudioFile } from "../../../hooks/audio/useAudioUpload";
import { useSTTConvert } from "../../../hooks/stt/useSTTConvert";
import { getSTTStatus } from "../../../api/modules/stt";
import STTProcessMonitor, { type STTProcessState } from "../../../components/meeting/STTProcessMonitor";


interface TranscriptItem {
  id: string;
  speakerId: string;
  speakerName: string;
  text: string;
  startTime: number;
  endTime: number;
}

/**
 * 녹음 완료 후 회의록 양식을 선택하고 회의록을 생성하는 페이지 컴포넌트입니다.
 *
 * 주요 기능:
 * - 사용 가능한 회의록 템플릿 목록 조회 및 표시.
 * - 선택된 템플릿과 녹음 데이터를 기반으로 회의록 생성.
 * - 오디오 파일 업로드 및 백엔드 STT 변환 요청 (fallback 옵션).
 * - AI를 통한 회의록 요약 생성 상태 표시.
 */
export default function TemplateSelectionPage() {

  const navigate = useNavigate();
  const location = useLocation();

  const { data: templates = [], isLoading } = useTemplates();
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null
  );
  const [isGenerating, setIsGenerating] = useState(false);
  
  // 프로세스 모니터 상태 관리
  const [processState, setProcessState] = useState<STTProcessState>({
    currentStep: null,
    upload: { status: 'waiting' },
    convert: { status: 'waiting' },
    polling: { status: 'waiting' },
    minutes: { status: 'waiting' },
  });
  const [showProcessMonitor, setShowProcessMonitor] = useState(false);
  const hasUploadStartedRef = useRef(false);
  const pollingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pollingAttemptsRef = useRef(0);
  const consecutive404CountRef = useRef(0);

  // 녹음 페이지에서 전달받은 데이터
  const { transcriptText, sessionId, audioBlob } =
    (location.state as {
      transcript: TranscriptItem[];
      transcriptText: string;
      sessionId?: string; // UUID from WebSocket
      sttError?: string;
      audioBlob?: Blob; // Recorded audio file
    }) || {
      transcript: [],
      transcriptText: "",
      sessionId: undefined,
      sttError: undefined,
      audioBlob: undefined,
    };

  const { mutateAsync: uploadAudioFile, isPending: uploadOnLoading } = useUploadAudioFile();
  const { mutateAsync: sttConvert, isPending: convertOnLoading } = useSTTConvert();

  /**
   * 자동 업로드 프로세스 시작
   */
  const startAutoUpload = (audioFile: File): void => {
    // 1단계: 오디오 파일 업로드
    uploadAudioFile(
      { file: audioFile, sessionId: undefined },
      {
        onSuccess: (uploadResponse) => {
          console.log("");
          console.log("✅".repeat(30));
          console.log(
            "✅ 1단계 완료: 오디오 파일 업로드 성공"
          );
          console.log("✅".repeat(30));
          console.log(
            "📦 전체 응답:",
            JSON.stringify(uploadResponse, null, 2)
          );
          console.log(
            "📦 errorCode:",
            uploadResponse?.errorCode
          );
          console.log(
            "📦 body 존재:",
            !!uploadResponse?.body
          );
          console.log(
            "📦 body.session.id (sessionId):",
            uploadResponse?.body?.session?.id
          );
          console.log(
            "📦 body.session.status:",
            uploadResponse?.body?.session?.status
          );
          console.log(
            "📦 body.file.id:",
            uploadResponse?.body?.file?.id
          );
          console.log(
            "📦 body.file.filePath:",
            uploadResponse?.body?.file?.filePath
          );
          console.log(
            "📦 body.file.durationSec:",
            uploadResponse?.body?.file?.durationSec
          );

          // sessionId 추출 (타입: number)
          // ✅ 실제 백엔드 응답: body.session.id가 sessionId
          const sessionId = uploadResponse.body?.session?.id;

          console.log("");
          console.log(
            "🔑 sessionId 추출 결과:",
            sessionId,
            "(타입:",
            typeof sessionId,
            ")"
          );

          if (!sessionId) {
            console.error("");
            console.error("❌".repeat(30));
            console.error("❌ sessionId를 찾을 수 없습니다!");
            console.error("❌".repeat(30));
            console.error(
              "📦 uploadResponse.body:",
              uploadResponse.body
            );
            setProcessState((prev) => ({
              ...prev,
              currentStep: null,
              upload: { ...prev.upload, status: "error" },
              error: "세션 ID를 찾을 수 없습니다.",
            }));
            alert("세션 ID를 찾을 수 없습니다.");
            return;
          }

          // 1단계 성공 상태 업데이트
          setProcessState((prev) => ({
            ...prev,
            currentStep: "convert",
            upload: {
              ...prev.upload,
              status: "success",
              sessionId: sessionId,
              fileId: uploadResponse.body?.file?.id,
            },
            convert: {
              status: "processing",
              message: "STT 변환 요청 중...",
            },
          }));

          // 2단계: STT 변환 시작 (POST /stt/sessions/{sessionId}/convert)
          console.log(
            "🚀 2단계 시작: STT 변환 요청 - sessionId:",
            sessionId
          );
          console.log("📋 sessionId 확인:");
          console.log("  - 값:", sessionId);
          console.log("  - 타입:", typeof sessionId);
          console.log(
            "  - isNumber:",
            typeof sessionId === "number"
          );
          console.log("  - isValid:", sessionId > 0);

          sttConvert(sessionId, {
            onSuccess: async (convertResponse) => {
              console.log("");
              console.log("✅".repeat(25));
              console.log("✅ 2단계 완료: STT 변환 시작됨");
              console.log("✅".repeat(25));
              console.log(
                "📦 변환 응답:",
                JSON.stringify(convertResponse, null, 2)
              );
              

              // 2단계 성공 상태 업데이트
              setProcessState((prev) => ({
                ...prev,
                currentStep: "polling",
                convert: {
                  status: "success",
                  message: "STT 변환이 시작되었습니다",
                },
                polling: {
                  status: "processing",
                  attempts: 0,
                  maxAttempts: 40,
                },
              }));

              // 3단계: 폴링으로 STT 상태 확인 (GET /stt/sessions/{sessionId})
              console.log("🔄 3단계 시작: STT 상태 폴링");
              const maxAttempts = 120; // 최대 10분 (120회 × 5초 = 600초)
              let attempts = 0;
              let consecutive404Count = 0; // 연속 404 카운터

              const pollStatus = async () => {
                try {
                  attempts++;

                  // 폴링 시도 횟수 업데이트
                  setProcessState((prev) => ({
                    ...prev,
                    polling: {
                      ...prev.polling,
                      status: "processing",
                      attempts,
                      maxAttempts: 120,
                    },
                  }));

                  console.log("");
                  console.log(
                    `🔍 [시도 ${attempts}/${maxAttempts}] STT 상태 확인`
                  );
                  console.log("🔍 sessionId:", sessionId);
                  console.log(
                    "🔍 요청 시각:",
                    new Date().toLocaleTimeString()
                  );

                  const statusResponse =
                    await getSTTStatus(sessionId);

                  console.log("");
                  console.log("📦 STT 상태 응답:");
                  console.log(
                    "  - body 존재:",
                    !!statusResponse.body
                  );
                  console.log(
                    "  - segments 개수:",
                    statusResponse.body?.segments?.length || 0
                  );
                  console.log(
                    "  - fullText 길이:",
                    statusResponse.body?.fullText?.length || 0
                  );
                  console.log(
                    "  - speakers 개수:",
                    statusResponse.speakers?.length || 0
                  );
                  console.log(
                    "  - language:",
                    statusResponse.language
                  );
                  console.log(
                    "  - duration:",
                    statusResponse.duration
                  );
                  console.log(
                    "📦 전체 응답:",
                    JSON.stringify(statusResponse, null, 2)
                  );

                  // 성공 시 404 카운터 리셋
                  consecutive404Count = 0;

                  // body 상태로 처리 중 여부 확인
                  // 수정: body.fullText 또는 body.segments 중 하나라도 있으면 완료로 판단
                  const isProcessing =
                    !statusResponse.body ||
                    ((!statusResponse.body.fullText ||
                      statusResponse.body.fullText.length ===
                        0) &&
                      (!statusResponse.body.segments ||
                        statusResponse.body.segments
                          .length === 0));

                  console.log("🔍 완료 여부 판단:");
                  console.log(
                    "  - body 존재:",
                    !!statusResponse.body
                  );
                  console.log(
                    "  - fullText 존재:",
                    !!statusResponse.body?.fullText
                  );
                  console.log(
                    "  - segments 존재:",
                    !!statusResponse.body?.segments &&
                      statusResponse.body.segments.length > 0
                  );
                  console.log(
                    "  - isProcessing:",
                    isProcessing
                  );
                  console.log(
                    "  - 최종:",
                    isProcessing
                      ? "⏳ 처리 중 - 계속 폴링"
                      : "✅ 완료 - 모달 닫기"
                  );

                  if (isProcessing) {
                    console.log(
                      `⏳ STT 처리 중... 5초 후 재시도 (${attempts}/${maxAttempts})`
                    );
                    if (attempts < maxAttempts) {
                      pollingTimeoutRef.current = setTimeout(pollStatus, 5000);
                    } else {
                      console.error(
                        "⏰ 타임아웃: 최대 시도 횟수 초과"
                      );
                      setProcessState((prev) => ({
                        ...prev,
                        currentStep: null,
                        polling: {
                          ...prev.polling,
                          status: "error",
                        },
                        error:
                          "STT 변환 시간이 초과되었습니다.",
                      }));
                      await alert(
                        "STT 변환 시간이 초과되었습니다."
                      );
                    }
                    return;
                  }

                  // STT 완료!
                  console.log(
                    "✅ 3단계 완료: STT 변환 성공!"
                  );
                  console.log(
                    "📦 최종 결과:",
                    statusResponse
                  );

                  // 3단계 성공 상태 업데이트
                  setProcessState((prev) => ({
                    ...prev,
                    currentStep: null,
                    polling: {
                      ...prev.polling,
                      status: "success",
                      sttText:
                        statusResponse.body?.fullText || "",
                    },
                  }));

                  // 모달 자동 닫기
                  setTimeout(() => {
                    setShowProcessMonitor(false);
                  }, 1000);
                } catch (error: any) {
                  console.error("❌ STT 폴링 실패:", error);
                  
                  // 404 에러는 연속 카운터 증가
                  if (error?.response?.status === 404) {
                    consecutive404Count++;
                    console.log(
                      `⚠️ 404 에러 (연속 ${consecutive404Count}회)`
                    );
                    
                    // 연속 404가 5회 이상이면 에러 처리
                    if (consecutive404Count >= 5) {
                      console.error("❌ 연속 404 에러 - 세션을 찾을 수 없습니다");
                      setProcessState((prev) => ({
                        ...prev,
                        currentStep: null,
                        polling: {
                          ...prev.polling,
                          status: "error",
                        },
                        error: "세션을 찾을 수 없습니다.",
                      }));
                      return;
                    }
                    
                    // 404는 계속 폴링 (5초 후 재시도)
                    if (attempts < maxAttempts) {
                      pollingTimeoutRef.current = setTimeout(pollStatus, 5000);
                    }
                    return;
                  }

                  // 그 외 에러는 즉시 실패 처리
                  setProcessState((prev) => ({
                    ...prev,
                    currentStep: null,
                    polling: {
                      ...prev.polling,
                      status: "error",
                    },
                    error: error.message || "STT 변환 실패",
                  }));
                }
              };

              // 즉시 폴링 시작 (DashboardPage와 동일)
              pollStatus();
            },
            onError: (error: any) => {
              console.error("❌ STT 변환 시작 실패:", error);
              setProcessState((prev) => ({
                ...prev,
                currentStep: null,
                convert: { ...prev.convert, status: "error" },
                error: error.message || "STT 변환 시작 실패",
              }));
            },
          });
        },
        onError: (error: any) => {
          console.error("❌ 오디오 업로드 실패:", error);
          setProcessState((prev) => ({
            ...prev,
            currentStep: null,
            upload: { ...prev.upload, status: "error" },
            error: error.message || "오디오 업로드 실패",
          }));
        },
      }
    );
  };

  /**
   * 컴포넌트 마운트 시 audioBlob이 있으면 자동으로 업로드 프로세스 시작
   */
  useEffect(() => {
    if (audioBlob && !hasUploadStartedRef.current) {
      hasUploadStartedRef.current = true;
      
      // Blob을 File 객체로 변환
      const audioFile = new File([audioBlob], `recording-${Date.now()}.webm`, {
        type: 'audio/webm'
      });

      // 프로세스 모니터 표시 및 초기 상태 설정
      setShowProcessMonitor(true);
      setProcessState({
        currentStep: 'upload',
        upload: {
          status: 'processing',
          fileName: audioFile.name,
          fileSize: audioFile.size,
        },
        convert: { status: 'waiting' },
        polling: { status: 'waiting' },
        minutes: { status: 'waiting' },
      });

      // 업로드 시작
      startAutoUpload(audioFile);
    }

    // 컴포넌트 언마운트 시 폴링 타임아웃 정리
    return () => {
      if (pollingTimeoutRef.current) {
        clearTimeout(pollingTimeoutRef.current);
      }
    };
  }, [audioBlob]);

  /**
   * 🧪 테스트용 함수: 백엔드를 거치지 않고 AI 요약 API를 직접 호출합니다.
   * (개발 및 디버깅 목적으로 사용됨)
   */
  const handleGenerateMeetingTest = async () => {
    if (!selectedTemplateId) {
      await alert("템플릿을 선택해주세요.");
      return;
    }

    if (!transcriptText || transcriptText.trim().length === 0) {
      await alert("녹음된 텍스트가 없습니다. 다시 녹음해주세요.");
      return;
    }

    const selectedTemplate = templates.find((t) => t.id === selectedTemplateId);
    if (!selectedTemplate) {
      await alert("선택한 템플릿을 찾을 수 없습니다.");
      return;
    }

    try {
      setIsGenerating(true);

      console.log("🧪 TEST: Calling AI summarize directly");
      console.log("  - Transcript length:", transcriptText.length);

      // Call AI summarize endpoint directly
      const aiRequest = {
        language: "ko",
        summary_model: "qwen2.5:7b",
        system_prompt: 
          "You are a meeting analysis assistant. Return ONLY valid JSON matching this schema: " +
          "{\"title\": string, \"summary\": string, \"decisions\": array, \"action_items\": array}",
        transcript: transcriptText,
        user_prompt: 
          "Extract the following from this Korean meeting transcript:\n" +
          "1. Meeting title (short, descriptive)\n" +
          "2. Summary of key discussion points\n" +
          "3. Decisions made\n" +
          "4. Action items with assignees and deadlines"
      };

      console.log("📤 Calling AI:", {
        endpoint: "https://dev.weble.or.kr/ai/api/v1/summarize",
        transcriptLength: transcriptText.length,
        model: aiRequest.summary_model,
      });

      const response = await fetch("https://dev.weble.or.kr/ai/api/v1/summarize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(aiRequest),
      });

      if (!response.ok) {
        throw new Error(`AI API error: ${response.status}`);
      }

      const aiResult = await response.json();
      console.log("✅ AI Response:", aiResult);
      console.log("📋 Summary:", aiResult.summaries);

      // Now save to backend
      if (!sessionId) {
        await alert(
          "🧪 AI 테스트 성공!\n\n" +
          "하지만 세션 ID가 없어 백엔드에 저장할 수 없습니다.\n" +
          `제목: ${aiResult.summaries?.title || 'N/A'}\n` +
          `처리 시간: ${aiResult.metadata?.processing_time?.toFixed(2)}초`
        );
        return;
      }

      console.log("💾 Saving to backend...");

      const meetingStartTime = new Date().toISOString();
      const templateIdNumber = parseInt(selectedTemplate.id, 10);

      const request: CreateMinutesRequest = {
        sessionId: sessionId,
        templateId: templateIdNumber,
        meetingStartTime: meetingStartTime,
        transcriptText: transcriptText || '',
      };

      const minutesResponse = await createMinutes(request);
      let minutesId = minutesResponse.body?.id;

      if (!minutesId) {
        const minutesList = await getMinutesList();
        const latestMinutes = minutesList.results.find(
          (m) => m.sessionId === sessionId
        );
        if (latestMinutes) {
          minutesId = latestMinutes.id;
        }
      }

      if (!minutesId) {
        throw new Error("생성된 회의록을 찾을 수 없습니다.");
      }

      await alert(
        "✅ 테스트 완료!\n\n" +
        "AI 요약 생성 및 백엔드 저장 성공!\n" +
        `제목: ${aiResult.summaries?.title || 'N/A'}\n` +
        `처리 시간: ${aiResult.metadata?.processing_time?.toFixed(2)}초`
      );

      navigate(`/meeting/detail/${minutesId}`, { replace: true });

    } catch (error: any) {
      console.error("❌ AI Test failed:", error);
      await alert(`AI 요약 생성 실패:\n${error.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  /**
   * 오디오 파일을 직접 업로드하고 백엔드에서 STT 변환을 수행합니다.
   * (실시간 WebSocket 변환 실패 시의 백업 수단)
   *
   * 1. 오디오 파일 업로드 (uploadAudioFile)
   * 2. 업로드된 세션 ID로 STT 변환 요청 (sttConvert)
   * 3. STT 완료 여부 폴링 (pollStatus)
   * 4. 완료 시 회의록 생성 (createMinutes)
   */
  const handleUploadAudio = async () => {
    if (!selectedTemplateId) {
      await alert("템플릿을 선택해주세요.");
      return;
    }

    if (!audioBlob) {
      await alert("녹음된 오디오 파일이 없습니다. 다시 녹음해주세요.");
      return;
    }

    const selectedTemplate = templates.find((t) => t.id === selectedTemplateId);
    if (!selectedTemplate) {
      await alert("선택한 템플릿을 찾을 수 없습니다.");
      return;
    }

    try {
      setIsGenerating(true);

      const templateIdNumber = parseInt(selectedTemplate.id, 10);
      if (isNaN(templateIdNumber)) {
        throw new Error(`템플릿 ID가 올바르지 않습니다: ${selectedTemplate.id}`);
      }

      // Convert Blob to File
      const audioFile = new File([audioBlob], `recording-${Date.now()}.webm`, {
        type: 'audio/webm'
      });

      // 1단계: Upload audio file
      uploadAudioFile(
        { file: audioFile, sessionId: undefined },
        {
          onSuccess: async (uploadResponse) => {
            const backendSessionId = uploadResponse.body?.session?.id;
            
            if (!backendSessionId) {
              throw new Error("세션 ID를 받지 못했습니다.");
            }

            // 2단계: Start STT conversion
            sttConvert(backendSessionId, {
              onSuccess: async () => {
                // 3단계: Poll STT status
                const maxAttempts = 120;
                let attempts = 0;

                const pollStatus = async (): Promise<void> => {
                  try {
                    attempts++;
                    
                    if (attempts > maxAttempts) {
                      throw new Error("STT 변환 시간이 초과되었습니다.");
                    }

                    const statusResponse = await getSTTStatus(backendSessionId);

                    if (statusResponse.body?.fullText) {
                      // STT 완료 - Create minutes
                      const meetingStartTime = new Date().toISOString();
                      const request: CreateMinutesRequest = {
                        sessionId: String(backendSessionId), // Backend returns number, convert to string
                        templateId: templateIdNumber,
                        meetingStartTime: meetingStartTime,
                      };

                      const minutesResponse = await createMinutes(request);
                      let minutesId = minutesResponse.body?.id;

                      if (!minutesId) {
                        const minutesList = await getMinutesList();
                        const latestMinutes = minutesList.results.find(
                          (m) => m.sessionId === String(backendSessionId)
                        );
                        if (latestMinutes) {
                          minutesId = latestMinutes.id;
                        }
                      }

                      if (!minutesId) {
                        throw new Error("생성된 회의록을 찾을 수 없습니다.");
                      }

                      await alert("회의록이 성공적으로 생성되었습니다.");
                      navigate(`/meeting/detail/${minutesId}`, { replace: true });
                    } else {
                      // Still processing - poll again
                      setTimeout(pollStatus, 5000);
                    }
                  } catch (error: any) {
                    console.error("❌ STT 폴링 실패:", error);
                    await alert(`STT 변환 실패:\n${error.message}`);
                    setIsGenerating(false);
                  }
                };

                // Start polling after 10 seconds
                setTimeout(pollStatus, 10000);
              },
              onError: async (error: any) => {
                console.error("❌ STT 변환 시작 실패:", error);
                await alert(`STT 변환 시작 실패:\n${error.message || '알 수 없는 오류'}`);
                setIsGenerating(false);
              },
            });
          },
          onError: async (error: any) => {
            console.error("❌ 오디오 업로드 실패:", error);
            await alert(`오디오 업로드 실패:\n${error.message || '알 수 없는 오류'}`);
            setIsGenerating(false);
          },
        }
      );
    } catch (error: any) {
      console.error("❌ 오디오 업로드 준비 실패:", error);
      await alert(`오류:\n${error.message}`);
      setIsGenerating(false);
    }
  };

  /**
   * 실시간 WebSocket으로 수신된 Transcript 데이터를 사용하여 회의록을 생성합니다.
   *
   * 1. 템플릿 ID 및 세션 ID 유효성 검사.
   * 2. 회의록 생성 API 호출 (createMinutes).
   * 3. 템플릿 로고 정보 로컬 저장.
   * 4. 생성된 회의록 상세 페이지로 이동.
   */
  const handleGenerateMeeting = async () => {
    if (!selectedTemplateId) {
      await alert("템플릿을 선택해주세요.");
      return;
    }

    // Validate sessionId - Required by backend
    if (!sessionId) {
      await alert(
        "세션 ID가 없습니다.\n\n" +
        "실시간 녹음 중 WebSocket 연결에서 세션 ID를 받지 못했습니다.\n" +
        "녹음을 다시 시작해주세요.\n\n" +
        "문제가 계속되면 관리자에게 문의해주세요."
      );
      navigate('/recording', { replace: true });
      return;
    }

    const selectedTemplate = templates.find((t) => t.id === selectedTemplateId);
    if (!selectedTemplate) {
      await alert("선택한 템플릿을 찾을 수 없습니다.");
      return;
    }

    try {
      setIsGenerating(true);

      const meetingStartTime = new Date().toISOString();
      const templateIdNumber = parseInt(selectedTemplate.id, 10);

      if (isNaN(templateIdNumber)) {
        throw new Error(`템플릿 ID가 올바르지 않습니다: ${selectedTemplate.id}`);
      }

      const request: CreateMinutesRequest = {
        sessionId: sessionId,
        templateId: templateIdNumber,
        meetingStartTime: meetingStartTime,
        transcriptText: transcriptText || '', // Send transcript from AI Model WebSocket
      };

      console.log("📤 Sending to backend:", {
        sessionId,
        templateId: templateIdNumber,
        hasTranscript: !!transcriptText,
        transcriptLength: transcriptText?.length || 0,
      });

      const minutesResponse = await createMinutes(request);

      let minutesId = minutesResponse.body?.id;
      
      if (!minutesId) {
        // Fallback: Query minutes list to find the created minutes
        try {
          const minutesList = await getMinutesList();
          const latestMinutes = minutesList.results.find(
            (m) => m.sessionId === sessionId
          );
          
          if (latestMinutes) {
            minutesId = latestMinutes.id;
          } else {
            throw new Error("생성된 회의록을 찾을 수 없습니다.");
          }
        } catch (fallbackError) {
          throw new Error("회의록이 생성되었지만 ID를 받지 못했습니다. 잠시 후 대시보드에서 확인해주세요.");
        }
      }

      // Store template logo in localStorage
      if (selectedTemplate.logoFileUrl || selectedTemplate.logoUrl) {
        const templateId = selectedTemplate.id;
        const logoUrl =
          selectedTemplate.logoFileUrl || selectedTemplate.logoUrl;

        // 템플릿 로고 저장
        const templateStorageKey = `template-logo-${templateId}`;
        try {
          // 이미 base64 데이터면 그대로 저장, 니 URL만 저장 (나중에 fetch 시도 가능)
          if (logoUrl?.startsWith("data:")) {
            localStorage.setItem(templateStorageKey, logoUrl);
            console.log(
              `💾 템플릿 로고 localStorage에 저장: ${templateStorageKey}`
            );
          } else {
            console.log(`ℹ️ 로고 URL만 저장: ${logoUrl}`);
          }
        } catch (error) {
          console.warn("⚠️ localStorage 저장 실패:", error);
        }
      }

      try {
        await alert("회의록이 성공적으로 생성되었습니다.");

        // 생성된 회의록 상세 페이지로 이동 (올바른 경로 사용)
        navigate(`/meeting/detail/${minutesId}`, {
          replace: true,
        });
      } catch (navError) {
        console.error("❌ 네비게이션 오류:", navError);
        // 네비게이션 실패해도 에러로 처리하지 않음 (이미 성공했으므로)
        navigate(`/meeting/detail/${minutesId}`, {
          replace: true,
        });
      }
    } catch (error: any) {
      console.error("❌ 회의록 생성 실패");
      console.error("  - error 객체:", error);


      // 201 응답이지만 body가 null인 경우 특별 처리
      if (error?.response?.status === 201) {
        console.warn("⚠️ 201 Created 응답이지만 에러로 처리됨");
        console.warn("  - 응답 데이터:", error?.response?.data);
        
        // Location 헤더에서 ID 추출 시도
        const locationHeader = error?.response?.headers?.["location"] || 
                              error?.response?.headers?.["Location"];
        if (locationHeader) {
          const idMatch = locationHeader.match(/\/(\d+)$/);
          if (idMatch) {
            const extractedId = idMatch[1];
            console.log("✅ Location 헤더에서 ID 추출 성공:", extractedId);
            await alert("회의록이 생성되었습니다. AI 요약 생성 중입니다...");
            navigate(`/meeting/detail/${extractedId}`, {
              replace: true,
            });
            return;
          }
        }
      }

      const errorMessage =
        error?.response?.data?.errorMessage ||
        error?.message ||
        "회의록 생성에 실패했습니다. 다시 시도해주세요.";
      await alert(errorMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading && !templates.length) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f1f3f5]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0088FF]"></div>
      </div>
    );
  }

  return (
    <div className="bg-[#f1f3f5] h-screen w-full relative overflow-hidden">
      <div className="bg-[#f1f3f5] w-full max-w-[768px] mx-auto relative h-full flex flex-col">
        {/* Header - Toolbar */}
        <div className="flex items-center justify-between px-4 pt-4 pb-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2"
            disabled={isGenerating}
          >
            <ChevronLeft className="w-6 h-6 text-[#111]" />
          </button>
          <h1 className="text-[#111] text-[17px] font-semibold absolute left-1/2 -translate-x-1/2">
            회의록 양식 선택
          </h1>
          <div className="w-6"></div>
        </div>

        {/* 프로세스 모니터 모달 */}
        <STTProcessMonitor
          processState={processState}
          isVisible={showProcessMonitor}
          onClose={() => {
            // 폴링 완료 후에만 닫기 허용
            if (processState.polling.status === 'success' || processState.currentStep === null) {
              setShowProcessMonitor(false);
            }
          }}
        />

        {/* AI 생성 중 오버레이 */}
        {isGenerating && !showProcessMonitor && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
            <div className="bg-white rounded-2xl p-8 max-w-sm mx-4 text-center">
              <div className="mb-4 flex justify-center">
                <Loader2 className="w-16 h-16 text-[#0088FF] animate-spin" />
              </div>
              <h3 className="text-[18px] font-semibold text-gray-900 mb-2">
                AI 회의록 생성 중
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                음성 녹음을 분석하여 회록을 자동으로 생성하고 있습니다.
              </p>
              <div className="flex items-center justify-center gap-1">
                <div
                  className="w-2 h-2 bg-[#0088FF] rounded-full animate-bounce"
                  style={{ animationDelay: "0ms" }}
                ></div>
                <div
                  className="w-2 h-2 bg-[#0088FF] rounded-full animate-bounce"
                  style={{ animationDelay: "150ms" }}
                ></div>
                <div
                  className="w-2 h-2 bg-[#0088FF] rounded-full animate-bounce"
                  style={{ animationDelay: "300ms" }}
                ></div>
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-hidden px-4 pb-4 flex flex-col">
          {templates.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <FileText className="w-16 h-16 text-gray-300 mb-4" />
              <p className="text-gray-500 mb-2">등록된 양식이 없습니다</p>
              <p className="text-sm text-gray-400 mb-6">
                회의록 양식을 먼저 만들어주세요
              </p>
              <button
                onClick={() => navigate("/templates")}
                className="px-6 py-3 bg-[#0088FF] text-white rounded-lg hover:bg-[#0077DD] transition-colors"
              >
                양식 만들러 가기
              </button>
            </div>
          ) : (
            <>
              {/* Info */}
              <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-gray-700">
                  회록 생성에 사용할 양식을 선택해주세요. AI가 자동으로 회의록을
                  생성합니다.
                </p>
              </div>

              {/* Template List */}
              <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3">
                {templates.map((template) => {
                  const isSelected = selectedTemplateId === template.id;

                  return (
                    <div
                      key={template.id}
                      onClick={() =>
                        !isGenerating && setSelectedTemplateId(template.id)
                      }
                      className={`p-5 rounded-lg transition-all cursor-pointer border-2 ${
                        isSelected
                          ? "border-[#0088FF] bg-blue-50 shadow-md"
                          : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
                      } ${isGenerating ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`p-2 rounded-lg flex-shrink-0 ${
                            isSelected ? "bg-[#0088FF]" : "bg-gray-100"
                          }`}
                        >
                          <FileText
                            className={`w-5 h-5 ${
                              isSelected ? "text-white" : "text-gray-600"
                            }`}
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h3
                              className={`font-semibold text-[15px] ${
                                isSelected ? "text-[#0088FF]" : "text-gray-900"
                              }`}
                            >
                              {template.name}
                            </h3>
                            {template.isDefault && (
                              <span className="px-2 py-0.5 bg-indigo-100 text-indigo-600 rounded text-xs whitespace-nowrap">
                                기본
                              </span>
                            )}
                            {isSelected && (
                              <span className="px-2 py-0.5 bg-[#0088FF] text-white rounded text-xs whitespace-nowrap">
                                선택됨
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-gray-500 mb-1">
                            {template.departmentName ||
                             
                              "부서 미지정"}
                          </p>

                          <p className="text-xs text-gray-600 mb-2">
                            {template.description}
                          </p>

                          <div className="flex flex-wrap gap-1.5">
                            {/* 고정 섹션들 (use* 플래그 기반) */}
                            {template.useMeetingOverview && (
                              <span
                                className={`px-2 py-1 rounded text-xs whitespace-nowrap ${
                                  isSelected
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-gray-100 text-gray-600"
                                }`}
                              >
                                회의 개요
                              </span>
                            )}
                            {template.useParticipants && (
                              <span
                                className={`px-2 py-1 rounded text-xs whitespace-nowrap ${
                                  isSelected
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-gray-100 text-gray-600"
                                }`}
                              >
                                참석자
                              </span>
                            )}
                            {template.useSummary && (
                              <span
                                className={`px-2 py-1 rounded text-xs whitespace-nowrap ${
                                  isSelected
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-gray-100 text-gray-600"
                                }`}
                              >
                                주요 요약
                              </span>
                            )}
                            {template.useDecisions && (
                              <span
                                className={`px-2 py-1 rounded text-xs whitespace-nowrap ${
                                  isSelected
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-gray-100 text-gray-600"
                                }`}
                              >
                                결정 사항
                              </span>
                            )}
                            {template.useFutureSchedule && (
                              <span
                                className={`px-2 py-1 rounded text-xs whitespace-nowrap ${
                                  isSelected
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-gray-100 text-gray-600"
                                }`}
                              >
                                향후 일정
                              </span>
                            )}

                            {/* 커스텀 섹션들 (fieldsSchemaJson 기반) */}
                            {(template.fieldsSchemaJson || []).map(
                              (field, index) => (
                                <span
                                  key={`custom-${index}`}
                                  className={`px-2 py-1 rounded text-xs whitespace-nowrap ${
                                    isSelected
                                      ? "bg-blue-100 text-blue-700"
                                      : "bg-gray-100 text-gray-600"
                                  }`}
                                >
                                  {field.name}
                                </span>
                              )
                            )}
                          </div>
                        </div>

                        {/* Radio Button */}
                        <div className="flex-shrink-0 flex items-center">
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                              isSelected
                                ? "border-[#0088FF] bg-[#0088FF]"
                                : "border-gray-300 bg-white"
                            }`}
                          >
                            {isSelected && (
                              <div className="w-2.5 h-2.5 rounded-full bg-white" />
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bottom Action Buttons */}
              {!showProcessMonitor && (
                <div className="mt-4 pt-4 border-t border-gray-200 space-y-2">
                  {/* 📤 Upload Audio Button - Same flow as file upload */}
                  {audioBlob && (
                    <button
                      onClick={handleUploadAudio}
                      disabled={!selectedTemplateId || isGenerating}
                      className={`w-full py-4 rounded-lg font-semibold text-white flex items-center justify-center gap-2 transition-colors ${
                        selectedTemplateId && !isGenerating
                          ? "bg-green-500 hover:bg-green-600"
                          : "bg-gray-300 cursor-not-allowed"
                      }`}
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          오디오 업로드 및 처리 중...
                        </>
                      ) : (
                        <>📤 오디오 업로드 (백엔드 STT)</>
                      )}
                    </button>
                  )}

                  {/* 🧪 TEST BUTTON - Direct AI call */}
                  <button
                    onClick={handleGenerateMeetingTest}
                    disabled={!selectedTemplateId || isGenerating}
                    className={`w-full py-3 rounded-lg font-semibold text-white flex items-center justify-center gap-2 transition-colors ${
                      selectedTemplateId && !isGenerating
                        ? "bg-purple-500 hover:bg-purple-600"
                        : "bg-gray-300 cursor-not-allowed"
                    }`}
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        AI 테스트 중...
                      </>
                    ) : (
                      <>🧪 AI 직접 호출 테스트</>
                    )}
                  </button>

                  {/* Original button - Uses WebSocket transcript */}
                  {sessionId && (
                    <button
                      onClick={handleGenerateMeeting}
                      disabled={!selectedTemplateId || isGenerating}
                      className={`w-full py-4 rounded-lg font-semibold text-white flex items-center justify-center gap-2 transition-colors ${
                        selectedTemplateId && !isGenerating
                          ? "bg-[#0088FF] hover:bg-[#0077DD]"
                          : "bg-gray-300 cursor-not-allowed"
                      }`}
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          AI 회록 생성 중...
                        </>
                      ) : (
                        <>AI 회의록 생성 (WebSocket)</>
                      )}
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
