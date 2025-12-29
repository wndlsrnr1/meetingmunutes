import svgPaths from "./svg-1zi8dluh8w";

function Mask() {
  return (
    <div className="absolute bg-white inset-[-50px]" data-name="Mask">
      <div className="absolute bg-black inset-[76px] rounded-[1000px]" data-name="Shape" />
    </div>
  );
}

function Blur() {
  return <div className="absolute backdrop-blur-[20px] backdrop-filter bg-[rgba(0,0,0,0.04)] blur-[10px] filter inset-[28px_26px_24px_26px] mix-blend-hard-light rounded-[1000px]" data-name="Blur" />;
}

function Blur1() {
  return (
    <div className="absolute inset-[-26px] opacity-[0.67]" data-name="Blur">
      <Mask />
      <Blur />
    </div>
  );
}

function Fill() {
  return (
    <div className="absolute inset-0 rounded-[296px]" data-name="Fill">
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none rounded-[296px]">
        <div className="absolute bg-[#333] inset-0 mix-blend-color-dodge rounded-[296px]" />
        <div className="absolute inset-0 rounded-[296px]" style={{ backgroundImage: "linear-gradient(90deg, rgb(247, 247, 247) 0%, rgb(247, 247, 247) 100%), linear-gradient(90deg, rgba(255, 255, 255, 0.5) 0%, rgba(255, 255, 255, 0.5) 100%)" }} />
      </div>
    </div>
  );
}

function GlassEffect() {
  return <div className="absolute bg-[rgba(0,0,0,0)] inset-0 rounded-[296px]" data-name="Glass Effect" />;
}

function Bg() {
  return (
    <div className="absolute h-[44px] left-0 right-[-38px] top-1/2 translate-y-[-50%]" data-name="BG">
      <Blur1 />
      <Fill />
      <GlassEffect />
    </div>
  );
}

function Text() {
  return (
    <div className="content-stretch flex h-[36px] items-center justify-center min-w-[36px] px-[8px] py-0 relative rounded-[100px] shrink-0" data-name="Text">
      <div className="flex flex-col font-['SF_Pro:Medium',sans-serif] font-[510] justify-center leading-[0] relative shrink-0 text-[#404040] text-[17px] text-center text-nowrap" style={{ fontVariationSettings: "'wdth' 100" }}>
        <p className="leading-[normal]">􀯶</p>
      </div>
    </div>
  );
}

function ButtonGroup() {
  return (
    <div className="bg-white content-stretch flex gap-[12px] h-[44px] items-center justify-center min-w-[44px] mix-blend-multiply px-[2px] py-0 relative rounded-[296px] shrink-0" data-name="Button Group 1">
      <Bg />
      <Text />
    </div>
  );
}

function Leading() {
  return (
    <div className="content-stretch flex gap-[10px] items-center relative shrink-0" data-name="Leading">
      <ButtonGroup />
    </div>
  );
}

function Title() {
  return (
    <div className="absolute content-stretch flex items-center justify-center left-1/2 top-[13px] translate-x-[-50%]" data-name="Title">
      <p className="font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[22px] relative shrink-0 text-[#333] text-[17px] text-center text-nowrap tracking-[-0.43px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        회의록 생성
      </p>
    </div>
  );
}

function ToolbarTopIPhone() {
  return (
    <div className="absolute content-stretch flex gap-[16px] h-[48px] items-start left-0 pb-[10px] pt-0 px-[16px] top-[62px] w-[402px]" data-name="Toolbar - Top - iPhone">
      <Leading />
      <Title />
    </div>
  );
}

function Frame() {
  return (
    <div className="absolute h-[40px] left-1/2 rounded-[8px] top-[158px] translate-x-[-50%] w-[350px]">
      <div className="content-stretch flex items-center overflow-clip px-[13px] py-[9px] relative rounded-[inherit] size-full">
        <p className="font-['Pretendard:Medium',sans-serif] leading-[20px] not-italic relative shrink-0 text-[#adb5bd] text-[14px] text-nowrap">양식 이름을 작성해주세요.</p>
      </div>
      <div aria-hidden="true" className="absolute border border-[#adb5bd] border-solid inset-0 pointer-events-none rounded-[8px]" />
    </div>
  );
}

function Frame4() {
  return (
    <div className="absolute h-[40px] left-1/2 rounded-[8px] top-[952px] translate-x-[-50%] w-[350px]">
      <div className="content-stretch flex items-center overflow-clip px-[13px] py-[9px] relative rounded-[inherit] size-full">
        <p className="font-['Pretendard:Medium',sans-serif] leading-[20px] not-italic relative shrink-0 text-[#adb5bd] text-[14px] text-nowrap">추가 이메일을 입력해주세요.</p>
      </div>
      <div aria-hidden="true" className="absolute border border-[#adb5bd] border-solid inset-0 pointer-events-none rounded-[8px]" />
    </div>
  );
}

