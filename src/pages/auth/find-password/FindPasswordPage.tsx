import { useState, useEffect, useReducer } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { alert } from '../../../utils/alertService';
import logoImg from '@/assets/219813deda7d218c030e490612865690a2081f47.png';
import { ChevronLeft, Mail, Lock, Clock } from 'lucide-react';

interface EmailFormData {
  email: string;
}

interface VerificationFormData {
  code: string;
}

type Step = 'email' | 'verification' | 'result';

interface State {
  step: Step;
  email: string;
  verificationCode: string;
  foundPassword: string;
  timeLeft: number;
  isVerified: boolean;
}

type Action =
  | { type: 'SET_STEP'; payload: Step }
  | { type: 'SET_EMAIL'; payload: string }
  | { type: 'SET_VERIFICATION_CODE'; payload: string }
  | { type: 'SET_FOUND_PASSWORD'; payload: string }
  | { type: 'SET_TIME_LEFT'; payload: number }
  | { type: 'DECREMENT_TIME' }
  | { type: 'RESET' };

const initialState: State = {
  step: 'email',
  email: '',
  verificationCode: '',
  foundPassword: '',
  timeLeft: 600, // 10분 = 600초
  isVerified: false,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_STEP':
      return { ...state, step: action.payload };
    case 'SET_EMAIL':
      return { ...state, email: action.payload };
    case 'SET_VERIFICATION_CODE':
      return { ...state, verificationCode: action.payload };
    case 'SET_FOUND_PASSWORD':
      return { ...state, foundPassword: action.payload, isVerified: true };
    case 'SET_TIME_LEFT':
      return { ...state, timeLeft: action.payload };
    case 'DECREMENT_TIME':
      return { ...state, timeLeft: Math.max(0, state.timeLeft - 1) };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

export default function FindPasswordPage() {
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(reducer, initialState);
  const [isLoadingEmail, setIsLoadingEmail] = useState(false);
  const [isLoadingVerification, setIsLoadingVerification] = useState(false);

  const emailForm = useForm<EmailFormData>({
    defaultValues: { email: '' }
  });

  const verificationForm = useForm<VerificationFormData>({
    defaultValues: { code: '' }
  });

  const emailValue = emailForm.watch('email');
  const codeValue = verificationForm.watch('code');

  // 타이머 효과 (10분 카운트다운)
  useEffect(() => {
    if (state.step === 'verification' && state.timeLeft > 0) {
      const timer = setInterval(() => {
        dispatch({ type: 'DECREMENT_TIME' });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [state.step, state.timeLeft]);

  // 시간 포맷팅 (MM:SS)
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEmailSubmit = async (data: EmailFormData) => {
    setIsLoadingEmail(true);

    // Mock API call - 실제 구현 시 인증번호 발송 API 호출
    await new Promise(resolve => setTimeout(resolve, 1000));

    dispatch({ type: 'SET_EMAIL', payload: data.email });
    dispatch({ type: 'SET_STEP', payload: 'verification' });
    dispatch({ type: 'SET_TIME_LEFT', payload: 600 }); // 10분 타이머 시작

    setIsLoadingEmail(false);
    await alert('인증번호가 이메일로 발송되었습니다.');
  };

  const handleVerificationSubmit = async (data: VerificationFormData) => {
    if (state.timeLeft === 0) {
      await alert('인증 시간이 만료되었습니다. 다시 시도해주세요.');
      dispatch({ type: 'RESET' });
      return;
    }

    setIsLoadingVerification(true);

    // Mock API call - 실제 구현 시 인증번호 검증 및 비밀번호 조회 API 호출
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Mock verification - 실제로는 서버에서 검증
    const mockVerificationCode = '123456';
    const mockPassword = 'MyP@ssw0rd!';

    if (data.code === mockVerificationCode) {
      dispatch({ type: 'SET_FOUND_PASSWORD', payload: mockPassword });
      dispatch({ type: 'SET_STEP', payload: 'result' });
    } else {
      await alert('인증번호가 일치하지 않습니다.');
    }

    setIsLoadingVerification(false);
  };

  const handleResendCode = async () => {
    setIsLoadingEmail(true);

    // Mock API call - 인증번호 재발송
    await new Promise(resolve => setTimeout(resolve, 1000));

    dispatch({ type: 'SET_TIME_LEFT', payload: 600 }); // 타이머 리셋
    verificationForm.reset();

    setIsLoadingEmail(false);
    await alert('인증번호가 재발송되었습니다.');
  };

  const handleReset = () => {
    dispatch({ type: 'RESET' });
    emailForm.reset();
    verificationForm.reset();
  };

  return (
    <div className="bg-[#F1F3F5] min-h-screen flex items-center justify-center px-5 py-8">
      <div className="w-full max-w-[360px] flex flex-col">
        {/* Header */}
        <div className="mb-8">
          <button
            type="button"
            onClick={() => navigate('/login')}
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
            비밀번호 찾기
          </h1>
          <p className="text-[14px] text-[#6b7280] text-center">
            {state.step === 'email' && '이메일 주소로 인증번호를 받으세요'}
            {state.step === 'verification' && '인증번호를 입력하세요'}
            {state.step === 'result' && '비밀번호를 확인하세요'}
          </p>
        </div>

        {/* Step 1: 이메일 입력 */}
        {state.step === 'email' && (
          <form onSubmit={emailForm.handleSubmit(handleEmailSubmit)} className="flex flex-col gap-4">
            <div>
              <label className="block text-[13px] font-medium text-[#374151] mb-2">
                이메일 주소
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#adb5bd]" />
                <input
                  type="email"
                  autoComplete="off"
                  {...emailForm.register('email', { required: true })}
                  placeholder="example@email.com"
                  className="w-full h-[50px] pl-12 pr-4 rounded-[16px] border border-[#e9ecef] text-[14px] text-foreground placeholder:text-[#adb5bd] focus:border-brand-primary focus:outline-none transition-colors bg-white focus:bg-white [&:-webkit-autofill]:bg-white [&:-webkit-autofill]:shadow-[0_0_0_1000px_white_inset]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!emailValue || isLoadingEmail}
              className={`w-full h-[50px] rounded-[16px] mt-2 text-[15px] font-semibold transition-colors ${
                emailValue && !isLoadingEmail
                  ? 'bg-brand-primary text-white hover:bg-brand-primary-hover'
                  : 'bg-[#e9ecef] text-[#adb5bd] cursor-not-allowed'
              }`}
            >
              {isLoadingEmail ? '전송 중...' : '인증번호 받기'}
            </button>
          </form>
        )}

        {/* Step 2: 인증번호 입력 */}
        {state.step === 'verification' && (
          <div className="flex flex-col gap-4">
            {/* 타이머 표시 */}
            <div className={`flex items-center justify-center gap-2 p-3 rounded-[12px] ${
              state.timeLeft < 60 ? 'bg-error-light' : 'bg-brand-primary-light'
            }`}>
              <Clock className={`w-5 h-5 ${state.timeLeft < 60 ? 'text-error' : 'text-brand-primary'}`} />
              <span className={`text-[15px] font-semibold ${
                state.timeLeft < 60 ? 'text-error' : 'text-brand-primary'
              }`}>
                남은 시간: {formatTime(state.timeLeft)}
              </span>
            </div>

            <form onSubmit={verificationForm.handleSubmit(handleVerificationSubmit)} className="flex flex-col gap-4">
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
                  {...verificationForm.register('code', { required: true })}
                  placeholder="6자리 인증번호"
                  maxLength={6}
                  className="w-full h-[50px] px-4 rounded-[16px] border border-[#e9ecef] text-[14px] text-center tracking-widest text-foreground placeholder:text-[#adb5bd] focus:border-brand-primary focus:outline-none transition-colors bg-white focus:bg-white [&:-webkit-autofill]:bg-white [&:-webkit-autofill]:shadow-[0_0_0_1000px_white_inset]"
                />
              </div>

              <button
                type="submit"
                disabled={!codeValue || isLoadingVerification || state.timeLeft === 0}
                className={`w-full h-[50px] rounded-[16px] text-[15px] font-semibold transition-colors ${
                  codeValue && !isLoadingVerification && state.timeLeft > 0
                    ? 'bg-brand-primary text-white hover:bg-brand-primary-hover'
                    : 'bg-[#e9ecef] text-[#adb5bd] cursor-not-allowed'
                }`}
              >
                {isLoadingVerification ? '확인 중...' : '인증번호 확인'}
              </button>
            </form>

            <button
              type="button"
              onClick={handleResendCode}
              disabled={isLoadingEmail}
              className="text-[14px] text-brand-primary hover:text-brand-primary-hover transition-colors text-center font-medium"
            >
              인증번호 재발송
            </button>
          </div>
        )}

        {/* Step 3: 비밀번호 표시 */}
        {state.step === 'result' && (
          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-[16px] p-6 border border-[#e9ecef]">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-success-light mx-auto mb-4">
                <Lock className="w-6 h-6 text-success" />
              </div>

              <h2 className="text-[18px] font-semibold text-[#111] text-center mb-2">
                비밀번호 확인
              </h2>

              <p className="text-[14px] text-[#6b7280] text-center mb-4">
                회원님의 비밀번호는 다음과 같습니다
              </p>

              <div className="bg-[#f9fafb] rounded-[12px] p-4 border-2 border-dashed border-[#e5e7eb]">
                <p className="text-[18px] font-semibold text-brand-primary text-center tracking-wide">
                  {state.foundPassword}
                </p>
              </div>

              <div className="mt-4 p-3 bg-warning-light rounded-[12px] border border-warning">
                <p className="text-[12px] text-warning-dark text-center">
                  ⚠️ 보안을 위해 로그인 후 비밀번호를 변경해주세요
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="w-full h-[50px] rounded-[16px] bg-brand-primary text-white text-[15px] font-semibold hover:bg-brand-primary-hover transition-colors"
              >
                로그인하기
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="text-[14px] text-[#6b7280] hover:text-brand-primary transition-colors text-center"
              >
                다시 찾기
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}