import { useReducer, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import {
  Mail,
  CheckCircle,
  ChevronLeft,
  Clock,
  Lock,
  Eye,
  EyeOff,
  Check,
  ChevronRight,
  FileText,
} from "lucide-react";
import {
  useSendVerificationCode,
  useVerifyEmail,
  useSignup,
} from "../../../hooks/auth/useSignup";
import { alert } from "../../../utils/alertService";
import { validatePasswordDetailed } from "../../../utils/formValidation";
import { ImageWithFallback } from "../../../components/figma/ImageWithFallback";
import { useState } from "react";

// Types
type Step = "terms" | "email" | "verification" | "password" | "complete";

interface SignupState {
  step: Step;
  email: string;
  timeLeft: number;
  terms: boolean;
  privacy: boolean;
  age: boolean;
  marketing: boolean;
}

type SignupAction =
  | { type: "SET_EMAIL"; email: string }
  | {
      type: "GO_TO_EMAIL";
      agreements: { terms: boolean; privacy: boolean; marketing: boolean };
    }
  | { type: "GO_TO_VERIFICATION" }
  | { type: "GO_TO_PASSWORD" }
  | { type: "GO_TO_COMPLETE" }
  | { type: "TICK_TIMER" }
  | { type: "RESET_TIMER" }
  | { type: "TIMEOUT" };

// Initial state
const initialState: SignupState = {
  step: "terms",
  email: "",
  timeLeft: 600, // 10분 = 600초
  terms: false,
  privacy: false,
  age: false,
  marketing: false,
};

// Reducer
function signupReducer(state: SignupState, action: SignupAction): SignupState {
  switch (action.type) {
    case "SET_EMAIL":
      return { ...state, email: action.email };

    case "GO_TO_EMAIL":
      return {
        ...state,
        step: "email",
        terms: action.agreements.terms,
        privacy: action.agreements.privacy,
        marketing: action.agreements.marketing,
        age: true,
      };

    case "GO_TO_VERIFICATION":
      return { ...state, step: "verification", timeLeft: 600 };

    case "GO_TO_PASSWORD":
      return { ...state, step: "password" };

    case "GO_TO_COMPLETE":
      return { ...state, step: "complete" };

    case "TICK_TIMER":
      return { ...state, timeLeft: Math.max(0, state.timeLeft - 1) };

    case "RESET_TIMER":
      return { ...state, timeLeft: 600 };

    case "TIMEOUT":
      return { ...initialState };

    default:
      return state;
  }
}

// Utility functions
const formatTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes}:${secs.toString().padStart(2, "0")}`;
};

// Form types
interface EmailFormData {
  email: string;
}

interface VerificationFormData {
  code: string;
}

interface PasswordFormData {
  password: string;
  confirmPassword: string;
}

export default function SignupPage() {
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(signupReducer, initialState);
  const [showPassword, setShowPassword] = useState(false);

  // 약관 동의 상태
  const [agreements, setAgreements] = useState({
    all: false,
    terms: false,
    privacy: false,
    marketing: false,
  });

  const { mutate: sendCode, isPending: isSendingCode } =
    useSendVerificationCode();
  const { mutate: verifyCode, isPending: isVerifying } = useVerifyEmail();
  const { mutate: signup, isPending: isSigningUp } = useSignup();

  // Email form
  const emailForm = useForm<EmailFormData>({
    defaultValues: { email: "" },
  });

  // Verification form
  const verificationForm = useForm<VerificationFormData>({
    defaultValues: { code: "" },
  });

  // Password form
  const passwordForm = useForm<PasswordFormData>({
    defaultValues: { password: "", confirmPassword: "" },
  });

  // Watch form values
  const emailValue = emailForm.watch("email");
  const codeValue = verificationForm.watch("code");
  const passwordValue = passwordForm.watch("password");
  const confirmPasswordValue = passwordForm.watch("confirmPassword");

  // Password strength
  const passwordStrength = validatePasswordDetailed(passwordValue || "");

  // Timer logic
  useEffect(() => {
    if (state.step !== "verification") return;

    if (state.timeLeft === 0) {
      alert("인증 시간이 초과되었습니다. 다시 시도해주요.").then(() => {
        dispatch({ type: "TIMEOUT" });
      });
      return;
    }

    const timer = setInterval(() => {
      dispatch({ type: "TICK_TIMER" });
    }, 1000);

    return () => clearInterval(timer);
  }, [state.step, state.timeLeft]);

  const handleEmailSubmit = emailForm.handleSubmit((data) => {
    dispatch({ type: "SET_EMAIL", email: data.email });
    sendCode(data.email, {
      onSuccess: async () => {
        dispatch({ type: "GO_TO_VERIFICATION" });
        dispatch({ type: "RESET_TIMER" });
        await alert("인증번호가 이메일로 발송되었습니다.");
      },
      onError: async () => {
        await alert("인증번호 전송에 실패했습니다.");
      },
    });
  });

  const handleVerificationSubmit = verificationForm.handleSubmit(
    async (data) => {
      if (state.timeLeft === 0) {
        await alert("인증 시간이 만료되었습니다. 다시 시도해주세요.");
        dispatch({ type: "TIMEOUT" });
        return;
      }

      // 백엔드 API 호출하여 인증번호 확인
      verifyCode(
        { email: state.email, code: data.code },
        {
          onSuccess: async (isVerified) => {
            if (isVerified) {
              await alert("인증되었습니다.");
              dispatch({ type: "GO_TO_PASSWORD" });
            } else {
              await alert("인증번호가 일치하지 않습니다.");
            }
          },
          onError: async (error: any) => {
            console.error("❌ 이메일 인증 에러:", error);
            const errorMessage =
              error?.response?.data?.message ||
              error?.response?.data?.errorMessage ||
              "인증번호 확인에 실패했습니다.";
            await alert(errorMessage);
          },
        }
      );
    }
  );

  // 약관 전체 동의 핸들러
  const handleAllAgreementsChange = (checked: boolean) => {
    setAgreements({
      all: checked,
      terms: checked,
      privacy: checked,
      marketing: checked,
    });
  };

  // 개별 약관 동의 핸들러
  const handleAgreementChange = (
    key: "terms" | "privacy" | "marketing",
    checked: boolean
  ) => {
    const newAgreements = { ...agreements, [key]: checked };
    newAgreements.all =
      newAgreements.terms && newAgreements.privacy && newAgreements.marketing;
    setAgreements(newAgreements);
  };

  // 약관 동의 제출 핸들러
  const handleTermsSubmit = async () => {
    if (!agreements.terms || !agreements.privacy) {
      await alert("필수 약관에 동의해주세요.");
      return;
    }
    dispatch({
      type: "GO_TO_EMAIL",
      agreements: {
        terms: agreements.terms,
        privacy: agreements.privacy,
        marketing: agreements.marketing,
      },
    });
  };

  const handlePasswordSubmit = passwordForm.handleSubmit((data) => {
    if (!passwordStrength.isValid) {
      alert("비밀번호는 8자 이상, 영문, 숫자, 특수문자를 포함해야 합니다.");
      return;
    }

    if (data.password !== data.confirmPassword) {
      alert("비밀번호가 일치하지 않습니다.");
      return;
    }

    const signupData = {
      email: state.email,
      password: data.password,
      name: "테스사용자", // 실제로는 폼에서 입력받아야 함
      termsOfService: state.terms,
      privacyPolicy: state.privacy,
      over14: state.age,
      marketingOptIn: state.marketing,
    };

    console.log("🚀 회원가입 요청 데이터:", signupData);

    signup(signupData, {
      onSuccess: (response) => {
        console.log("✅ 회원가입 성공:", response);
        dispatch({ type: "GO_TO_COMPLETE" });
      },
      onError: async (error: any) => {
        console.error("❌ 회원가입 에러 전체:", error);
        console.error("❌ 에러 응답:", error?.response);
        console.error("❌ 에러 데이터:", error?.response?.data);

        const errorMessage =
          error?.response?.data?.message ||
          error?.response?.data?.errorMessage ||
          error?.message ||
          "회원가입에 실패했습니다.";

        await alert(`회원가입 실패: ${errorMessage}`);
      },
    });
  });

  const handleResendCode = async () => {
    dispatch({ type: "RESET_TIMER" });
    verificationForm.reset();
    await alert("인증번호가 재발송되었습니다.");
  };

  const handleComplete = () => {
    navigate("/login");
  };

  return (
    <div className="bg-[#F1F3F5] min-h-screen flex items-center justify-center px-5 py-8">
      <div className="w-full max-w-[360px] flex flex-col">
        {/* Header */}
        <div className="mb-8">
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="flex items-center text-[#111] mb-6 hover:text-brand-primary transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
            <span className="text-[15px] font-medium">뒤로 가기</span>
          </button>

          <div className="flex justify-center mb-6">
            <ImageWithFallback
              src="figma:asset/219813deda7d218c030e490612865690a2081f47.png"
              alt="Core Meet Logo"
              className="w-[200px] h-auto object-contain"
            />
          </div>

          <h1 className="text-[24px] font-semibold text-[#111] text-center mb-2">
            회원가입
          </h1>
          <p className="text-[14px] text-[#6b7280] text-center">
            {state.step === "terms" && "Core Meet에 오신 을 환영합니다"}
            {state.step === "email" && "이메일 주소를 입력하세요"}
            {state.step === "verification" &&
              "이메일로 받은 인증번호를 입력하세요"}
            {state.step === "password" && "안전한 비밀번호를 설정하세요"}
            {state.step === "complete" && ""}
          </p>
        </div>

        {/* Step Indicator */}
        {state.step !== "complete" && (
          <div className="grid grid-cols-[auto_1fr_auto_1fr_auto_1fr_auto] items-center gap-2 mb-8">
            {/* Step 1: 약관 */}
            <div className="flex items-center gap-2">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-semibold transition-colors ${
                  state.step === "terms"
                    ? "bg-brand-primary text-white"
                    : "bg-success text-white"
                }`}
              >
                1
              </div>
            </div>

            <div
              className={`h-[2px] transition-colors ${
                state.step === "email" ||
                state.step === "verification" ||
                state.step === "password"
                  ? "bg-success"
                  : "bg-[#e9ecef]"
              }`}
            />

            {/* Step 2: 이메일 */}
            <div className="flex items-center gap-2">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-semibold transition-colors ${
                  state.step === "email"
                    ? "bg-brand-primary text-white"
                    : state.step === "verification" || state.step === "password"
                      ? "bg-success text-white"
                      : "bg-[#e9ecef] text-[#adb5bd]"
                }`}
              >
                2
              </div>
            </div>

            <div
              className={`h-[2px] transition-colors ${
                state.step === "verification" || state.step === "password"
                  ? "bg-success"
                  : "bg-[#e9ecef]"
              }`}
            />

            {/* Step 3: 인증 */}
            <div className="flex items-center gap-2">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-semibold transition-colors ${
                  state.step === "verification"
                    ? "bg-brand-primary text-white"
                    : state.step === "password"
                      ? "bg-success text-white"
                      : "bg-[#e9ecef] text-[#adb5bd]"
                }`}
              >
                3
              </div>
            </div>

            <div
              className={`h-[2px] transition-colors ${
                state.step === "password" ? "bg-success" : "bg-[#e9ecef]"
              }`}
            />

            {/* Step 4: 비밀번호 */}
            <div className="flex items-center gap-2">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-semibold transition-colors ${
                  state.step === "password"
                    ? "bg-brand-primary text-white"
                    : "bg-[#e9ecef] text-[#adb5bd]"
                }`}
              >
                4
              </div>
            </div>
          </div>
        )}

        {/* Step 1: 약관 동의 */}
        {state.step === "terms" && (
          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-[16px] p-6 border border-[#e9ecef]">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-brand-primary-light mx-auto mb-4">
                <FileText className="w-8 h-8 text-brand-primary" />
              </div>

              <h2 className="text-[20px] font-semibold text-[#111] text-center mb-4">
                이용약관 확인
              </h2>

              <p className="text-[14px] text-[#6b7280] text-center mb-6">
                Core Meet의 이용약관과 개인정보 처리방침을 확인하고
                동의해주세요.
              </p>
            </div>

            <div className="flex flex-col gap-3 bg-white rounded-[16px] p-5 border border-[#e9ecef]">
              <div className="flex items-center gap-3 pb-3 border-b border-[#e9ecef]">
                <input
                  type="checkbox"
                  id="all-agreements"
                  checked={agreements.all}
                  onChange={(e) => handleAllAgreementsChange(e.target.checked)}
                  className="w-5 h-5 text-brand-primary focus:ring-brand-primary focus:ring-2 rounded cursor-pointer"
                />
                <label
                  htmlFor="all-agreements"
                  className="text-[15px] font-semibold text-[#111] cursor-pointer flex-1"
                >
                  모든 약관에 동의합니다
                </label>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="terms-agreement"
                  checked={agreements.terms}
                  onChange={(e) =>
                    handleAgreementChange("terms", e.target.checked)
                  }
                  className="w-4 h-4 text-brand-primary focus:ring-brand-primary focus:ring-2 rounded cursor-pointer"
                />
                <label
                  htmlFor="terms-agreement"
                  className="text-[14px] text-[#374151] cursor-pointer flex-1"
                >
                  <span className="font-medium">이용약관</span> 동의{" "}
                  <span className="text-error">(필수)</span>
                </label>
                <button
                  type="button"
                  className="text-[12px] text-[#6b7280] underline hover:text-brand-primary transition-colors"
                >
                  보기
                </button>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="privacy-agreement"
                  checked={agreements.privacy}
                  onChange={(e) =>
                    handleAgreementChange("privacy", e.target.checked)
                  }
                  className="w-4 h-4 text-brand-primary focus:ring-brand-primary focus:ring-2 rounded cursor-pointer"
                />
                <label
                  htmlFor="privacy-agreement"
                  className="text-[14px] text-[#374151] cursor-pointer flex-1"
                >
                  <span className="font-medium">개인정보 처리방침</span> 동의{" "}
                  <span className="text-error">(필수)</span>
                </label>
                <button
                  type="button"
                  className="text-[12px] text-[#6b7280] underline hover:text-brand-primary transition-colors"
                >
                  보기
                </button>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="marketing-agreement"
                  checked={agreements.marketing}
                  onChange={(e) =>
                    handleAgreementChange("marketing", e.target.checked)
                  }
                  className="w-4 h-4 text-brand-primary focus:ring-brand-primary focus:ring-2 rounded cursor-pointer"
                />
                <label
                  htmlFor="marketing-agreement"
                  className="text-[14px] text-[#374151] cursor-pointer flex-1"
                >
                  <span className="font-medium">마케팅 정보 수신</span> 동의{" "}
                  <span className="text-[#6b7280]">(선택)</span>
                </label>
                <button
                  type="button"
                  className="text-[12px] text-[#6b7280] underline hover:text-brand-primary transition-colors"
                >
                  보기
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTermsSubmit}
              disabled={!agreements.terms || !agreements.privacy}
              className={`w-full h-[50px] rounded-[16px] text-[15px] font-semibold transition-colors ${
                agreements.terms && agreements.privacy
                  ? "bg-brand-primary text-white hover:bg-brand-primary-hover"
                  : "bg-[#e9ecef] text-[#adb5bd] cursor-not-allowed"
              }`}
            >
              다음 단계로 이동
            </button>
          </div>
        )}

        {/* Step 2: 이메일 입력 */}
        {state.step === "email" && (
          <form onSubmit={handleEmailSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-[13px] font-medium text-[#374151] mb-2">
                이메일 주소
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#adb5bd]" />
                <input
                  type="email"
                  autoComplete="off"
                  {...emailForm.register("email", { required: true })}
                  placeholder="example@email.com"
                  className="w-full h-[50px] pl-12 pr-4 rounded-[16px] border border-[#e9ecef] text-[14px] text-foreground placeholder:text-[#adb5bd] focus:border-brand-primary focus:outline-none transition-colors bg-white focus:bg-white [&:-webkit-autofill]:bg-white [&:-webkit-autofill]:shadow-[0_0_0_1000px_white_inset]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!emailValue || isSendingCode}
              className={`w-full h-[50px] rounded-[16px] mt-2 text-[15px] font-semibold transition-colors ${
                emailValue && !isSendingCode
                  ? "bg-brand-primary text-white hover:bg-brand-primary-hover"
                  : "bg-[#e9ecef] text-[#adb5bd] cursor-not-allowed"
              }`}
            >
              {isSendingCode ? "전송 중..." : "인증번호 받기"}
            </button>
          </form>
        )}

        {/* Step 3: 인증번호 입력 */}
        {state.step === "verification" && (
          <div className="flex flex-col gap-4">
            {/* 타이머 표시 */}
            <div
              className={`flex items-center justify-center gap-2 p-3 rounded-[12px] ${
                state.timeLeft < 60
                  ? "bg-error-light"
                  : "bg-brand-primary-light"
              }`}
            >
              <Clock
                className={`w-5 h-5 ${state.timeLeft < 60 ? "text-error" : "text-brand-primary"}`}
              />
              <span
                className={`text-[15px] font-semibold ${
                  state.timeLeft < 60 ? "text-error" : "text-brand-primary"
                }`}
              >
                남은 시간: {formatTime(state.timeLeft)}
              </span>
            </div>

            <form
              onSubmit={handleVerificationSubmit}
              className="flex flex-col gap-4"
            >
              <div>
                <label className="block text-[13px] font-medium text-[#374151] mb-2">
                  인증번호
                </label>
                <p className="text-[12px] text-[#6b7280] mb-2">
                  {state.email}로 발송된 인증번호를 입력하세요
                </p>
                <input
                  type="text"
                  autoComplete="off"
                  {...verificationForm.register("code", { required: true })}
                  placeholder="6자리 인증번"
                  maxLength={6}
                  className="w-full h-[50px] px-4 rounded-[16px] border border-[#e9ecef] text-[14px] text-center tracking-widest text-foreground placeholder:text-[#adb5bd] focus:border-brand-primary focus:outline-none transition-colors bg-white focus:bg-white [&:-webkit-autofill]:bg-white [&:-webkit-autofill]:shadow-[0_0_0_1000px_white_inset]"
                />
              </div>

              <button
                type="submit"
                disabled={!codeValue || isVerifying || state.timeLeft === 0}
                className={`w-full h-[50px] rounded-[16px] text-[15px] font-semibold transition-colors ${
                  codeValue && !isVerifying && state.timeLeft > 0
                    ? "bg-brand-primary text-white hover:bg-brand-primary-hover"
                    : "bg-[#e9ecef] text-[#adb5bd] cursor-not-allowed"
                }`}
              >
                {isVerifying ? "확인 중..." : "인증번호 확인"}
              </button>
            </form>

            <button
              type="button"
              onClick={handleResendCode}
              className="text-[14px] text-brand-primary hover:text-brand-primary-hover transition-colors text-center font-medium"
            >
              인증번호 재발송
            </button>
          </div>
        )}

        {/* Step 4: 비밀번호 입력 */}
        {state.step === "password" && (
          <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-[13px] font-medium text-[#374151] mb-2">
                비밀번호
              </label>
              <p className="text-[12px] text-[#6b7280] mb-2">
                영문, 숫자, 특수문자를 포함하여 8자 이상 입력하세요
              </p>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#adb5bd]" />
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="off"
                  {...passwordForm.register("password", { required: true })}
                  placeholder="비밀번호 입력"
                  className="w-full h-[50px] pl-12 pr-12 rounded-[16px] border border-[#e9ecef] text-[14px] text-foreground placeholder:text-[#adb5bd] focus:border-brand-primary focus:outline-none transition-colors bg-white focus:bg-white [&:-webkit-autofill]:bg-white [&:-webkit-autofill]:shadow-[0_0_0_1000px_white_inset]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#adb5bd] hover:text-[#6b7280] transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>

              {/* 비밀번호 강도 표시 */}
              {passwordValue && (
                <div className="mt-3 space-y-2">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          level <= (passwordStrength.score || 0)
                            ? passwordStrength.score === 4
                              ? "bg-success"
                              : passwordStrength.score === 3
                                ? "bg-warning"
                                : "bg-error"
                            : "bg-[#e9ecef]"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-[12px]">
                      <span
                        className={
                          passwordStrength.hasMinLength
                            ? "text-success"
                            : "text-[#adb5bd]"
                        }
                      >
                        {passwordStrength.hasMinLength ? "✓" : "○"} 8자 이상
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[12px]">
                      <span
                        className={
                          passwordStrength.hasLetter
                            ? "text-success"
                            : "text-[#adb5bd]"
                        }
                      >
                        {passwordStrength.hasLetter ? "✓" : "○"} 영문 포함
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[12px]">
                      <span
                        className={
                          passwordStrength.hasNumber
                            ? "text-success"
                            : "text-[#adb5bd]"
                        }
                      >
                        {passwordStrength.hasNumber ? "✓" : "○"} 숫자 포함
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[12px]">
                      <span
                        className={
                          passwordStrength.hasSpecialChar
                            ? "text-success"
                            : "text-[#adb5bd]"
                        }
                      >
                        {passwordStrength.hasSpecialChar ? "✓" : "○"} 특수문자
                        포함
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#374151] mb-2">
                비밀번호 확인
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#adb5bd]" />
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="off"
                  {...passwordForm.register("confirmPassword", {
                    required: true,
                  })}
                  placeholder="비밀번호 확인"
                  className="w-full h-[50px] pl-12 pr-12 rounded-[16px] border border-[#e9ecef] text-[14px] text-foreground placeholder:text-[#adb5bd] focus:border-brand-primary focus:outline-none transition-colors bg-white focus:bg-white [&:-webkit-autofill]:bg-white [&:-webkit-autofill]:shadow-[0_0_0_1000px_white_inset]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#adb5bd] hover:text-[#6b7280] transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              {/* 비밀번호 일치 여부 표시 */}
              {confirmPasswordValue && (
                <div className="mt-2">
                  <div className="flex items-center gap-2 text-[12px]">
                    <span
                      className={
                        passwordValue === confirmPasswordValue
                          ? "text-success"
                          : "text-error"
                      }
                    >
                      {passwordValue === confirmPasswordValue
                        ? "✓ 비밀번호가 일치합니다"
                        : "✗ 비밀번호가 일치하지 않습니다"}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={
                isSigningUp ||
                !passwordStrength.isValid ||
                passwordValue !== confirmPasswordValue
              }
              className={`w-full h-[50px] rounded-[16px] mt-2 text-[15px] font-semibold transition-colors ${
                !isSigningUp &&
                passwordStrength.isValid &&
                passwordValue === confirmPasswordValue
                  ? "bg-brand-primary text-white hover:bg-brand-primary-hover"
                  : "bg-[#e9ecef] text-[#adb5bd] cursor-not-allowed"
              }`}
            >
              {isSigningUp ? "가입 중..." : "회원가입 완료"}
            </button>
          </form>
        )}

        {/* Step 5: 완료 */}
        {state.step === "complete" && (
          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-[16px] p-6 border border-[#e9ecef]">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-success-light mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-success" />
              </div>

              <h2 className="text-[20px] font-semibold text-[#111] text-center mb-2">
                회원가입 완료!
              </h2>

              <p className="text-[14px] text-[#6b7280] text-center mb-4">
                회원가입이 완료되었습니다.
                <br />
                로그인하여 Core Meet을 시작하세요.
              </p>

              <div className="bg-brand-primary-light rounded-[12px] p-4 border border-brand-primary">
                <p className="text-[13px] text-brand-primary text-center font-medium">
                  📧 {state.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleComplete}
              className="w-full h-[50px] rounded-[16px] bg-brand-primary text-white text-[15px] font-semibold hover:bg-brand-primary-hover transition-colors"
            >
              로그인 페이지로 이동
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
