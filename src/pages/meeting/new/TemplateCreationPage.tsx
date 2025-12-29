import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, Image as ImageIcon, X } from 'lucide-react';
import svgPaths from '../../../imports/svg-uubzi7dm85';
import { useCreateMeeting } from '../../../hooks/meetings/useMeetings';

export default function TemplateCreationPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const createMeeting = useCreateMeeting();
  const [transcriptData, setTranscriptData] = useState<any[]>([]); // transcript 데이터를 state로 관리
  const [formData, setFormData] = useState({
    templateName: '',
    agenda: '',
    department: '',
    authorEmail: '',
    participants: [''],
    additionalEmail: '',
    meetingContent: '', // 회의 내용 추가
    logoPositions: [] as string[], // 여러 위치 선택 가능
    includeItems: {
      author: true,
      participants: false,
      title: false,
      summary: false,
      fullContent: false,
      schedule: false,
      meetingDate: false,
    }
  });

  // 미리보기에서 돌아왔을 때 데이터 복원
  useEffect(() => {
    if (location.state?.formData) {
      setFormData(location.state.formData);
    }
    if (location.state?.logoPreview) {
      setLogoPreview(location.state.logoPreview);
    }
    // transcript 데이터 저장 (한 번만 초기화)
    if (location.state?.transcript && transcriptData.length === 0) {
      setTranscriptData(location.state.transcript);
    }
    // 녹음 페이지에서 전달된 텍스트 반영
    if (location.state?.transcriptText && !location.state?.formData) {
      setFormData(prev => ({
        ...prev,
        meetingContent: location.state.transcriptText
      }));
    }
  }, [location.state]);

  const handleLogoClick = () => {
    fileInputRef.current?.click();
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      
      // 이미지 미리보기 생성
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setLogoFile(null);
    setLogoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCheckboxChange = (key: keyof typeof formData.includeItems) => {
    setFormData(prev => ({
      ...prev,
      includeItems: {
        ...prev.includeItems,
        [key]: !prev.includeItems[key]
      }
    }));
  };

  const handleLogoPositionClick = (position: string) => {
    setFormData(prev => {
      const isSelected = prev.logoPositions.includes(position);
      if (isSelected) {
        // 이미 선택되어 있으면 제거
        return { ...prev, logoPositions: prev.logoPositions.filter(p => p !== position) };
      } else {
        // 선택되어 있지 않으면 추가
        return { ...prev, logoPositions: [...prev.logoPositions, position] };
      }
    });
  };

  const handleParticipantChange = (index: number, value: string) => {
    const newParticipants = [...formData.participants];
    newParticipants[index] = value;
    setFormData(prev => ({ ...prev, participants: newParticipants }));
  };

  const handleParticipantKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      
      // 마지막 필드이고 값이 있으면 새 필드 추가
      if (index === formData.participants.length - 1 && formData.participants[index].trim() !== '') {
        setFormData(prev => ({ ...prev, participants: [...prev.participants, ''] }));
        // 다음 틱에 새로 생성된 input에 포커스
        setTimeout(() => {
          const inputs = document.querySelectorAll<HTMLInputElement>('input[placeholder="참석자 이름을 입력해주세요."]');
          if (inputs[index + 1]) {
            inputs[index + 1].focus();
          }
        }, 0);
      } else if (index < formData.participants.length - 1) {
        // 마지막 필드가 아니면 다음 필드로 포커스 이동
        const inputs = document.querySelectorAll<HTMLInputElement>('input[placeholder="참석자 이름을 력해주세요."]');
        if (inputs[index + 1]) {
          inputs[index + 1].focus();
        }
      }
    }
  };

  const handleRemoveParticipant = (index: number) => {
    if (formData.participants.length > 1) {
      const newParticipants = formData.participants.filter((_, i) => i !== index);
      setFormData(prev => ({ ...prev, participants: newParticipants }));
    }
  };

  const handlePreview = () => {
    // Navigate to preview page with form data
    navigate('/meeting/preview', {
      state: {
        formData,
        logoPreview,
        transcript: transcriptData, // state로 관리하는 transcript 전달
      },
    });
  };

  const handleGenerate = () => {
    // 빈 값을 제외한 참석자 목록 필터링
    const filteredParticipants = formData.participants.filter(p => p.trim() !== '');
    
    console.log('handleGenerate - transcriptData:', transcriptData); // 디버깅
    
    // 회의록 생성
    createMeeting.mutate(
      {
        title: formData.templateName || '제목 없는 회의',
        agenda: formData.agenda || '',
        participants: filteredParticipants,
        summary: formData.meetingContent || `AI로 요약된 내용이 작성될 예정입니다.`,
        transcript: transcriptData.map((item: any, index: number) => ({
          id: `${index + 1}`,
          speaker: item.speaker,
          text: item.text,
          timestamp: item.time || item.timestamp || '00:00:00',
        })),
        templateData: {
          templateName: formData.templateName,
          agenda: formData.agenda,
          department: formData.department,
          authorEmail: formData.authorEmail,
          participants: filteredParticipants,
          additionalEmail: formData.additionalEmail,
          logoPositions: formData.logoPositions,
          logoPreview: logoPreview || undefined,
          includeItems: formData.includeItems,
        },
      },
      {
        onSuccess: () => {
          navigate('/dashboard');
        },
      }
    );
  };

  return (
    <div className="bg-[#f1f3f5] min-h-screen w-full relative overflow-x-hidden">
      <div className="bg-[#f1f3f5] w-full max-w-[768px] mx-auto relative min-h-screen pb-32">
        {/* Header - Toolbar */}
        <div className="absolute content-stretch flex gap-[16px] h-[48px] items-start left-0 pb-[10px] pt-0 px-[16px] top-[62px] w-full">
          {/* Back Button */}
          <div className="content-stretch flex gap-[10px] items-center relative shrink-0">
            <div className="bg-white content-stretch flex gap-[12px] h-[44px] items-center justify-center min-w-[44px] mix-blend-multiply px-[2px] py-0 relative rounded-[296px] shrink-0">
              <button
                type="button"
                onClick={() => navigate('/recording')}
                className="content-stretch flex h-[36px] items-center justify-center min-w-[36px] px-[8px] py-0 relative rounded-[100px] shrink-0"
                aria-label="뒤로가기"
              >
                <div className="flex flex-col font-['SF_Pro:Medium',sans-serif] font-[510] justify-center leading-[0] relative shrink-0 text-[#404040] text-[17px] text-center text-nowrap" style={{ fontVariationSettings: "'wdth' 100" }}>
                  <p className="leading-[normal]">􀯶</p>
                </div>
              </button>
            </div>
          </div>

          {/* Title */}
          <div className="absolute content-stretch flex items-center justify-center left-1/2 top-[13px] translate-x-[-50%]">
            <p className="font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[22px] relative shrink-0 text-[#333] text-[17px] text-center text-nowrap tracking-[-0.43px]" style={{ fontVariationSettings: "'wdth' 100" }}>
              회의록 생성
            </p>
          </div>
        </div>

        {/* Form Content */}
        <div className="pt-[130px] px-4 space-y-6">
          {/* 제목 */}
          <div>
            <p className="font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[1.2] text-[#111] text-[14px] text-nowrap tracking-[-0.43px] mb-2" style={{ fontVariationSettings: "'wdth' 100" }}>
              제목
            </p>
            <div className="h-[40px] rounded-[8px] border border-[#adb5bd]">
              <input
                type="text"
                value={formData.templateName}
                onChange={(e) => setFormData(prev => ({ ...prev, templateName: e.target.value }))}
                placeholder="제목을 작성해주세요."
                className="w-full h-full px-[13px] py-[9px] bg-transparent font-['Pretendard:Medium',sans-serif] text-[14px] text-[#111] placeholder:text-[#adb5bd] rounded-[8px] outline-none"
              />
            </div>
          </div>

          {/* 주요 요약 */}
          <div>
            <p className="font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[1.2] text-[#111] text-[14px] text-nowrap tracking-[-0.43px] mb-2" style={{ fontVariationSettings: "'wdth' 100" }}>
              주요 요약
            </p>
            <div className="h-[40px] rounded-[8px] border border-[#adb5bd]">
              <input
                type="text"
                value={formData.agenda}
                onChange={(e) => setFormData(prev => ({ ...prev, agenda: e.target.value }))}
                placeholder="주요 요약을 작성해주세요."
                className="w-full h-full px-[13px] py-[9px] bg-transparent font-['Pretendard:Medium',sans-serif] text-[14px] text-[#111] placeholder:text-[#adb5bd] rounded-[8px] outline-none"
              />
            </div>
          </div>

          {/* 부서 */}
          <div>
            <p className="font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[1.2] text-[#111] text-[14px] text-nowrap tracking-[-0.43px] mb-2" style={{ fontVariationSettings: "'wdth' 100" }}>
              부서
            </p>
            <div className="h-[40px] rounded-[8px] border border-[#adb5bd]">
              <input
                type="text"
                value={formData.department}
                onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                placeholder="부서명을 작성해주세요."
                className="w-full h-full px-[13px] py-[9px] bg-transparent font-['Pretendard:Medium',sans-serif] text-[14px] text-[#111] placeholder:text-[#adb5bd] rounded-[8px] outline-none"
              />
            </div>
          </div>

          {/* 회사 로고 */}
          <div>
            <p className="font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[1.2] text-[#111] text-[14px] text-nowrap tracking-[-0.43px] mb-2" style={{ fontVariationSettings: "'wdth' 100" }}>
              회사 로고
            </p>
            <div className="flex items-start gap-3">
              <div className="relative h-[64px] w-[112px] flex-shrink-0">
                <button
                  type="button"
                  onClick={handleLogoClick}
                  className="border border-dashed border-[#868e96] h-full w-full overflow-clip rounded-[6px] flex flex-col items-center justify-center gap-1 bg-white"
                >
                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="Company Logo"
                      className="w-full h-full object-contain p-2"
                    />
                  ) : (
                    <>
                      <div className="size-[24px]">
                        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
                          <path d={svgPaths.p11d16a80} stroke="#0088FF" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                          <path d={svgPaths.pe801500} stroke="#0088FF" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                          <path d="M21 15L16 10L5 21" stroke="#0088FF" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                        </svg>
                      </div>
                      <p className="font-['SF_Pro:Medium',sans-serif] font-[510] leading-[1.2] text-[#08f] text-[11px] text-center text-nowrap tracking-[-0.43px]" style={{ fontVariationSettings: "'wdth' 100" }}>
                        파일선택
                      </p>
                    </>
                  )}
                </button>
                {logoPreview && (
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-md border border-[#e0e0e0] z-10"
                  >
                    <X className="size-[14px] text-[#ff5f57]" />
                  </button>
                )}
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleLogoChange}
                accept="image/*"
                className="hidden"
              />
            </div>
          </div>

          {/* 로고 위치 */}
          <div>
            <p className="font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[1.2] text-[#111] text-[14px] text-nowrap tracking-[-0.43px] mb-2" style={{ fontVariationSettings: "'wdth' 100" }}>
              로고 위치
            </p>
            <div className="grid grid-cols-3 gap-2">
              {['상단 좌', '상단 중', '상단 우', '하단 좌', '하단 중', '하단 우'].map((position, index) => {
                const positionKey = ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'][index];
                const isSelected = formData.logoPositions.includes(positionKey);
                
                return (
                  <button
                    key={positionKey}
                    type="button"
                    onClick={() => handleLogoPositionClick(positionKey)}
                    className={`h-[35px] rounded-[8px] overflow-clip transition-colors ${
                      isSelected 
                        ? 'bg-[#08f] text-white' 
                        : 'border border-[#adb5bd] text-[#adb5bd]'
                    }`}
                  >
                    <p className="font-['Pretendard:Medium',sans-serif] leading-[20px] not-italic text-[14px] text-nowrap">
                      {position}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 작성자(회의보고자) */}
          <div>
            <p className="font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[1.2] text-[#111] text-[14px] text-nowrap tracking-[-0.43px] mb-2" style={{ fontVariationSettings: "'wdth' 100" }}>
              작성자(회의보고자)
            </p>
            <div className="h-[40px] rounded-[8px] border border-[#adb5bd]">
              <input
                type="email"
                value={formData.authorEmail}
                onChange={(e) => setFormData(prev => ({ ...prev, authorEmail: e.target.value }))}
                placeholder="user@example.com"
                className="w-full h-full px-[13px] py-[9px] bg-transparent font-['Pretendard:Medium',sans-serif] text-[14px] text-[#111] placeholder:text-[#adb5bd] rounded-[8px] outline-none"
              />
            </div>
          </div>

          {/* 회의 참석자 */}
          <div>
            <p className="font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[1.2] text-[#111] text-[14px] text-nowrap tracking-[-0.43px] mb-2" style={{ fontVariationSettings: "'wdth' 100" }}>
              회의 참석자
            </p>
            {formData.participants.map((participant, index) => (
              <div key={index} className="relative h-[40px] rounded-[8px] border border-[#adb5bd] mb-2">
                <input
                  type="text"
                  value={participant}
                  onChange={(e) => handleParticipantChange(index, e.target.value)}
                  onKeyDown={(e) => handleParticipantKeyDown(index, e)}
                  placeholder="참석자 이름을 입력해주세요."
                  className="w-full h-full px-[13px] py-[9px] bg-transparent font-['Pretendard:Medium',sans-serif] text-[14px] text-[#111] placeholder:text-[#adb5bd] rounded-[8px] outline-none"
                />
                {formData.participants.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveParticipant(index)}
                    className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-md border border-[#e0e0e0] z-10"
                  >
                    <X className="size-[14px] text-[#ff5f57]" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* 회의 내용 */}
          <div>
            <p className="font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[1.2] text-[#111] text-[14px] text-nowrap tracking-[-0.43px] mb-2" style={{ fontVariationSettings: "'wdth' 100" }}>
              회의 내용
            </p>
            <div className="min-h-[120px] rounded-[8px] border border-[#adb5bd] bg-white">
              <textarea
                value={formData.meetingContent}
                onChange={(e) => setFormData(prev => ({ ...prev, meetingContent: e.target.value }))}
                placeholder="회의 내용이 여기에 표시됩니다."
                className="w-full h-full min-h-[120px] px-[13px] py-[9px] bg-transparent font-['Pretendard:Medium',sans-serif] text-[14px] text-[#111] placeholder:text-[#adb5bd] rounded-[8px] outline-none resize-none"
              />
            </div>
          </div>

          {/* 양식에 포함할 항목 */}
          <div>
            <p className="font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[1.2] text-[#111] text-[14px] text-nowrap tracking-[-0.43px] mb-3" style={{ fontVariationSettings: "'wdth' 100" }}>
              양식에 포함할 항목
            </p>
            <div className="space-y-2">
              {[
                { key: 'author' as const, label: '작성자(회의보고자)' },
                { key: 'participants' as const, label: '회의참석자' },
                { key: 'title' as const, label: '회의제목' },
                { key: 'summary' as const, label: '회의내용요약' },
                { key: 'fullContent' as const, label: '회의전체내용' },
                { key: 'schedule' as const, label: '회의일정확인' },
                { key: 'meetingDate' as const, label: '회의진행일' },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleCheckboxChange(item.key)}
                  className="content-stretch flex gap-[17px] items-center w-full"
                >
                  <div className={`relative shrink-0 size-[24px] rounded-[4px] transition-colors ${
                    formData.includeItems[item.key] 
                      ? 'bg-[#DCE4FF] border border-[#4E7AFE]' 
                      : 'border border-[#adb5bd]'
                  }`}>
                    {formData.includeItems[item.key] && (
                      <svg className="absolute inset-0" viewBox="0 0 24 24" fill="none">
                        <path d="M8 12.2472L11.0769 16L16 8" stroke="#4E7AFE" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                      </svg>
                    )}
                  </div>
                  <p className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[22px] text-[#111] text-[14px] text-nowrap tracking-[-0.43px]" style={{ fontVariationSettings: "'wdth' 100" }}>
                    {item.label}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* 회의 메일 수신자 */}
          <div>
            <p className="font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[1.2] text-[#111] text-[14px] text-nowrap tracking-[-0.43px] mb-2" style={{ fontVariationSettings: "'wdth' 100" }}>
              회의 메일 수신자
            </p>
            <div className="h-[40px] rounded-[8px] border border-[#adb5bd]">
              <input
                type="email"
                value={formData.additionalEmail}
                onChange={(e) => setFormData(prev => ({ ...prev, additionalEmail: e.target.value }))}
                placeholder="추가 이메일을 입력해주세요."
                className="w-full h-full px-[13px] py-[9px] bg-transparent font-['Pretendard:Medium',sans-serif] text-[14px] text-[#111] placeholder:text-[#adb5bd] rounded-[8px] outline-none"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-center gap-4 pt-6">
            {/* Preview Button */}
            <button
              type="button"
              onClick={handlePreview}
              className="flex items-center justify-center w-[130px] h-[52px] bg-white rounded-[1000px] shadow-[0px_0px_0px_1px_rgba(0,0,0,0.04),0px_2px_4px_0px_rgba(0,0,0,0.08)]"
            >
              <p className="font-['SF_Pro:Medium',sans-serif] font-[510] leading-[0] text-[#404040] text-[17px] text-center text-nowrap" style={{ fontVariationSettings: "'wdth' 100" }}>
                미리보기
              </p>
            </button>

            {/* Generate Button */}
            <button
              type="button"
              onClick={handleGenerate}
              className="flex items-center justify-center w-[130px] h-[52px] bg-[#08f] rounded-[1000px] shadow-[0px_0px_2px_0px_rgba(0,0,0,0.1),0px_1px_8px_0px_rgba(0,0,0,0.12)]"
            >
              <p className="font-['SF_Pro:Medium',sans-serif] font-[510] leading-[0] text-[17px] text-center text-nowrap text-white" style={{ fontVariationSettings: "'wdth' 100" }}>
                생성하기
              </p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}