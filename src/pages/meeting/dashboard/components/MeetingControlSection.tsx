import { useReducer } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import {
  Mic,
  Square,
  Calendar,
  Send,
  Clock,
  Users,
  Video,
  Play,
  Upload,
  FileAudio,
} from "lucide-react";
import { useMeetingRecording } from "../../../../hooks/meetings/useMeetingRecording";
import { alert } from "../../../../utils/alertService";
import {
  futureDateValidation,
  timeValidation,
  endTimeValidation,
} from "../../../../utils/formValidation";

// State types
interface ProcessStep {
  id: string;
  label: string;
  completed: boolean;
}

interface Schedule {
  date: string;
  startTime: string;
  endTime: string;
}

interface MeetingControlState {
  showScheduleForm: boolean;
  showFileUpload: boolean;
  schedule: Schedule;
  uploadedFile: File | null;
  isProcessing: boolean;
  steps: ProcessStep[];
}

type MeetingControlAction =
  | { type: "TOGGLE_SCHEDULE_FORM" }
  | { type: "TOGGLE_FILE_UPLOAD" }
  | { type: "SET_SCHEDULE_FIELD"; field: keyof Schedule; value: string }
  | { type: "SUBMIT_SCHEDULE" }
  | { type: "CANCEL_SCHEDULE" }
  | { type: "SET_FILE"; file: File | null }
  | { type: "REMOVE_FILE" }
  | { type: "START_PROCESSING" }
  | { type: "STOP_PROCESSING" }
  | { type: "COMPLETE_STEP"; stepId: string }
  | { type: "RESET" };

// Initial state
const initialState: MeetingControlState = {
  showScheduleForm: false,
  showFileUpload: false,
  schedule: {
    date: "",
    startTime: "",
    endTime: "",
  },
  uploadedFile: null,
  isProcessing: false,
  steps: [
    { id: "title", label: "제목 생성", completed: false },
    { id: "datetime", label: "날짜 및 시간 입력", completed: false },
    { id: "participants", label: "참석자 입력", completed: false },
    { id: "stt", label: "STT 변환", completed: false },
    { id: "summary", label: "요약 생성", completed: false },
    { id: "minutes", label: "회의록 생성", completed: false },
    { id: "schedule", label: "일정 생성", completed: false },
  ],
};

// Reducer
function meetingControlReducer(
  state: MeetingControlState,
  action: MeetingControlAction
): MeetingControlState {
  switch (action.type) {
    case "TOGGLE_SCHEDULE_FORM":
      return {
        ...state,
        showScheduleForm: !state.showScheduleForm,
        showFileUpload: false,
      };

    case "TOGGLE_FILE_UPLOAD":
      return {
        ...state,
        showFileUpload: !state.showFileUpload,
        showScheduleForm: false,
      };

    case "SET_SCHEDULE_FIELD":
      return {
        ...state,
        schedule: {
          ...state.schedule,
          [action.field]: action.value,
        },
      };

    case "SUBMIT_SCHEDULE":
      return {
        ...state,
        showScheduleForm: false,
        schedule: {
          date: "",
          startTime: "",
          endTime: "",
        },
      };

    case "CANCEL_SCHEDULE":
      return {
        ...state,
        showScheduleForm: false,
        schedule: {
          date: "",
          startTime: "",
          endTime: "",
        },
      };

    case "SET_FILE":
      return {
        ...state,
        uploadedFile: action.file,
        showFileUpload: false,
      };

    case "REMOVE_FILE":
      return {
        ...state,
        uploadedFile: null,
      };

    case "START_PROCESSING":
      return {
        ...state,
        isProcessing: true,
      };

    case "STOP_PROCESSING":
      return {
        ...state,
        isProcessing: false,
      };

    case "COMPLETE_STEP":
      return {
        ...state,
        steps: state.steps.map((step) =>
          step.id === action.stepId ? { ...step, completed: true } : step
        ),
      };

    case "RESET":
      return initialState;

    default:
      return state;
  }
}

// Component Props
interface MeetingControlSectionProps {
  isRecording: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onGenerateMinutes?: () => void;
}

