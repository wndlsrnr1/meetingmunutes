import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { alert } from "../../../utils/alertService";
import { useResetPassword } from "../../../hooks/auth/useResetPassword";
import { ChevronLeft, Mail } from "lucide-react";

interface EmailFormData {
  email: string;
}

export default function FindPasswordPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  // API hook
  const { mutate: resetPassword } = useResetPassword();

  const emailForm = useForm<EmailFormData>({
    defaultValues: { email: "" },
  });

  const emailValue = emailForm.watch("email");

  const handleEmailSubmit = async (data: EmailFormData) => {
    setIsLoading(true);

    console.log("🔵 비밀번호 재설정 요청:", data.email);

    resetPassword(
      { email: data.email },
      {
        onSuccess: async () => {
          setIsLoading(false);
          console.log("✅ 비밀번호 재설정 링크 전송 성공");
          await alert("입력한 이메일로 비밀번호 재설정 링크가 전송되었습니다.");
          navigate("/login");
        },
        onError: async (error: any) => {
          setIsLoading(false);
          console.error("❌ 비밀번호 재설정 링크 전송 실패:", error);
          console.error("에러 응답:", error.response?.data);
          await alert(
            error.response?.data?.message ||
              "비밀번호 재설정 링크 전송에 실패했습니다."
          );
        },
      }
    );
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
            <img
              src="/coremeetlogo.png"
              alt="Core Meet Logo"
              className="w-[200px] h-auto object-contain"
            />
          </div>

          <h1 className="text-[24px] font-semibold text-[#111] text-center mb-2">
            비밀번호 찾기
          </h1>
          <p className="text-[14px] text-[#6b7280] text-center">
            이메일 주소로 인증번호를 받으세요
          </p>
        </div>

        {/* 이메일 입력 폼 */}
        <form
          onSubmit={emailForm.handleSubmit(handleEmailSubmit)}
          className="flex flex-col gap-4"
        >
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
            disabled={!emailValue || isLoading}
            className={`w-full h-[50px] rounded-[16px] mt-2 text-[15px] font-semibold transition-colors ${
              emailValue && !isLoading
                ? "bg-brand-primary text-white hover:bg-brand-primary-hover"
                : "bg-[#e9ecef] text-[#adb5bd] cursor-not-allowed"
            }`}
          >
            {isLoading ? "전송 중..." : "비밀번호 재설정하기"}
          </button>
        </form>
      </div>
    </div>
  );
}