function Frame1() {
  return (
    <div className="absolute h-[40px] left-1/2 rounded-[8px] top-[246px] translate-x-[-50%] w-[350px]">
      <div className="content-stretch flex items-center overflow-clip px-[13px] py-[9px] relative rounded-[inherit] size-full">
        <p className="font-['Pretendard:Medium',sans-serif] leading-[20px] not-italic relative shrink-0 text-[#adb5bd] text-[14px] text-nowrap">부서명을 작성해주세요.</p>
      </div>
      <div aria-hidden="true" className="absolute border border-[#adb5bd] border-solid inset-0 pointer-events-none rounded-[8px]" />
    </div>
  );
}

function Frame3() {
  return (
    <div className="absolute h-[40px] left-1/2 rounded-[8px] top-[575px] translate-x-[-50%] w-[350px]">
      <div className="content-stretch flex items-center overflow-clip px-[13px] py-[9px] relative rounded-[inherit] size-full">
        <p className="font-['Pretendard:Medium',sans-serif] leading-[20px] not-italic relative shrink-0 text-[#adb5bd] text-[14px] text-nowrap">user@example.com</p>
      </div>
      <div aria-hidden="true" className="absolute border border-[#adb5bd] border-solid inset-0 pointer-events-none rounded-[8px]" />
    </div>
  );
}

