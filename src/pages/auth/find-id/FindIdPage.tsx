import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { alert } from "../../../utils/alertService";
import logoImg from "@/assets/219813deda7d218c030e490612865690a2081f47.png";
import { ChevronLeft } from "lucide-react";

interface FindIdFormData {
  name: string;
  phone: string;
}

export default function FindIdPage() {
  const navigate = useNavigate();
  const [foundEmail, setFoundEmail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FindIdFormData>({
    defaultValues: {
      name: "",
      phone: "",
    },
  });

  const name = watch("name");
  const phone = watch("phone");
  const isFormValid = name && phone;

  const onSubmit = async (data: FindIdFormData) => {
    setIsLoading(true);

    // Mock API call - 실제 구현 시 API 연동 필요
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Mock data - 실제로는 API 응답에서 받아옴
    const mockEmail = "user***@example.com";

    setFoundEmail(mockEmail);
    setIsLoading(false);
  };

  const handleReset = () => {
    setFoundEmail(null);
  };

  return (
    <div className="bg-[#F1F3F5] min-h-screen flex items-center justify-center px-5">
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
              src={logoImg}
              alt="Core Meet Logo"
              className="w-[200px] h-auto object-contain"
            />
          </div>

          <h1 className="text-[24px] font-semibold text-[#111] text-center mb-2">
            아이디 찾기
          </h1>
          <p className="text-[14px] text-[#6b7280] text-center">
            회원정보에 등록된 정보로 아이디를 찾을 수 있습니다
          </p>
        </div>

        {!foundEmail ? (
          /* 입력 폼 */
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-3"
          >
            {/* Name Input */}
            <div>
              <label className="block text-[13px] font-medium text-[#374151] mb-2">
                이름
              </label>
              <input
                type="text"
                autoComplete="off"
                {...register("name", { required: true })}
                placeholder="이름을 입력하세요"
                className="w-full h-[50px] px-4 rounded-[16px] border border-[#e9ecef] text-[14px] text-foreground placeholder:text-[#adb5bd] focus:border-brand-primary focus:outline-none transition-colors bg-white focus:bg-white [&:-webkit-autofill]:bg-white [&:-webkit-autofill]:shadow-[0_0_0_1000px_white_inset]"
              />
            </div>

            {/* Phone Input */}
            <div>
              <label className="block text-[13px] font-medium text-[#374151] mb-2">
                휴대폰 번호
              </label>
              <input
                type="tel"
                autoComplete="off"
                {...register("phone", { required: true })}
                placeholder="010-0000-0000"
                className="w-full h-[50px] px-4 rounded-[16px] border border-[#e9ecef] text-[14px] text-foreground placeholder:text-[#adb5bd] focus:border-brand-primary focus:outline-none transition-colors bg-white focus:bg-white [&:-webkit-autofill]:bg-white [&:-webkit-autofill]:shadow-[0_0_0_1000px_white_inset]"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={!isFormValid || isLoading}
              className={`w-full h-[50px] rounded-[16px] mt-4 text-[15px] font-semibold transition-colors ${
                isFormValid && !isLoading
                  ? "bg-brand-primary text-white hover:bg-brand-primary-hover"
                  : "bg-[#e9ecef] text-[#adb5bd] cursor-not-allowed"
              }`}
            >
              {isLoading ? "확인 중..." : "아이디 찾기"}
            </button>
          </form>
        ) : (
          /* 결과 화면 */
          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-[16px] p-6 border border-[#e9ecef]">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-brand-primary-light mx-auto mb-4">
                <svg
                  className="w-6 h-6 text-brand-primary"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>

              <h2 className="text-[18px] font-semibold text-[#111] text-center mb-2">
                아이디를 찾았습니다
              </h2>

              <p className="text-[14px] text-[#6b7280] text-center mb-4">
                회원님의 아이디는 다음과 같습니다
              </p>

              <div className="bg-[#f9fafb] rounded-[12px] p-4 text-center">
                <p className="text-[16px] font-semibold text-brand-primary">
                  {foundEmail}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="flex-1 h-[50px] rounded-[16px] bg-brand-primary text-white text-[15px] font-semibold hover:bg-brand-primary-hover transition-colors"
              >
                로그인하기
              </button>

              <button
                type="button"
                onClick={() => navigate("/find-password")}
                className="flex-1 h-[50px] rounded-[16px] bg-white border-2 border-brand-primary text-brand-primary text-[15px] font-semibold hover:bg-brand-primary-light transition-colors"
              >
                비밀번호 찾기
              </button>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="text-[14px] text-[#6b7280] hover:text-brand-primary transition-colors text-center"
            >
              다시 찾기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
