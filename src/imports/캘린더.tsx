import svgPaths from "./svg-wvldlvtijn";

function User() {
  return (
    <div className="relative shrink-0 size-[24px]" data-name="user">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
        <g id="user">
          <path d={svgPaths.p82039c0} id="Vector" stroke="var(--stroke-0, #111111)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          <path d={svgPaths.p2c19cb00} id="Vector_2" stroke="var(--stroke-0, #111111)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}

function Frame1() {
  return (
    <div className="content-stretch flex items-center relative shrink-0">
      <User />
    </div>
  );
}

function Frame() {
  return (
    <div className="absolute content-stretch flex h-[48px] items-center justify-between left-0 overflow-clip px-[16px] py-[12px] top-[62px] w-[402px]">
      <div className="flex flex-col font-['Pretendard:SemiBold',sans-serif] justify-center leading-[0] not-italic relative shrink-0 text-[#111] text-[25px] text-center text-nowrap tracking-[0.25px]">
        <p className="leading-[1.2]">logo</p>
      </div>
      <Frame1 />
    </div>
  );
}

function Frame2() {
  return (
    <div className="content-stretch flex flex-col items-start leading-[1.2] relative shrink-0 text-nowrap">
      <p className="font-['SF_Pro:Medium',sans-serif] font-[510] relative shrink-0 text-[#111] text-[16px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        베타 버전 완성
      </p>
      <p className="font-['SF_Pro:Regular',sans-serif] font-normal relative shrink-0 text-[#343a40] text-[11px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        2025-12-15
      </p>
    </div>
  );
}

function Frame3() {
  return (
    <div className="content-stretch flex items-center justify-center relative shrink-0">
      <Frame2 />
    </div>
  );
}

function Frame4() {
  return (
    <div className="bg-[rgba(0,136,255,0.1)] h-[78px] relative rounded-[8px] shrink-0 w-full">
      <div className="flex flex-row items-center overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex items-center px-[15px] py-0 relative size-full">
          <Frame3 />
        </div>
      </div>
    </div>
  );
}

function Frame5() {
  return (
    <div className="absolute content-stretch flex flex-col items-start left-1/2 top-[276px] translate-x-[-50%] w-[370px]">
      <Frame4 />
    </div>
  );
}

function ChevronRight() {
  return (
    <div className="relative size-[20px]" data-name="chevron-right">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20 20">
        <g id="chevron-right">
          <path d="M7.5 15L12.5 10L7.5 5" id="Vector" stroke="var(--stroke-0, #111111)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}

function Frame9() {
  return (
    <div className="content-stretch flex gap-[2px] items-start relative shrink-0">
      <div className="flex flex-col font-['SF_Pro:Semibold',sans-serif] font-[590] justify-center leading-[0] relative shrink-0 text-[17px] text-black text-nowrap tracking-[-0.43px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        <p className="leading-[22px]">2025 12월</p>
      </div>
      <div className="flex items-center justify-center relative shrink-0 size-[20px]" style={{ "--transform-inner-width": "0", "--transform-inner-height": "0" } as React.CSSProperties}>
        <div className="flex-none rotate-[90deg]">
          <ChevronRight />
        </div>
      </div>
    </div>
  );
}

function ChevronRight1() {
  return (
    <div className="relative size-[24px]" data-name="chevron-right">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
        <g id="chevron-right">
          <path d="M9 18L15 12L9 6" id="Vector" stroke="var(--stroke-0, #111111)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}

function Frame8() {
  return (
    <div className="h-[40px] relative shrink-0 w-full">
      <div className="flex flex-row items-center size-full">
        <div className="content-stretch flex items-center justify-between px-[16px] py-0 relative size-full">
          <Frame9 />
          <div className="flex items-center justify-center relative shrink-0 size-[24px]" style={{ "--transform-inner-width": "0", "--transform-inner-height": "0" } as React.CSSProperties}>
            <div className="flex-none rotate-[90deg]">
              <ChevronRight1 />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DateHeader() {
  return (
    <div className="h-[20px] relative shrink-0 w-full" data-name="Date Header">
      <div className="flex flex-row items-center size-full">
        <div className="content-stretch flex font-['SF_Pro:Semibold',sans-serif] font-[590] items-center justify-between leading-[0] px-[16px] py-0 relative size-full text-[13px] text-center uppercase">
          <div className="flex flex-col h-[18px] justify-center relative shrink-0 text-[rgba(255,56,60,0.5)] w-[32px]" style={{ fontVariationSettings: "'wdth' 100" }}>
            <p className="leading-[18px]">일</p>
          </div>
          <div className="flex flex-col h-[18px] justify-center relative shrink-0 text-[rgba(60,60,67,0.3)] w-[32px]" style={{ fontVariationSettings: "'wdth' 100" }}>
            <p className="leading-[18px]">월</p>
          </div>
          <div className="flex flex-col h-[18px] justify-center relative shrink-0 text-[rgba(60,60,67,0.3)] w-[32px]" style={{ fontVariationSettings: "'wdth' 100" }}>
            <p className="leading-[18px]">화</p>
          </div>
          <div className="flex flex-col h-[18px] justify-center relative shrink-0 text-[rgba(60,60,67,0.3)] w-[32px]" style={{ fontVariationSettings: "'wdth' 100" }}>
            <p className="leading-[18px]">수</p>
          </div>
          <div className="flex flex-col h-[18px] justify-center relative shrink-0 text-[rgba(60,60,67,0.3)] w-[32px]" style={{ fontVariationSettings: "'wdth' 100" }}>
            <p className="leading-[18px]">목</p>
          </div>
          <div className="flex flex-col h-[18px] justify-center relative shrink-0 text-[rgba(60,60,67,0.3)] w-[32px]" style={{ fontVariationSettings: "'wdth' 100" }}>
            <p className="leading-[18px]">금</p>
          </div>
          <div className="flex flex-col h-[18px] justify-center relative shrink-0 text-[rgba(60,60,67,0.3)] w-[32px]" style={{ fontVariationSettings: "'wdth' 100" }}>
            <p className="leading-[18px]">토</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Day() {
  return (
    <div className="relative shrink-0 size-[44px]" data-name="Day">
      <div className="absolute flex flex-col font-['SF_Pro:Regular',sans-serif] font-normal justify-center leading-[0] left-1/2 size-[44px] text-[20px] text-[rgba(255,56,60,0.5)] text-center top-1/2 tracking-[-0.45px] translate-x-[-50%] translate-y-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        <p className="leading-[25px]">14</p>
      </div>
    </div>
  );
}

function Day1() {
  return (
    <div className="bg-[#08f] relative rounded-[100px] shrink-0 size-[44px]" data-name="Day">
      <div className="absolute flex flex-col font-['SF_Pro:Regular',sans-serif] font-normal justify-center leading-[0] left-1/2 size-[44px] text-[20px] text-center text-white top-1/2 tracking-[-0.45px] translate-x-[-50%] translate-y-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        <p className="leading-[25px]">15</p>
      </div>
    </div>
  );
}

function Day2() {
  return (
    <div className="relative shrink-0 size-[44px]" data-name="Day">
      <div className="absolute flex flex-col font-['SF_Pro:Regular',sans-serif] font-normal justify-center leading-[0] left-1/2 size-[44px] text-[20px] text-black text-center top-1/2 tracking-[-0.45px] translate-x-[-50%] translate-y-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        <p className="leading-[25px]">16</p>
      </div>
    </div>
  );
}

function Day3() {
  return (
    <div className="relative shrink-0 size-[44px]" data-name="Day">
      <div className="absolute flex flex-col font-['SF_Pro:Regular',sans-serif] font-normal justify-center leading-[0] left-1/2 size-[44px] text-[20px] text-black text-center top-1/2 tracking-[-0.45px] translate-x-[-50%] translate-y-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        <p className="leading-[25px]">17</p>
      </div>
    </div>
  );
}

function Day4() {
  return (
    <div className="relative shrink-0 size-[44px]" data-name="Day">
      <div className="absolute flex flex-col font-['SF_Pro:Regular',sans-serif] font-normal justify-center leading-[0] left-1/2 size-[44px] text-[20px] text-black text-center top-1/2 tracking-[-0.45px] translate-x-[-50%] translate-y-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        <p className="leading-[25px]">18</p>
      </div>
    </div>
  );
}

function Day5() {
  return (
    <div className="relative shrink-0 size-[44px]" data-name="Day">
      <div className="absolute flex flex-col font-['SF_Pro:Regular',sans-serif] font-normal justify-center leading-[0] left-1/2 size-[44px] text-[20px] text-black text-center top-1/2 tracking-[-0.45px] translate-x-[-50%] translate-y-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        <p className="leading-[25px]">19</p>
      </div>
    </div>
  );
}

function Day6() {
  return (
    <div className="relative shrink-0 size-[44px]" data-name="Day">
      <div className="absolute flex flex-col font-['SF_Pro:Regular',sans-serif] font-normal justify-center leading-[0] left-1/2 size-[44px] text-[20px] text-black text-center top-1/2 tracking-[-0.45px] translate-x-[-50%] translate-y-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        <p className="leading-[25px]">20</p>
      </div>
    </div>
  );
}

function Week() {
  return (
    <div className="h-[44px] relative shrink-0 w-full" data-name="Week 3">
      <div className="size-full">
        <div className="content-stretch flex items-start justify-between px-[11px] py-0 relative size-full">
          <Day />
          <Day1 />
          <Day2 />
          <Day3 />
          <Day4 />
          <Day5 />
          <Day6 />
        </div>
      </div>
    </div>
  );
}

function Frame6() {
  return (
    <div className="content-stretch flex flex-col gap-[10px] items-start relative shrink-0 w-full">
      <DateHeader />
      <Week />
    </div>
  );
}

function Frame7() {
  return (
    <div className="absolute content-stretch flex flex-col h-[126px] items-start left-[calc(50%+0.19px)] rounded-[13px] top-[130px] translate-x-[-50%] w-[402px]">
      <Frame8 />
      <Frame6 />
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
    <div className="bg-[#f1f3f5] relative size-full" data-name="캘린더">
      <Frame />
      <Frame5 />
      <Frame7 />
      <StatusBarIPhone />
    </div>
  );
}