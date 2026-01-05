import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useLogin } from "../../../hooks/auth/useLogin";
import { useAppDispatch } from "../../../store/hooks";
import { setUser } from "../../../store/slices/userSlice";
import { alert } from "../../../utils/alertService";
import svgPaths from "../../../imports/svg-84z6a57o71";
import { ImageWithFallback } from "../../../components/figma/ImageWithFallback";

// Google logo as fallback SVG component
function GoogleLogo() {
  return (
    <svg className="w-[26px] h-[26px]" viewBox="0 0 48 48" fill="none">
      <path
        d="M47.532 24.5528C47.532 22.9214 47.3997 21.2811 47.1175 19.6761H24.48V28.9181H37.4434C36.9055 31.8988 35.177 34.5356 32.6461 36.2111V42.2078H40.3801C44.9217 38.0278 47.532 31.8547 47.532 24.5528Z"
        fill="#4285F4"
      />
      <path
        d="M24.48 48.0016C30.9529 48.0016 36.4116 45.8764 40.3888 42.2078L32.6549 36.2111C30.5031 37.675 27.7252 38.5039 24.4888 38.5039C18.2275 38.5039 12.9187 34.2798 11.0139 28.6006H3.03296V34.7825C7.10718 42.8868 15.4056 48.0016 24.48 48.0016Z"
        fill="#34A853"
      />
      <path
        d="M11.0051 28.6006C9.99973 25.6199 9.99973 22.3922 11.0051 19.4115V13.2296H3.03298C-0.371021 20.0112 -0.371021 28.0009 3.03298 34.7825L11.0051 28.6006Z"
        fill="#FBBC04"
      />
      <path
        d="M24.48 9.49932C27.9016 9.44641 31.2086 10.7339 33.6866 13.0973L40.5387 6.24523C36.2 2.17101 30.4414 -0.068932 24.48 0.00161733C15.4055 0.00161733 7.10718 5.11644 3.03296 13.2296L11.005 19.4115C12.901 13.7235 18.2187 9.49932 24.48 9.49932Z"
        fill="#EA4335"
      />
    </svg>
  );
}

interface LoginFormData {
  email: string;
  password: string;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { mutate: login, isPending } = useLogin();

  // Watch form values to enable/disable button
  const email = watch("email");
  const password = watch("password");
  const isFormValid = email && password;

  const onSubmit = (data: LoginFormData) => {
    login(data, {
      onSuccess: (user) => {
        // 백엔드 미연결 대응: localStorage에서 저장된 사용자 데이터 복원
        const savedUserData = localStorage.getItem(`user_${data.email}`);
        let mergedUser = { ...user };

        if (savedUserData) {
          try {
            const parsedData = JSON.parse(savedUserData);
            // 백엔드 응답과 localStorage 이 병합
            mergedUser = {
              ...user,
              totalMinutes: parsedData.totalMinutes || user.totalMinutes || 0,
              credit: parsedData.credit || user.credit || 0,
              storageSubscription:
                parsedData.storageSubscription ||
                user.storageSubscription ||
                null,
              hasReceivedWelcomeCredit:
                parsedData.hasReceivedWelcomeCredit || false,
            };
          } catch (error) {
            console.error("Failed to parse saved user data:", error);
            mergedUser = {
              ...user,
              totalMinutes: 0,
              hasReceivedWelcomeCredit: false,
            };
          }
        } else {
          // 신규 사용자 - 초기값 설정
          mergedUser = {
            ...user,
            totalMinutes: 0,
            hasReceivedWelcomeCredit: false,
          };
        }

        // 최초 로그인 체크: 3시간 무료 크레딧 지급
        if (!mergedUser.hasReceivedWelcomeCredit) {
          const welcomeMinutes = 180; // 3시간 = 180분
          mergedUser.totalMinutes =
            (mergedUser.totalMinutes || 0) + welcomeMinutes;
          mergedUser.hasReceivedWelcomeCredit = true;

          // localStorage에 저장
          localStorage.setItem(
            `user_${data.email}`,
            JSON.stringify(mergedUser)
          );

          // 환영 메시지 표시
          setTimeout(() => {
            const welcomeMessage =
              "회원가입을 환영합니다! 3시간 무료 이용권이 지급되었습니다.";
            alert(welcomeMessage);
          }, 500);
        }

        dispatch(setUser(mergedUser));
        navigate("/dashboard");
      },
      onError: async () => {
        await alert("로그인에 실패했습니다.");
      },
    });
  };

