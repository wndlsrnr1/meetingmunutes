import svgPaths from "./svg-ut6neqta1i";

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
        내 정보
      </p>
    </div>
  );
}

function ToolbarTopIPhone() {
  return (
    <div className="absolute content-stretch flex gap-[16px] h-[48px] items-start left-[0.42px] pb-[10px] pt-0 px-[16px] top-[62px] w-[402px]" data-name="Toolbar - Top - iPhone">
      <Leading />
      <Title />
    </div>
  );
}

function User() {
  return (
    <div className="absolute left-1/2 size-[70px] top-1/2 translate-x-[-50%] translate-y-[-50%]" data-name="user">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 70 70">
        <g id="user">
          <path d={svgPaths.p26c06180} id="Vector" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="6" />
          <path d={svgPaths.p2ff16e80} id="Vector_2" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="6" />
        </g>
      </svg>
    </div>
  );
}

function Frame1() {
  return (
    <div className="absolute bg-[#d9e9f6] left-1/2 overflow-clip rounded-[1000px] size-[110px] top-[153px] translate-x-[-50%]">
      <User />
    </div>
  );
}

function Camera() {
  return (
    <div className="absolute left-1/2 size-[24px] top-1/2 translate-x-[-50%] translate-y-[-50%]" data-name="camera">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
        <g id="camera">
          <path d={svgPaths.p384a6400} id="Vector" stroke="var(--stroke-0, white)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          <path d={svgPaths.p34666400} id="Vector_2" stroke="var(--stroke-0, white)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}

function Frame2() {
  return (
    <div className="absolute bg-[#08f] left-[calc(50%+20px)] overflow-clip rounded-[100px] size-[46px] top-[228px]">
      <Camera />
    </div>
  );
}

function Frame3() {
  return (
    <div className="absolute left-1/2 rounded-[8px] top-[348px] translate-x-[-50%] w-[340px]">
      <div className="content-stretch flex items-center overflow-clip px-[10px] py-[12px] relative rounded-[inherit] w-full">
        <div className="flex flex-col font-['Pretendard:Medium',sans-serif] justify-center leading-[0] not-italic relative shrink-0 text-[#111] text-[14px] text-center text-nowrap tracking-[0.25px]">
          <p className="leading-[1.2]">홍길동</p>
        </div>
      </div>
      <div aria-hidden="true" className="absolute border border-[#868e96] border-solid inset-0 pointer-events-none rounded-[8px]" />
    </div>
  );
}

function Frame4() {
  return (
    <div className="absolute left-1/2 rounded-[8px] top-[437px] translate-x-[-50%] w-[340px]">
      <div className="content-stretch flex items-center overflow-clip px-[10px] py-[12px] relative rounded-[inherit] w-full">
        <div className="flex flex-col font-['Pretendard:Medium',sans-serif] justify-center leading-[0] not-italic relative shrink-0 text-[#111] text-[14px] text-center text-nowrap tracking-[0.25px]">
          <p className="leading-[1.2]">example@example.com</p>
        </div>
      </div>
      <div aria-hidden="true" className="absolute border border-[#868e96] border-solid inset-0 pointer-events-none rounded-[8px]" />
    </div>
  );
}

function Frame5() {
  return (
    <div className="absolute left-1/2 rounded-[8px] top-[530px] translate-x-[-50%] w-[340px]">
      <div className="content-stretch flex items-center overflow-clip px-[10px] py-[12px] relative rounded-[inherit] w-full">
        <div className="flex flex-col font-['Pretendard:Medium',sans-serif] justify-center leading-[0] not-italic relative shrink-0 text-[#111] text-[14px] text-center text-nowrap tracking-[0.25px]">
          <p className="leading-[1.2]">010-0000-0000</p>
        </div>
      </div>
      <div aria-hidden="true" className="absolute border border-[#868e96] border-solid inset-0 pointer-events-none rounded-[8px]" />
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

function GlassEffect1() {
  return <div className="absolute bg-[rgba(0,0,0,0)] inset-0 rounded-[296px]" data-name="Glass Effect" />;
}

function Text1() {
  return (
    <div className="content-stretch flex h-[36px] items-center justify-center relative rounded-[100px] shrink-0" data-name="Text">
      <div className="flex flex-col font-['SF_Pro:Medium',sans-serif] font-[510] justify-center leading-[0] relative shrink-0 text-[17px] text-center text-nowrap text-white" style={{ fontVariationSettings: "'wdth' 100" }}>
        <p className="leading-[normal]">저장하기</p>
      </div>
    </div>
  );
}

function ButtonLiquidGlassText() {
  return (
    <div className="content-stretch flex gap-[4px] h-[52px] items-center justify-center px-[20px] py-[6px] relative rounded-[1000px] shrink-0 w-[250px]" data-name="Button - Liquid Glass - Text">
      <Tint />
      <GlassEffect1 />
      <Text1 />
    </div>
  );
}

function Frame() {
  return (
    <div className="absolute content-stretch flex items-center left-1/2 top-[778px] translate-x-[-50%]">
      <ButtonLiquidGlassText />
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

export default function Component() {
  return (
    <div className="bg-[#f1f3f5] relative size-full" data-name="내 정보">
      <ToolbarTopIPhone />
      <Frame1 />
      <Frame2 />
      <div className="absolute flex flex-col font-['Pretendard:Medium',sans-serif] justify-center leading-[0] left-[30px] not-italic text-[#495057] text-[16px] text-center text-nowrap top-[327.5px] tracking-[0.25px] translate-x-[-50%] translate-y-[-50%]">
        <p className="leading-[1.2]">이름</p>
      </div>
      <div className="absolute flex flex-col font-['Pretendard:Medium',sans-serif] justify-center leading-[0] left-[37px] not-italic text-[#495057] text-[16px] text-center text-nowrap top-[416.5px] tracking-[0.25px] translate-x-[-50%] translate-y-[-50%]">
        <p className="leading-[1.2]">이메일</p>
      </div>
      <div className="absolute flex flex-col font-['Pretendard:Medium',sans-serif] justify-center leading-[0] left-[44.5px] not-italic text-[#495057] text-[16px] text-center text-nowrap top-[509.5px] tracking-[0.25px] translate-x-[-50%] translate-y-[-50%]">
        <p className="leading-[1.2]">전화번호</p>
      </div>
      <Frame3 />
      <Frame4 />
      <Frame5 />
      <Frame />
      <StatusBarIPhone />
    </div>
  );
}