export function MeetingControlSection({
  isRecording,
  onStartRecording,
  onStopRecording,
  onGenerateMinutes,
}: MeetingControlSectionProps) {
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(meetingControlReducer, initialState);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Schedule>();

  const handleStartRecording = () => {
    navigate("/recording");
    onStartRecording();
  };

  const handleSubmitSchedule = async () => {
    const { date, startTime, endTime } = state.schedule;

    if (date && startTime && endTime) {
      await alert(
        `회의가 예약되었습니다:\n날짜: ${date}\n시작: ${startTime}\n종료: ${endTime}`
      );
      dispatch({ type: "SUBMIT_SCHEDULE" });
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      dispatch({ type: "SET_FILE", file });
    }
  };

  return (
    <div className="bg-card rounded-xl shadow-lg p-6 w-full flex flex-col h-full">
      <h2 className="text-brand-primary flex items-center gap-2 mb-6">
        <Video className="w-8 h-8" />
        회의 진행
      </h2>

      {/* Start/Stop Recording */}
      <div className="space-y-4 mb-6 pb-6 border-b border-neutral-200 flex-shrink-0">
        {!isRecording ? (
          <button
            onClick={handleStartRecording}
            className="w-full flex items-center justify-center gap-2 px-6 py-8 bg-success text-white rounded-lg hover:bg-success-dark transition-colors"
          >
            <Play className="w-8 h-8" />
            <span className="text-xl">회의 시작</span>
          </button>
        ) : (
          <button
            onClick={onStopRecording}
            className="w-full flex items-center justify-center gap-2 px-6 py-8 bg-error text-white rounded-lg hover:bg-error-dark transition-colors animate-pulse"
          >
            <Square className="w-8 h-8" />
            <span className="text-xl">회의 종료</span>
          </button>
        )}

        {isRecording && (
          <div className="bg-error-light border border-error rounded-lg p-4 text-center">
            <div className="flex items-center justify-center gap-2 text-error">
              <div className="w-3 h-3 bg-error rounded-full animate-pulse"></div>
              <span>녹음 중...</span>
            </div>
            <p className="text-neutral-600 mt-2">
              실시간으로 음성을 텍스트로 변환하고 있습니다
            </p>
          </div>
        )}
      </div>

      {/* Schedule Meeting */}
      <div className="pb-6 border-b border-neutral-200 mb-6 hidden lg:block flex-shrink-0">
        <button
          onClick={() => dispatch({ type: "TOGGLE_SCHEDULE_FORM" })}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-info text-white rounded-lg hover:bg-info-dark transition-colors"
        >
          <Calendar className="w-5 h-5" />
          회의 예약
        </button>

        {state.showScheduleForm && (
          <div className="mt-3 p-3 bg-neutral-50 rounded-lg space-y-2">
            <div>
              <label className="block text-neutral-700 mb-1">날짜</label>
              <input
                type="date"
                value={state.schedule.date}
                onChange={(e) =>
                  dispatch({
                    type: "SET_SCHEDULE_FIELD",
                    field: "date",
                    value: e.target.value,
                  })
                }
                className="w-full px-2 py-1 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-neutral-700 mb-1">시작 시간</label>
              <input
                type="time"
                value={state.schedule.startTime}
                onChange={(e) =>
                  dispatch({
                    type: "SET_SCHEDULE_FIELD",
                    field: "startTime",
                    value: e.target.value,
                  })
                }
                className="w-full px-2 py-1 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-neutral-700 mb-1">종료 시간</label>
              <input
                type="time"
                value={state.schedule.endTime}
                onChange={(e) =>
                  dispatch({
                    type: "SET_SCHEDULE_FIELD",
                    field: "endTime",
                    value: e.target.value,
                  })
                }
                className="w-full px-2 py-1 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleSubmitSchedule}
                className="flex-1 bg-brand-primary text-white py-2 rounded-lg hover:bg-brand-primary-hover transition-colors"
              >
                예약 확정
              </button>
              <button
                onClick={() => dispatch({ type: "CANCEL_SCHEDULE" })}
                className="px-4 py-2 bg-neutral-200 text-neutral-700 rounded-lg hover:bg-neutral-300 transition-colors"
              >
                취소
              </button>
            </div>
          </div>
        )}
      </div>

      {/* File Upload */}
      <div className="pb-6 border-b border-neutral-200 mb-6 hidden lg:block flex-shrink-0">
        <button
          onClick={() => dispatch({ type: "TOGGLE_FILE_UPLOAD" })}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-info text-white rounded-lg hover:bg-info-dark transition-colors"
        >
          <Upload className="w-5 h-5" />
          파일 업로드
        </button>

        {state.showFileUpload && (
          <div className="mt-3 p-3 bg-neutral-50 rounded-lg space-y-2">
            <div>
              <label className="block text-neutral-700 mb-1">
                오디오 파일 선택
              </label>
              <input
                type="file"
                accept="audio/*"
                onChange={handleFileUpload}
                className="w-full px-2 py-1 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
              />
            </div>

            {state.uploadedFile && (
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <FileAudio className="w-5 h-5 mr-2" />
                  <span className="text-neutral-700">
                    {state.uploadedFile.name}
                  </span>
                </div>
                <button
                  onClick={() => dispatch({ type: "REMOVE_FILE" })}
                  className="text-error hover:text-error-dark"
                >
                  삭제
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Process Steps */}
      <div className="p-4 bg-info-light border border-info rounded-lg">
        <h3 className="text-info-dark mb-2">📌 안내사항</h3>
        <ul className="text-info space-y-1">
          <li>• 회의 시작 버튼을 누르면 녹음이 시작됩니다</li>
          <li>• 실시간으로 STT 변환이 진행됩니다</li>
          <li>• 화자가 자동으로 구분됩니다</li>
          <li>• 일정 관련 내용은 자동 추출됩니다</li>
          <li>• 녹음 파일은 30일간 보관됩니다</li>
        </ul>
      </div>
    </div>
  );
}