  return (
    <div className="bg-[#F1F3F5] min-h-screen flex items-center justify-center px-5">
      <div className="w-full max-w-[288px] flex flex-col">
        {/* Logo */}
        <div className="mb-[70px] flex justify-center items-center">
          <img
            src="/coremeetlogo.png"
            alt="Core Meet Logo"
            className="w-[280px] h-auto object-contain"
          />
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
          {/* Email Input */}
          <input
            type="email"
            {...register("email", { required: true })}
            placeholder="이메일 주소"
            className="w-full h-[50px] px-4 rounded-[16px] border border-[#e9ecef] text-[14px] text-foreground placeholder:text-[#adb5bd] focus:border-brand-primary focus:outline-none transition-colors bg-white"
          />

          {/* Password Input */}
          <input
            type="password"
            {...register("password", { required: true })}
            placeholder="비밀번호"
            className="w-full h-[50px] px-4 rounded-[16px] border border-[#e9ecef] text-[14px] text-foreground placeholder:text-[#adb5bd] focus:border-brand-primary focus:outline-none transition-colors bg-white"
          />

          {/* Login Button */}
          <button
            type="submit"
            disabled={!isFormValid || isPending || isSubmitting}
            className={`w-full h-[50px] rounded-[16px] mt-4 text-[15px] font-semibold transition-colors ${
              isFormValid && !isPending && !isSubmitting
                ? "bg-brand-primary text-white hover:bg-brand-primary-hover"
                : "bg-[#e9ecef] text-[#adb5bd] cursor-not-allowed"
            }`}
          >
            {isPending || isSubmitting ? "로그인 중..." : "로그인"}
          </button>
        </form>

        {/* Links */}
        <div className="flex items-center justify-center gap-4 mt-3 text-[13px] text-[#adb5bd]">
          <button
            type="button"
            onClick={() => navigate("/find-id")}
            className="hover:text-brand-primary transition-colors whitespace-nowrap"
          >
            아이디 찾기
          </button>
          <span className="text-[#e9ecef]">|</span>
          <button
            type="button"
            onClick={() => navigate("/find-password")}
            className="hover:text-brand-primary transition-colors whitespace-nowrap"
          >
            비밀번호 찾기
          </button>
          <span className="text-[#e9ecef]">|</span>
          <button
            type="button"
            onClick={() => navigate("/signup")}
            className="hover:text-brand-primary transition-colors whitespace-nowrap"
          >
            회원가입
          </button>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3 mt-8">
          <div className="flex-1 h-[1px] bg-[#e9ecef]" />
          <span className="text-[12px] text-[#adb5bd]">또는</span>
          <div className="flex-1 h-[1px] bg-[#e9ecef]" />
        </div>

        {/* Social Login Buttons */}
        <div className="flex items-center justify-center gap-3 mt-8">
          {/* Google */}
          <button
            type="button"
            onClick={() => alert("Google 로그인은 준비 중입니다.")}
            className="w-[56px] h-[56px] rounded-full bg-white border border-[#e9ecef] flex items-center justify-center hover:bg-neutral-50 transition-colors"
            aria-label="Google 로그인"
          >
            <ImageWithFallback
              src="figma:asset/dfa58f0de0e1e1a4a90afed8eaa72cd52cf0c7cf.png"
              fallback={<GoogleLogo />}
              alt="Google"
              className="w-[24px] h-[24px]"
            />
          </button>

          {/* Kakao */}
          <button
            type="button"
            onClick={() => alert("카카오 로그인은 준비 중입니다.")}
            className="w-[56px] h-[56px] rounded-full bg-[#fee500] flex items-center justify-center hover:opacity-80 transition-opacity"
            aria-label="카카오 로그인"
          >
            <svg className="w-[24px] h-[24px]" fill="none" viewBox="0 0 25 25">
              <g clipPath="url(#clip0_kakao)">
                <path
                  clipRule="evenodd"
                  d={svgPaths.p33ee300}
                  fill="black"
                  fillRule="evenodd"
                />
              </g>
              <defs>
                <clipPath id="clip0_kakao">
                  <rect fill="white" height="25" width="25" />
                </clipPath>
              </defs>
            </svg>
          </button>

          {/* Naver */}
          <button
            type="button"
            onClick={() => alert("네이버 로그인은 준비 중입니다.")}
            className="w-[56px] h-[56px] rounded-full bg-[#03c75a] flex items-center justify-center hover:opacity-80 transition-opacity"
            aria-label="네이버 로그인"
          >
            <svg className="w-[24px] h-[24px]" fill="none" viewBox="0 0 25 25">
              <g clipPath="url(#clip0_naver)">
                <path d={svgPaths.p1ed7c600} fill="white" />
              </g>
              <defs>
                <clipPath id="clip0_naver">
                  <rect fill="white" height="25" width="25" />
                </clipPath>
              </defs>
            </svg>
          </button>

          {/* Apple */}
          <button
            type="button"
            onClick={() => alert("Apple 로그인은 준비 중입니다.")}
            className="w-[56px] h-[56px] rounded-full bg-black flex items-center justify-center hover:opacity-80 transition-opacity"
            aria-label="Apple 로그인"
          >
            <svg className="w-[24px] h-[24px]" fill="white" viewBox="0 0 24 24">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
