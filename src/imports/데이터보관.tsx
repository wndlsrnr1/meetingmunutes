import svgPaths from "./svg-t748s6rvps";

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

function Frame3() {
  return (
    <div className="absolute content-stretch flex font-['SF_Pro:Semibold',sans-serif] font-[590] gap-[6px] items-center leading-[1.2] left-[160px] text-[#868e96] text-[11px] text-center text-nowrap top-[113px]">
      <p className="relative shrink-0" style={{ fontVariationSettings: "'wdth' 100" }}>
        2025.05.15~2026.05.15
      </p>
      <p className="relative shrink-0" style={{ fontVariationSettings: "'wdth' 100" }}>
        갱신됨
      </p>
    </div>
  );
}

function Frame2() {
  return (
    <div className="absolute bg-white h-[160px] left-1/2 overflow-clip rounded-[11px] top-[173px] translate-x-[-50%] w-[370px]">
      <div className="absolute flex items-center justify-center left-[calc(50%-105px)] size-[90px] top-1/2 translate-x-[-50%] translate-y-[-50%]" style={{ "--transform-inner-width": "0", "--transform-inner-height": "0" } as React.CSSProperties}>
        <div className="flex-none rotate-[270deg]">
          <div className="relative size-[90px]">
            <div className="absolute inset-[2.45%_0_0_0]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 90 87.7976">
                <path d={svgPaths.pf9d8700} fill="var(--fill-0, #0088FF)" id="Ellipse 2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute flex items-center justify-center left-[calc(50%-105px)] size-[90px] top-1/2 translate-x-[-50%] translate-y-[-50%]" style={{ "--transform-inner-width": "300", "--transform-inner-height": "150" } as React.CSSProperties}>
        <div className="flex-none rotate-[270deg]">
          <div className="relative size-[90px]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 90 90">
              <path d={svgPaths.p11df5f80} fill="var(--fill-0, #0088FF)" fillOpacity="0.1" id="Ellipse 3" />
            </svg>
          </div>
        </div>
      </div>
      <p className="absolute font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[1.2] left-[224px] text-[#111] text-[14px] text-center text-nowrap top-[35px] translate-x-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        1TB 중 0.7TB 사용됨
      </p>
      <p className="absolute font-['SF_Pro:Regular',sans-serif] font-normal leading-[22px] left-[209.5px] text-[#111] text-[14px] text-center text-nowrap top-[53px] translate-x-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        음성 회의록 보관
      </p>
      <p className="absolute font-['SF_Pro:Regular',sans-serif] font-normal leading-[22px] left-[209.5px] text-[#111] text-[14px] text-center text-nowrap top-[75px] translate-x-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        회의록 문서 보관
      </p>
      <Frame3 />
    </div>
  );
}

function ChevronRight() {
  return (
    <div className="relative shrink-0 size-[24px]" data-name="chevron-right">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
        <g id="chevron-right">
          <path d="M9 18L15 12L9 6" id="Vector" stroke="var(--stroke-0, #111111)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}

function Frame6() {
  return (
    <div className="absolute content-stretch flex gap-[4px] items-center left-[288px] top-1/2 translate-y-[-50%]">
      <p className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[1.2] relative shrink-0 text-[#111] text-[14px] text-nowrap tracking-[-0.08px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        486GB
      </p>
      <ChevronRight />
    </div>
  );
}

function Frame4() {
  return (
    <div className="absolute h-[49px] left-[16px] overflow-clip top-[388px] w-[370px]">
      <Frame6 />
      <p className="absolute font-['SF_Pro:Regular',sans-serif] font-normal leading-[1.2] left-[30px] text-[#111] text-[14px] text-nowrap top-[calc(50%-8.5px)] tracking-[-0.08px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        음성 회의록
      </p>
    </div>
  );
}

function ChevronRight1() {
  return (
    <div className="relative shrink-0 size-[24px]" data-name="chevron-right">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
        <g id="chevron-right">
          <path d="M9 18L15 12L9 6" id="Vector" stroke="var(--stroke-0, #111111)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}

function Frame7() {
  return (
    <div className="absolute content-stretch flex gap-[4px] items-center left-[288px] top-[12.5px]">
      <p className="font-['SF_Pro:Regular',sans-serif] font-normal leading-[1.2] relative shrink-0 text-[#111] text-[14px] text-nowrap tracking-[-0.08px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        214GB
      </p>
      <ChevronRight1 />
    </div>
  );
}

function Frame5() {
  return (
    <div className="absolute h-[49px] left-[16px] overflow-clip top-[437px] w-[370px]">
      <Frame7 />
      <p className="absolute font-['SF_Pro:Regular',sans-serif] font-normal leading-[1.2] left-[30px] text-[#111] text-[14px] text-nowrap top-[calc(50%-8.5px)] tracking-[-0.08px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        회의록 문서
      </p>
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
    <div className="bg-[#f1f3f5] relative size-full" data-name="데이터 보관">
      <Frame />
      <p className="absolute font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[22px] left-[73.5px] text-[#111] text-[17px] text-center text-nowrap top-[130px] translate-x-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        데이터 저장공간
      </p>
      <Frame2 />
      <p className="absolute font-['SF_Pro:Regular',sans-serif] font-normal leading-[1.2] left-[16px] text-[#111] text-[14px] text-nowrap top-[360px] tracking-[-0.08px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        용량
      </p>
      <Frame4 />
      <Frame5 />
      <StatusBarIPhone />
    </div>
  );
}