function Image() {
  return (
    <div className="absolute left-1/2 size-[24px] top-[calc(50%-8px)] translate-x-[-50%] translate-y-[-50%]" data-name="image">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
        <g id="image">
          <path d={svgPaths.p11d16a80} id="Vector" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          <path d={svgPaths.pe801500} id="Vector_2" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          <path d="M21 15L16 10L5 21" id="Vector_3" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}

function Frame2() {
  return (
    <div className="absolute border border-[#868e96] border-dashed h-[64px] left-[25.63px] overflow-clip rounded-[6px] top-[334px] w-[112px]">
      <Image />
      <p className="absolute font-['SF_Pro:Medium',sans-serif] font-[510] leading-[1.2] left-1/2 text-[#08f] text-[11px] text-center text-nowrap top-[calc(50%+6px)] tracking-[-0.43px] translate-x-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        파일선택
      </p>
    </div>
  );
}

function Component() {
  return (
    <div className="relative shrink-0 size-[24px]" data-name="체크박스">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
        <g id="ì²´í¬ë°ì¤">
          <rect fill="var(--fill-0, #DCE4FF)" height="23" rx="3.5" width="23" x="0.5" y="0.5" />
          <rect height="23" rx="3.5" stroke="var(--stroke-0, #4E7AFE)" width="23" x="0.5" y="0.5" />
          <path d="M8 12.2472L11.0769 16L16 8" id="Vector 777" stroke="var(--stroke-0, #4E7AFE)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}

function Frame11() {
  return (
    <div className="content-stretch flex gap-[17px] items-center relative shrink-0 w-full">
      <Component />
      <p className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[22px] relative shrink-0 text-[#111] text-[14px] text-nowrap tracking-[-0.43px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        작성자(회의보고자)
      </p>
    </div>
  );
}

function Component1() {
  return (
    <div className="relative rounded-[4px] shrink-0 size-[24px]" data-name="체크박스">
      <div aria-hidden="true" className="absolute border border-[#adb5bd] border-solid inset-0 pointer-events-none rounded-[4px]" />
    </div>
  );
}

function Frame12() {
  return (
    <div className="content-stretch flex gap-[17px] items-center relative shrink-0">
      <Component1 />
      <p className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[22px] relative shrink-0 text-[#111] text-[14px] text-nowrap tracking-[-0.43px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        회의참석자
      </p>
    </div>
  );
}

function Component2() {
  return (
    <div className="relative rounded-[4px] shrink-0 size-[24px]" data-name="체크박스">
      <div aria-hidden="true" className="absolute border border-[#adb5bd] border-solid inset-0 pointer-events-none rounded-[4px]" />
    </div>
  );
}

function Frame13() {
  return (
    <div className="content-stretch flex gap-[17px] items-center relative shrink-0">
      <Component2 />
      <p className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[22px] relative shrink-0 text-[#111] text-[14px] text-nowrap tracking-[-0.43px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        회의제목
      </p>
    </div>
  );
}

function Component3() {
  return (
    <div className="relative rounded-[4px] shrink-0 size-[24px]" data-name="체크박스">
      <div aria-hidden="true" className="absolute border border-[#adb5bd] border-solid inset-0 pointer-events-none rounded-[4px]" />
    </div>
  );
}

function Frame14() {
  return (
    <div className="content-stretch flex gap-[17px] items-end relative shrink-0">
      <Component3 />
      <p className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[22px] relative shrink-0 text-[#111] text-[14px] text-nowrap tracking-[-0.43px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        회의내용요약
      </p>
    </div>
  );
}

function Component4() {
  return (
    <div className="relative rounded-[4px] shrink-0 size-[24px]" data-name="체크박스">
      <div aria-hidden="true" className="absolute border border-[#adb5bd] border-solid inset-0 pointer-events-none rounded-[4px]" />
    </div>
  );
}

function Frame15() {
  return (
    <div className="content-stretch flex gap-[17px] items-center relative shrink-0">
      <Component4 />
      <p className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[22px] relative shrink-0 text-[#111] text-[14px] text-nowrap tracking-[-0.43px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        회의전체내용
      </p>
    </div>
  );
}

function Component5() {
  return (
    <div className="relative rounded-[4px] shrink-0 size-[24px]" data-name="체크박스">
      <div aria-hidden="true" className="absolute border border-[#adb5bd] border-solid inset-0 pointer-events-none rounded-[4px]" />
    </div>
  );
}

function Frame16() {
  return (
    <div className="content-stretch flex gap-[17px] items-center relative shrink-0">
      <Component5 />
      <p className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[22px] relative shrink-0 text-[#111] text-[14px] text-nowrap tracking-[-0.43px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        회의일정확인
      </p>
    </div>
  );
}

function Component6() {
  return (
    <div className="relative rounded-[4px] shrink-0 size-[24px]" data-name="체크박스">
      <div aria-hidden="true" className="absolute border border-[#adb5bd] border-solid inset-0 pointer-events-none rounded-[4px]" />
    </div>
  );
}

function Frame17() {
  return (
    <div className="content-stretch flex gap-[17px] items-center relative shrink-0">
      <Component6 />
      <p className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[22px] relative shrink-0 text-[#111] text-[14px] text-nowrap tracking-[-0.43px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        회의진행일
      </p>
    </div>
  );
}

function Frame18() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[7px] items-start left-[26px] top-[663px] w-[151px]">
      <Frame11 />
      <Frame12 />
      <Frame13 />
      <Frame14 />
      <Frame15 />
      <Frame16 />
      <Frame17 />
    </div>
  );
}

function Mask1() {
  return (
    <div className="absolute bg-white inset-[-50px]" data-name="Mask">
      <div className="absolute bg-black inset-[76px] rounded-[1000px]" data-name="Shape" />
    </div>
  );
}

function Blur2() {
  return <div className="absolute backdrop-blur-[20px] backdrop-filter bg-[rgba(0,0,0,0.04)] blur-[10px] filter inset-[28px_26px_24px_26px] mix-blend-hard-light rounded-[1000px]" data-name="Blur" />;
}

function Blur3() {
  return (
    <div className="absolute inset-[-26px] opacity-[0.67]" data-name="Blur">
      <Mask1 />
      <Blur2 />
    </div>
  );
}

function Fill1() {
  return (
    <div className="absolute inset-0 rounded-[296px]" data-name="Fill">
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none rounded-[296px]">
        <div className="absolute bg-[#333] inset-0 mix-blend-color-dodge rounded-[296px]" />
        <div className="absolute inset-0 rounded-[296px]" style={{ backgroundImage: "linear-gradient(90deg, rgb(247, 247, 247) 0%, rgb(247, 247, 247) 100%), linear-gradient(90deg, rgba(255, 255, 255, 0.5) 0%, rgba(255, 255, 255, 0.5) 100%)" }} />
      </div>
    </div>
  );
}

function GlassEffect1() {
  return <div className="absolute bg-[rgba(0,0,0,0)] inset-0 rounded-[296px]" data-name="Glass Effect" />;
}

function Text1() {
  return (
    <div className="content-stretch flex h-[36px] items-center justify-center relative rounded-[100px] shrink-0" data-name="Text">
      <div className="flex flex-col font-['SF_Pro:Medium',sans-serif] font-[510] justify-center leading-[0] relative shrink-0 text-[#404040] text-[17px] text-center text-nowrap" style={{ fontVariationSettings: "'wdth' 100" }}>
        <p className="leading-[normal]">미리보기</p>
      </div>
    </div>
  );
}

function ButtonLiquidGlassText() {
  return (
    <div className="content-stretch flex gap-[4px] h-[52px] items-center justify-center px-[20px] py-[6px] relative rounded-[1000px] shrink-0 w-[130px]" data-name="Button - Liquid Glass - Text">
      <Blur3 />
      <Fill1 />
      <GlassEffect1 />
      <Text1 />
    </div>
  );
}

function Tint() {
  return (
    <div className="absolute inset-0 rounded-[1000px] shadow-[0px_0px_2px_0px_rgba(0,0,0,0.1),0px_1px_8px_0px_rgba(0,0,0,0.12)]" data-name="Tint">
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none rounded-[1000px]">
        <div className="absolute bg-[rgba(255,255,255,0.5)] inset-0 rounded-[1000px]" />
        <div className="absolute bg-white inset-0 mix-blend-saturation rounded-[1000px]" />
        <div className="absolute bg-[#999] inset-0 mix-blend-overlay rounded-[1000px]" />
        <div className="absolute bg-[#08f] inset-0 rounded-[1000px]" />
      </div>
    </div>
  );
}

function GlassEffect2() {
  return <div className="absolute bg-[rgba(0,0,0,0)] inset-0 rounded-[296px]" data-name="Glass Effect" />;
}

function Text2() {
  return (
    <div className="content-stretch flex h-[36px] items-center justify-center relative rounded-[100px] shrink-0" data-name="Text">
      <div className="flex flex-col font-['SF_Pro:Medium',sans-serif] font-[510] justify-center leading-[0] relative shrink-0 text-[17px] text-center text-nowrap text-white" style={{ fontVariationSettings: "'wdth' 100" }}>
        <p className="leading-[normal]">생성하기</p>
      </div>
    </div>
  );
}

function ButtonLiquidGlassText1() {
  return (
    <div className="content-stretch flex gap-[4px] h-[52px] items-center justify-center px-[20px] py-[6px] relative rounded-[1000px] shrink-0 w-[130px]" data-name="Button - Liquid Glass - Text">
      <Tint />
      <GlassEffect2 />
      <Text2 />
    </div>
  );
}

function Frame19() {
  return (
    <div className="absolute content-stretch flex gap-[16px] items-center left-1/2 top-[1012px] translate-x-[-50%]">
      <ButtonLiquidGlassText />
      <ButtonLiquidGlassText1 />
    </div>
  );
}

function Frame5() {
  return (
    <div className="absolute bg-[#08f] h-[35px] left-[26px] overflow-clip rounded-[8px] top-[446px] w-[72px]">
      <p className="absolute font-['Pretendard:Medium',sans-serif] leading-[20px] left-[calc(50%-20px)] not-italic text-[14px] text-nowrap text-white top-[calc(50%-10px)]">상단 좌</p>
    </div>
  );
}

function Frame8() {
  return (
    <div className="absolute border border-[#adb5bd] border-solid h-[35px] left-[26px] overflow-clip rounded-[8px] top-[487px] w-[72px]">
      <p className="absolute font-['Pretendard:Medium',sans-serif] leading-[20px] left-[calc(50%-21px)] not-italic text-[#adb5bd] text-[14px] text-nowrap top-[calc(50%-11px)]">하단 좌</p>
    </div>
  );
}

function Frame6() {
  return (
    <div className="absolute border border-[#adb5bd] border-solid h-[35px] left-[calc(25%+3.5px)] overflow-clip rounded-[8px] top-[446px] w-[72px]">
      <p className="absolute font-['Pretendard:Medium',sans-serif] leading-[20px] left-[calc(50%-21px)] not-italic text-[#adb5bd] text-[14px] text-nowrap top-[calc(50%-11px)]">상단 중</p>
    </div>
  );
}

function Frame9() {
  return (
    <div className="absolute border border-[#adb5bd] border-solid h-[35px] left-[calc(25%+3.5px)] overflow-clip rounded-[8px] top-[487px] w-[72px]">
      <p className="absolute font-['Pretendard:Medium',sans-serif] leading-[20px] left-[calc(50%-21px)] not-italic text-[#adb5bd] text-[14px] text-nowrap top-[calc(50%-11px)]">하단 중</p>
    </div>
  );
}

function Frame7() {
  return (
    <div className="absolute border border-[#adb5bd] border-solid h-[35px] left-[calc(25%+81.5px)] overflow-clip rounded-[8px] top-[446px] w-[72px]">
      <p className="absolute font-['Pretendard:Medium',sans-serif] leading-[20px] left-[calc(50%-21px)] not-italic text-[#adb5bd] text-[14px] text-nowrap top-[calc(50%-11px)]">상단 우</p>
    </div>
  );
}

function Frame10() {
  return (
    <div className="absolute border border-[#adb5bd] border-solid h-[35px] left-[calc(25%+81.5px)] overflow-clip rounded-[8px] top-[487px] w-[72px]">
      <p className="absolute font-['Pretendard:Medium',sans-serif] leading-[20px] left-[calc(50%-21px)] not-italic text-[#adb5bd] text-[14px] text-nowrap top-[calc(50%-11px)]">하단 우</p>
    </div>
  );
}

function Time() {
  return (
    <div className="basis-0 content-stretch flex grow h-[22px] items-center justify-center min-h-px min-w-px pb-0 pt-[2px] px-0 relative shrink-0" data-name="Time">
      <p className="font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[22px] relative shrink-0 text-[#111] text-[17px] text-center text-nowrap" style={{ fontVariationSettings: "'wdth' 100" }}>
        9:41
      </p>
    </div>
  );
}

function Battery() {
  return (
    <div className="h-[13px] relative shrink-0 w-[27.328px]" data-name="Battery">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 27.328 13">
        <g id="Battery">
          <rect height="12" id="Border" opacity="0.35" rx="3.8" stroke="var(--stroke-0, #111111)" width="24" x="0.5" y="0.5" />
          <path d={svgPaths.p3bbd9700} fill="var(--fill-0, #111111)" id="Cap" opacity="0.4" />
          <rect fill="var(--fill-0, #111111)" height="9" id="Capacity" rx="2.5" width="21" x="2" y="2" />
        </g>
      </svg>
    </div>
  );
}

function Levels() {
  return (
    <div className="basis-0 content-stretch flex gap-[7px] grow h-[22px] items-center justify-center min-h-px min-w-px pb-0 pt-px px-0 relative shrink-0" data-name="Levels">
      <div className="h-[12.226px] relative shrink-0 w-[19.2px]" data-name="Cellular Connection">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 19.2 12.2264">
          <path clipRule="evenodd" d={svgPaths.p1e09e400} fill="var(--fill-0, #111111)" fillRule="evenodd" id="Cellular Connection" />
        </svg>
      </div>
      <div className="h-[12.328px] relative shrink-0 w-[17.142px]" data-name="Wifi">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 17.1417 12.3283">
          <path clipRule="evenodd" d={svgPaths.p18b35300} fill="var(--fill-0, #111111)" fillRule="evenodd" id="Wifi" />
        </svg>
      </div>
      <Battery />
    </div>
  );
}

function StatusBarIPhone() {
  return (
    <div className="absolute content-stretch flex gap-[250px] items-center justify-center left-0 pb-[19px] pt-[21px] px-[16px] top-0 w-[402px]" data-name="Status bar - iPhone">
      <Time />
      <Levels />
    </div>
  );
}

export default function Component7() {
  return (
    <div className="bg-[#f1f3f5] relative size-full" data-name="녹음 종료 후">
      <ToolbarTopIPhone />
      <p className="absolute font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[1.2] left-[16px] text-[#111] text-[14px] text-nowrap top-[218px] tracking-[-0.43px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        부서
      </p>
      <p className="absolute font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[1.2] left-[16px] text-[#111] text-[14px] text-nowrap top-[130px] tracking-[-0.43px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        양식 이름
      </p>
      <p className="absolute font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[1.2] left-[16px] text-[#111] text-[14px] text-nowrap top-[306px] tracking-[-0.43px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        회사 로고
      </p>
      <p className="absolute font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[1.2] left-[16px] text-[#111] text-[14px] text-nowrap top-[418px] tracking-[-0.43px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        로고 위치
      </p>
      <p className="absolute font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[1.2] left-[16px] text-[#111] text-[14px] text-nowrap top-[547px] tracking-[-0.43px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        작성자(회의보고자)
      </p>
      <p className="absolute font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[1.2] left-[16px] text-[#111] text-[14px] text-nowrap top-[635px] tracking-[-0.43px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        양식에 포함할 항목
      </p>
      <p className="absolute font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[1.2] left-[16px] text-[#111] text-[14px] text-nowrap top-[924px] tracking-[-0.43px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        회의 메일 수신자
      </p>
      <Frame />
      <Frame4 />
      <Frame1 />
      <Frame3 />
      <Frame2 />
      <Frame18 />
      <Frame19 />
      <Frame5 />
      <Frame8 />
      <Frame6 />
      <Frame9 />
      <Frame7 />
      <Frame10 />
      <StatusBarIPhone />
    </div>
  );
}