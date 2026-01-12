import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  ChevronLeft,
  X,
  Check,
  Eye,
  EyeOff,
  AlertCircle,
  LogOut,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppSelector, useAppDispatch } from "../../../store/hooks";
import { useAuth } from "../../../auth/AuthProvider";
import { useLogout } from "../../../hooks/auth/useLogout";
import { updateUser, clearUser } from "../../../store/slices/userSlice";
import {
  useUpdateProfile,
  useUploadProfileImage,
  useDeleteAccount,
  useChangePassword,
} from "../../../hooks/user/useUser";
import { alert, confirm } from "../../../utils/alertService";
import svgPaths from "../../../imports/svg-ut6neqta1i";
import svgPathsProfile from "../../../imports/svg-tmpp8oqopu";

interface ProfileFormData {
  name: string;
  email: string;
  phone: string;
  profileImage?: string;
}

interface PasswordChangeData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { mutate: logout } = useLogout();
  const reduxUser = useAppSelector((state) => state.user.currentUser);
  const { profile: authProfile } = useAuth();

  // AuthProvider의 profile 우선 사용, 없으면 Redux store 사용
  const user = authProfile || reduxUser;

  console.log("ProfilePage - AuthProvider profile:", authProfile);
  console.log("ProfilePage - Redux user:", reduxUser);
  console.log("ProfilePage - Final user:", user);
  console.log("ProfilePage - User email:", user?.email);

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormData>({
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      profileImage: user?.profileImage,
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    watch: watchPassword,
    reset: resetPassword,
    formState: { errors: passwordErrors },
  } = useForm<PasswordChangeData>();

  const { mutate: updateProfile, isPending: isUpdating } = useUpdateProfile();
  const { mutate: uploadImage, isPending: isUploading } =
    useUploadProfileImage();
  const { mutate: deleteAccount, isPending: isDeleting } = useDeleteAccount();
  const { mutate: changePassword, isPending: isChangingPassword } =
    useChangePassword();

  // Password validation regex - 8자 이상, 영문, 숫자, 특수문자 포함
  const passwordRegex =
    /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/;

  // Watch password values
  const newPassword = watchPassword("newPassword");
  const confirmPassword = watchPassword("confirmPassword");

  // Check if passwords match and new password is valid
  const isPasswordValid = newPassword && passwordRegex.test(newPassword);
  const doPasswordsMatch =
    newPassword &&
    confirmPassword &&
    newPassword === confirmPassword &&
    isPasswordValid;

  // Update form when user data changes
  useEffect(() => {
    if (user) {
      console.log("ProfilePage - User data:", user);
      console.log("ProfilePage - User email:", user.email);
      setValue("name", user.name);
      setValue("email", user.email);
      setValue("phone", user.phone);
      setValue("profileImage", user.profileImage);
    }
  }, [user, setValue]);

  // Watch form values for debugging
  const formEmail = watch("email");
  const formName = watch("name");
  const formPhone = watch("phone");

  useEffect(() => {
    console.log("ProfilePage - Form email value:", formEmail);
  }, [formEmail]);

  const onSubmit = (data: ProfileFormData) => {
    console.log("ProfilePage - onSubmit 호출됨");
    console.log("ProfilePage - 제출 데이터:", data);
    console.log("ProfilePage - name:", data.name);
    console.log("ProfilePage - phone:", data.phone);
    console.log("ProfilePage - email:", data.email);

    updateProfile(data, {
      onSuccess: async (updatedUser) => {
        console.log("ProfilePage - 프로필 업데이트 성공:", updatedUser);
        dispatch(updateUser(updatedUser));
        await alert("프로필이 저장되었습니다.");
      },
      onError: async (error) => {
        console.error("ProfilePage - 프로필 업데이트 실패:", error);
        await alert("프로필 저장에 실패했습니다.");
      },
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadImage(file, {
        onSuccess: (imageUrl) => {
          setValue("profileImage", imageUrl);
          dispatch(updateUser({ profileImage: imageUrl }));
        },
        onError: async () => {
          await alert("이미지 업로드에 실패했습니다.");
        },
      });
    }
  };

  const onPasswordSubmit = async (data: PasswordChangeData) => {
    if (data.newPassword !== data.confirmPassword) {
      await alert("새 비밀번호가 일치하지 않습니다.");
      return;
    }

    changePassword(data, {
      onSuccess: () => {
        setShowPasswordModal(false);
        resetPassword();
        alert("비밀���호가 변경되었습니다.");
      },
      onError: async () => {
        await alert("비밀번호 변경에 실패했습니다.");
      },
    });
  };

  const handleDeleteAccount = async () => {
    const confirmed = await confirm(
      "정말 탈퇴하시겠어요?\n\n탈퇴 버튼 선택 시, 계정은 삭제되어 복구되지 않습니다."
    );
    if (confirmed) {
      deleteAccount(undefined, {
        onSuccess: () => {
          dispatch(clearUser());
          navigate("/login");
        },
        onError: async () => {
          await alert("계정 삭제에 실패했습니다.");
        },
      });
    }
  };

  if (!user) return null;

  return (
    <div className="bg-[#f1f3f5] min-h-screen relative">
      {/* Header - Toolbar */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <button
          type="button"
          onClick={() => navigate("/main")}
          className="flex items-center"
        >
          <img
            src="/coremeetlogo.png"
            alt="Core Meet Logo"
            className="h-[50px] w-auto object-contain"
          />
        </button>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/profile")}
            className="w-6 h-6 flex items-center justify-center"
            aria-label="프로필"
          >
            <div className="w-6 h-6">
              <svg
                className="block size-full"
                fill="none"
                preserveAspectRatio="none"
                viewBox="0 0 24 24"
              >
                <path
                  d={svgPathsProfile.p82039c0}
                  stroke="#111111"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
                <path
                  d={svgPathsProfile.p2c19cb00}
                  stroke="#111111"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
              </svg>
            </div>
          </button>
          <button
            type="button"
            onClick={() => logout()}
            className="w-6 h-6 flex items-center justify-center"
            aria-label="로그아웃"
          >
            <LogOut className="w-5 h-5 text-[#111]" />
          </button>
        </div>
      </div>

      {/* Content */}
      <form onSubmit={handleSubmit(onSubmit)} className="px-5 pt-4">
        {/* Profile Image */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="w-[110px] h-[110px] bg-[#d9e9f6] rounded-full flex items-center justify-center overflow-hidden">
              {user.profileImage ? (
                <img
                  src={user.profileImage}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-[70px] h-[70px]">
                  <svg
                    className="block size-full"
                    fill="none"
                    preserveAspectRatio="none"
                    viewBox="0 0 70 70"
                  >
                    <path
                      d={svgPaths.p26c06180}
                      stroke="#0088FF"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="6"
                    />
                    <path
                      d={svgPaths.p2ff16e80}
                      stroke="#0088FF"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="6"
                    />
                  </svg>
                </div>
              )}
            </div>
            <label className="absolute bottom-0 right-[-20px] w-[46px] h-[46px] bg-[#0088FF] rounded-full flex items-center justify-center cursor-pointer hover:bg-[#0077DD] transition-colors">
              {isUploading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <div className="w-6 h-6">
                  <svg
                    className="block size-full"
                    fill="none"
                    preserveAspectRatio="none"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d={svgPaths.p384a6400}
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                    />
                    <path
                      d={svgPaths.p34666400}
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                    />
                  </svg>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                disabled={isUploading}
              />
            </label>
          </div>
        </div>

        {/* Name */}
        <div className="mb-6">
          <label className="block text-[16px] text-[#495057] mb-2 tracking-[0.25px]">
            이름
          </label>
          <input
            type="text"
            {...register("name")}
            placeholder="홍길동"
            className="w-full h-[44px] px-[10px] py-[12px] rounded-[8px] border border-[#868e96] text-[14px] text-[#111] placeholder:text-[#868e96] focus:border-[#0088FF] focus:outline-none transition-colors bg-white tracking-[0.25px]"
          />
        </div>

        {/* Email */}
        <div className="mb-6">
          <label className="block text-[16px] text-[#495057] mb-2 tracking-[0.25px]">
            이메일
          </label>
          <div className="relative">
            <input
              type="email"
              {...register("email")}
              placeholder="example@example.com"
              disabled
              className="w-full h-[44px] px-[10px] py-[12px] pr-10 rounded-[8px] border border-[#868e96] text-[14px] text-[#111] placeholder:text-[#868e96] bg-[#f8f9fa] cursor-not-allowed tracking-[0.25px]"
            />
            <div className="absolute top-1/2 right-3 -translate-y-1/2 w-5 h-5 bg-[#51cf66] rounded-full flex items-center justify-center">
              <Check className="w-3 h-3 text-white" strokeWidth={3} />
            </div>
          </div>
          {/* 이메일 변경 불가 메시지 제거 */}
        </div>

        {/* Phone */}
        <div className="mb-6">
          <label className="block text-[16px] text-[#495057] mb-2 tracking-[0.25px]">
            전화번호
          </label>
          <input
            type="tel"
            {...register("phone")}
            placeholder="010-0000-0000"
            className="w-full h-[44px] px-[10px] py-[12px] rounded-[8px] border border-[#868e96] text-[14px] text-[#111] placeholder:text-[#868e96] focus:border-[#0088FF] focus:outline-none transition-colors bg-white tracking-[0.25px]"
          />
        </div>

        {/* Buttons - Side by Side */}
        <div className="flex justify-center gap-3 mb-12 px-2">
          {/* Password Change Button */}
          <button
            type="button"
            onClick={() => setShowPasswordModal(true)}
            className="relative flex-1 h-[52px] rounded-full flex items-center justify-center overflow-hidden"
            style={{
              boxShadow:
                "0px 0px 2px 0px rgba(0,0,0,0.1), 0px 1px 8px 0px rgba(0,0,0,0.12)",
            }}
          >
            {/* Background */}
            <div className="absolute inset-0 rounded-full bg-white border border-[#0088FF]"></div>

            {/* Text */}
            <span className="relative text-[#0088FF] text-[16px] font-medium z-10">
              비밀번호 변경
            </span>
          </button>

          {/* Submit Button - Liquid Glass */}
          <button
            type="submit"
            disabled={isUpdating || isUploading || isSubmitting}
            className="relative flex-1 h-[52px] rounded-full flex items-center justify-center disabled:opacity-50 overflow-hidden"
            style={{
              boxShadow:
                "0px 0px 2px 0px rgba(0,0,0,0.1), 0px 1px 8px 0px rgba(0,0,0,0.12)",
            }}
          >
            {/* Liquid Glass Background */}
            <div className="absolute inset-0 rounded-full bg-[#0088FF]"></div>

            {/* Text */}
            <span className="relative text-white text-[16px] font-medium z-10">
              {isUpdating || isSubmitting ? "저장 중..." : "저장하기"}
            </span>
          </button>
        </div>

        {/* Delete Account Button */}
        <div className="flex justify-center mb-6">
          <button
            type="button"
            onClick={handleDeleteAccount}
            disabled={isDeleting}
            className="text-[#ff6b6b] text-[16px] font-medium hover:text-[#fa5252] transition-colors disabled:opacity-50"
          >
            {isDeleting ? "삭제 중..." : "회원탈퇴"}
          </button>
        </div>
      </form>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-[20px] shadow-xl w-full max-w-[320px] p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-[20px] font-semibold text-[#333] tracking-[-0.43px]">
                비밀번호 변경
              </h2>
              <button
                type="button"
                onClick={() => {
                  setShowPasswordModal(false);
                  resetPassword();
                }}
                className="text-[#868e96] hover:text-[#333] transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <form
              onSubmit={handlePasswordSubmit(onPasswordSubmit)}
              className="space-y-4"
            >
              <div>
                <label className="block text-[14px] text-[#0088FF] mb-2 tracking-[0.25px] font-medium">
                  현재 비밀번호
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? "text" : "password"}
                    {...registerPassword("currentPassword", { required: true })}
                    placeholder="현재 비밀번호 입력"
                    className="w-full h-[44px] px-[10px] py-[12px] rounded-[8px] border border-[#e9ecef] text-[14px] text-[#111] placeholder:text-[#adb5bd] focus:border-[#0088FF] focus:outline-none transition-colors bg-white tracking-[0.25px]"
                  />
                  <button
                    type="button"
                    className="absolute top-0 right-0 h-full px-3 flex items-center"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  >
                    {showCurrentPassword ? (
                      <Eye className="w-5 h-5 text-[#0088FF]" />
                    ) : (
                      <EyeOff className="w-5 h-5 text-[#0088FF]" />
                    )}
                  </button>
                </div>
                {passwordErrors.currentPassword && (
                  <p className="text-[#ff6b6b] text-[12px] mt-1">
                    현재 비밀번호를 입력하세요.
                  </p>
                )}
              </div>
              <div>
                <label className="block text-[14px] text-[#0088FF] mb-2 tracking-[0.25px] font-medium">
                  새 비밀번호
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    {...registerPassword("newPassword", {
                      required: "새 비밀번호를 입력하세요.",
                      validate: (value) =>
                        passwordRegex.test(value) ||
                        "비밀번호 조건을 만족하지 않습니다.",
                    })}
                    placeholder="새 비밀번호 입력"
                    className="w-full h-[44px] px-[10px] py-[12px] pr-[80px] rounded-[8px] border border-[#e9ecef] text-[14px] text-[#111] placeholder:text-[#adb5bd] focus:border-[#0088FF] focus:outline-none transition-colors bg-white tracking-[0.25px]"
                  />
                  <div className="absolute top-0 right-0 h-full flex items-center gap-1">
                    {newPassword && !isPasswordValid && (
                      <AlertCircle className="w-5 h-5 text-[#ff6b6b]" />
                    )}
                    <button
                      type="button"
                      className="px-3 flex items-center"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      {showNewPassword ? (
                        <Eye className="w-5 h-5 text-[#0088FF]" />
                      ) : (
                        <EyeOff className="w-5 h-5 text-[#0088FF]" />
                      )}
                    </button>
                  </div>
                </div>
                <p className="text-[#868e96] text-[11px] mt-1.5">
                  * 비밀번호는 8자리 이상 영문,숫자,특수문자가 포함되어야
                  합니다.
                </p>
                {passwordErrors.newPassword && (
                  <p className="text-[#ff6b6b] text-[12px] mt-1">
                    {passwordErrors.newPassword.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-[14px] text-[#0088FF] mb-2 tracking-[0.25px] font-medium">
                  새 비밀번호 확인
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    {...registerPassword("confirmPassword", { required: true })}
                    placeholder="새 비밀번호 확인"
                    className="w-full h-[44px] px-[10px] py-[12px] pr-[80px] rounded-[8px] border border-[#e9ecef] text-[14px] text-[#111] placeholder:text-[#adb5bd] focus:border-[#0088FF] focus:outline-none transition-colors bg-white tracking-[0.25px]"
                  />
                  <div className="absolute top-0 right-0 h-full flex items-center gap-1">
                    {doPasswordsMatch && (
                      <Check
                        className="w-5 h-5 text-[#51cf66]"
                        strokeWidth={2.5}
                      />
                    )}
                    <button
                      type="button"
                      className="px-3 flex items-center"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                    >
                      {showConfirmPassword ? (
                        <Eye className="w-5 h-5 text-[#0088FF]" />
                      ) : (
                        <EyeOff className="w-5 h-5 text-[#0088FF]" />
                      )}
                    </button>
                  </div>
                </div>
                {passwordErrors.confirmPassword && (
                  <p className="text-[#ff6b6b] text-[12px] mt-1">
                    새 비밀번호를 확인하세요.
                  </p>
                )}
                {newPassword &&
                  confirmPassword &&
                  newPassword !== confirmPassword &&
                  !passwordErrors.confirmPassword && (
                    <p className="text-[#ff6b6b] text-[12px] mt-1">
                      비밀번호가 일치하지 않습니다.
                    </p>
                  )}
              </div>
              <div className="flex justify-center pt-4">
                <button
                  type="submit"
                  className="relative w-full h-[52px] rounded-full flex items-center justify-center disabled:opacity-50 overflow-hidden"
                  style={{
                    boxShadow:
                      "0px 0px 2px 0px rgba(0,0,0,0.1), 0px 1px 8px 0px rgba(0,0,0,0.12)",
                  }}
                >
                  {/* Liquid Glass Background */}
                  <div className="absolute inset-0 rounded-full bg-[#0088FF]"></div>

                  {/* Text */}
                  <span className="relative text-white text-[17px] font-medium z-10">
                    변경하기
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
