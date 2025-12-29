import svgPaths from "./svg-nny1mxa0lh";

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
        크레딧 충전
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
    <div className="absolute bg-white content-stretch flex flex-col gap-[4px] h-[76px] items-center justify-center leading-[22px] left-[28.5px] overflow-clip p-[8px] rounded-[8px] text-[17px] text-nowrap top-[173px] w-[168px]">
      <p className="font-['SF_Pro:Medium',sans-serif] font-[510] relative shrink-0 text-[#111]" style={{ fontVariationSettings: "'wdth' 100" }}>
        1시간
      </p>
      <p className="font-['SF_Pro:Semibold',sans-serif] font-[590] relative shrink-0 text-[#08f] text-center" style={{ fontVariationSettings: "'wdth' 100" }}>
        2,500원
      </p>
    </div>
  );
}

function Frame1() {
  return (
    <div className="absolute bg-white content-stretch flex flex-col gap-[4px] h-[76px] items-center justify-center leading-[22px] left-[calc(50%+5.5px)] overflow-clip p-[8px] rounded-[8px] text-[17px] text-center text-nowrap top-[173px] w-[167px]">
      <p className="font-['SF_Pro:Medium',sans-serif] font-[510] relative shrink-0 text-[#111]" style={{ fontVariationSettings: "'wdth' 100" }}>
        5시간
      </p>
      <p className="font-['SF_Pro:Semibold',sans-serif] font-[590] relative shrink-0 text-[#08f]" style={{ fontVariationSettings: "'wdth' 100" }}>
        12,500원
      </p>
    </div>
  );
}

function Frame3() {
  return (
    <div className="absolute bg-white content-stretch flex flex-col gap-[4px] h-[77px] items-center justify-center leading-[22px] left-[28.5px] overflow-clip p-[8px] rounded-[8px] text-[17px] text-nowrap top-[255px] w-[168px]">
      <p className="font-['SF_Pro:Medium',sans-serif] font-[510] relative shrink-0 text-[#111]" style={{ fontVariationSettings: "'wdth' 100" }}>
        10시간
      </p>
      <p className="font-['SF_Pro:Semibold',sans-serif] font-[590] relative shrink-0 text-[#08f]" style={{ fontVariationSettings: "'wdth' 100" }}>
        19,800원
      </p>
    </div>
  );
}

function Frame2() {
  return (
    <div className="absolute bg-white content-stretch flex flex-col gap-[4px] h-[77px] items-center justify-center leading-[22px] left-[calc(50%+5.5px)] overflow-clip p-[8px] rounded-[8px] text-[17px] text-nowrap top-[255px] w-[167px]">
      <p className="font-['SF_Pro:Medium',sans-serif] font-[510] relative shrink-0 text-[#111]" style={{ fontVariationSettings: "'wdth' 100" }}>
        100시간
      </p>
      <p className="font-['SF_Pro:Semibold',sans-serif] font-[590] relative shrink-0 text-[#08f] text-center" style={{ fontVariationSettings: "'wdth' 100" }}>
        168,000원
      </p>
    </div>
  );
}

