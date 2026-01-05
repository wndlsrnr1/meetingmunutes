import { useForm } from "react-hook-form";
import { Save } from "lucide-react";
import { useChangePassword } from "../../../hooks/auth/useLogin";
import {
  validatePasswordDetailed,
  passwordComplexValidation,
  confirmPasswordValidation,
} from "../../../utils/formValidation";
import { FormPasswordInput } from "../../../components/form/FormPasswordInput";
import { alert } from "../../../utils/alertService";

interface PasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export default function PasswordPage() {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordFormData>({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const { mutate: changePassword, isPending } = useChangePassword();

  // Watch passwords for validation
  const newPassword = watch("newPassword");
  const confirmPassword = watch("confirmPassword");
  const passwordStrength = validatePasswordDetailed(newPassword || "");

  const passwordsMatch =
    newPassword && confirmPassword && newPassword === confirmPassword;
  const passwordsDontMatch =
    newPassword && confirmPassword && newPassword !== confirmPassword;

  const onSubmit = (data: PasswordFormData) => {
    if (data.newPassword !== data.confirmPassword) {
      alert("새 비밀번호가 일치하지 않습니다.");
      return;
    }

    if (!passwordStrength.isValid) {
      alert("비밀번호는 8자 이상, 영문, 숫자, 특수문자를 포함해야 합니다.");
      return;
    }

    changePassword(
      { oldPassword: data.currentPassword, newPassword: data.newPassword },
      {
        onSuccess: async () => {
          await alert("비밀번호가 변경되었습니다.");
          reset();
        },
        onError: async () => {
          await alert("비밀번호 변경에 실패했습니다.");
        },
      }
    );
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="bg-card rounded-xl shadow-lg p-8">
        <h2 className="text-brand-primary mb-6">비밀번호 변경</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Current Password */}
          <FormPasswordInput
            label="현재 비밀번호"
            name="currentPassword"
            register={register}
            error={errors.currentPassword}
            placeholder="비밀번호 입력"
            required
          />

          {/* New Password */}
          <FormPasswordInput
            label="새 비밀번호"
            name="newPassword"
            register={register}
            error={errors.newPassword}
            placeholder="비밀번호 입력 (영문, 숫자, 특수문자 포함 8자 이상)"
            required
            showStrength
            strength={passwordStrength}
          />

          {/* Confirm Password */}
          <div>
            <FormPasswordInput
              label="새 비밀번호 확인"
              name="confirmPassword"
              register={register}
              error={errors.confirmPassword}
              placeholder="비밀번호 재입력"
              required
            />
            {passwordsMatch && (
              <p className="text-success mt-2 text-sm flex items-center gap-1">
                <span className="text-success">✓</span> 비밀번호가 일치합니다
              </p>
            )}
            {passwordsDontMatch && (
              <p className="text-error mt-2 text-sm flex items-center gap-1">
                <span className="text-error">✗</span> 비밀번호가 일치하지
                않습니다
              </p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={
              isPending ||
              isSubmitting ||
              !passwordStrength.isValid ||
              passwordsDontMatch
            }
            className="w-full flex items-center justify-center gap-2 bg-brand-primary text-white py-3 rounded-lg hover:bg-brand-primary-hover transition-colors disabled:opacity-50"
          >
            <Save className="w-5 h-5" />
            {isPending || isSubmitting ? "변경 중..." : "비밀번호 변경"}
          </button>
        </form>

        {/* Security Tips */}
        <div className="mt-6 p-4 bg-info-light border border-info rounded-lg">
          <h3 className="text-info-dark mb-2">🔒 보안 안내</h3>
          <ul className="text-info space-y-1">
            <li>• 영문, 숫자, 특수문자를 혼합하여 사용하세요</li>
            <li>• 다른 사이트와 다른 비밀번호를 사용하세요</li>
            <li>• 정기적으로 비밀번호를 변경하세요</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