function CreditCard() {
  return (
    <div className="relative shrink-0 size-[24px]" data-name="credit-card">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
        <g id="credit-card">
          <path d={svgPaths.p3017f500} id="Vector" stroke="var(--stroke-0, white)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          <path d="M1 10H23" id="Vector_2" stroke="var(--stroke-0, white)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}

function Frame4() {
  return (
    <div className="absolute bg-[#ced4da] content-stretch flex gap-[10px] h-[45px] items-center justify-center left-[calc(50%+0.5px)] overflow-clip rounded-[13px] top-[calc(50%-24.5px)] translate-x-[-50%] translate-y-[-50%] w-[345px]">
      <CreditCard />
      <p className="font-['SF_Pro:Medium',sans-serif] font-[510] leading-[22px] relative shrink-0 text-[14px] text-center text-nowrap text-white" style={{ fontVariationSettings: "'wdth' 100" }}>
        금액을 선택하세요.
      </p>
    </div>
  );
}

function Frame5() {
  return (
    <div className="absolute content-stretch flex flex-col font-['SF_Pro:Medium',sans-serif] font-[510] items-start left-[17px] overflow-clip text-[#868e96] top-[452px] w-[287px]">
      <p className="leading-[22px] relative shrink-0 text-[14px] text-nowrap" style={{ fontVariationSettings: "'wdth' 100" }}>
        결제 안내
      </p>
      <ul className="block leading-[0] min-w-full relative shrink-0 text-[11px] w-[min-content]" style={{ fontVariationSettings: "'wdth' 100" }}>
        <li className="mb-0 ms-[16.5px]">
          <span className="leading-[22px]">신용카드, 체크카드, 계좌이체 가능</span>
        </li>
        <li className="mb-0 ms-[16.5px]">
          <span className="leading-[22px]">결제 내역은 사용내역에서 확인 가능</span>
        </li>
        <li className="mb-0 ms-[16.5px]">
          <span className="leading-[22px]">환불은 결제 후 7일 이내 가능</span>
        </li>
        <li className="ms-[16.5px]">
          <span className="leading-[22px]">미사용 크레딧은 무기한 보관됩니다</span>
        </li>
      </ul>
    </div>
  );
}

function Frame6() {
  return (
    <div className="absolute content-stretch flex flex-col font-['SF_Pro:Medium',sans-serif] font-[510] items-start left-[17px] overflow-clip text-[#868e96] text-nowrap top-[573px]">
      <p className="leading-[22px] relative shrink-0 text-[14px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        크레딧 충전 요금표
      </p>
      <ul className="block leading-[0] relative shrink-0 text-[11px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        <li className="mb-0 ms-[16.5px]">
          <span className="leading-[22px]">1시간: 2,500원</span>
        </li>
        <li className="mb-0 ms-[16.5px]">
          <span className="leading-[22px]">5시간: 12,500원</span>
        </li>
        <li className="mb-0 ms-[16.5px]">
          <span className="leading-[22px]">10시간: 19,800원 (기본 패키지)</span>
        </li>
        <li className="ms-[16.5px]">
          <span className="leading-[22px]">100시간: 168,000원</span>
        </li>
      </ul>
    </div>
  );
}

function Frame7() {
  return (
    <div className="absolute content-stretch flex flex-col font-['SF_Pro:Medium',sans-serif] font-[510] items-start left-[17px] overflow-clip text-[#868e96] text-nowrap top-[694px]">
      <p className="leading-[22px] relative shrink-0 text-[14px]" style={{ fontVariationSettings: "'wdth' 100" }}>{` 데이터 보관 요금표`}</p>
      <ul className="block leading-[0] relative shrink-0 text-[11px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        <li className="mb-0 ms-[16.5px]">
          <span className="leading-[22px]">음성 회의록 1TB/년: 99,000원</span>
        </li>
        <li className="mb-0 ms-[16.5px]">
          <span className="leading-[22px]">회의록 문서 1년 보관: 무료 (1TB 구매 시)</span>
        </li>
        <li className="mb-0 ms-[16.5px]">
          <span className="leading-[22px]">30일 이내 음성 파일 보관: 무료</span>
        </li>
        <li className="ms-[16.5px]">
          <span className="leading-[22px]">30일 이후 보관: 1GB당 1만원/월</span>
        </li>
      </ul>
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
    <div className="bg-[#f1f3f5] relative size-full" data-name="충전">
      <ToolbarTopIPhone />
      <Frame />
      <Frame1 />
      <Frame3 />
      <Frame2 />
      <p className="absolute font-['SF_Pro:Medium',sans-serif] font-[510] leading-[22px] left-[134px] text-[#868e96] text-[11px] text-center text-nowrap top-[338px] translate-x-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        * 10시간 기준 19,800원으로 충전 가능합니다
      </p>
      <p className="absolute font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[22px] left-[67.5px] text-[#111] text-[17px] text-center text-nowrap top-[140px] translate-x-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        회의 시간 충전
      </p>
      <Frame4 />
      <Frame5 />
      <Frame6 />
      <Frame7 />
      <StatusBarIPhone />
    </div>
  );
}