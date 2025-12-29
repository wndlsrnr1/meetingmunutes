import svgPaths from "./svg-7p9jyejf2l";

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

function Frame4() {
  return (
    <div className="absolute bg-[rgba(17,17,17,0.1)] h-[34px] left-[254px] rounded-[100px] top-[60px] w-[71px]">
      <div className="content-stretch flex items-center justify-center overflow-clip px-[17px] py-[6px] relative rounded-[inherit] size-full">
        <p className="font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[1.2] relative shrink-0 text-[14px] text-center text-nowrap text-white" style={{ fontVariationSettings: "'wdth' 100" }}>
          충전
        </p>
      </div>
      <div aria-hidden="true" className="absolute border-2 border-solid border-white inset-0 pointer-events-none rounded-[100px]" />
    </div>
  );
}

function Frame2() {
  return (
    <div className="absolute h-[114px] left-1/2 overflow-clip rounded-[11px] top-[163px] translate-x-[-50%] w-[345px]" style={{ backgroundImage: "linear-gradient(92.764deg, rgb(0, 136, 255) 19.144%, rgb(79, 57, 246) 99.215%)" }}>
      <p className="absolute font-['SF_Pro:Medium',sans-serif] font-[510] leading-[22px] left-[69.5px] text-[17px] text-center text-nowrap text-white top-[20px] translate-x-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        남은 이용시간
      </p>
      <p className="absolute bottom-[54px] font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[1.2] right-[251px] text-[28px] text-center text-nowrap text-white translate-x-[50%] translate-y-[100%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        12시간 30분
      </p>
      <Frame4 />
    </div>
  );
}

function Clock() {
  return (
    <div className="absolute left-1/2 size-[22px] top-1/2 translate-x-[-50%] translate-y-[-50%]" data-name="clock">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 22 22">
        <g clipPath="url(#clip0_2195_2928)" id="clock">
          <path d={svgPaths.p34f9e600} fill="var(--fill-0, white)" id="Vector" stroke="var(--stroke-0, white)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          <path d="M11 5.5V11L14.6667 12.8333" id="Vector_2" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        </g>
        <defs>
          <clipPath id="clip0_2195_2928">
            <rect fill="white" height="22" width="22" />
          </clipPath>
        </defs>
      </svg>
    </div>
  );
}

function Frame5() {
  return (
    <div className="absolute bg-[#08f] left-[37.5px] overflow-clip rounded-[100px] size-[36px] top-[16px]">
      <Clock />
    </div>
  );
}

function Container() {
  return (
    <div className="bg-white h-[108px] relative rounded-[8px] shrink-0 w-[110px]" data-name="Container">
      <p className="absolute font-['SF_Pro:Regular',sans-serif] font-normal leading-[1.2] left-1/2 text-[#111] text-[11px] text-center text-nowrap top-[calc(50%+6px)] translate-x-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        총 이용시간
      </p>
      <p className="absolute font-['SF_Pro:Medium',sans-serif] font-[510] leading-[1.2] left-[calc(50%+0.5px)] text-[#111] text-[14px] text-center text-nowrap top-[calc(50%+26px)] translate-x-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        20시간 50분
      </p>
      <Frame5 />
    </div>
  );
}

function MessageSquare() {
  return (
    <div className="absolute left-1/2 size-[22px] top-[calc(50%+1px)] translate-x-[-50%] translate-y-[-50%]" data-name="message-square">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 22 22">
        <g id="message-square">
          <path d={svgPaths.pb2b3c00} id="Vector" stroke="var(--stroke-0, white)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          <g id="more-horizontal">
            <path d={svgPaths.p285b2300} id="Vector_2" stroke="var(--stroke-0, white)" strokeLinecap="round" strokeLinejoin="round" />
            <path d={svgPaths.p2a55d500} id="Vector_3" stroke="var(--stroke-0, white)" strokeLinecap="round" strokeLinejoin="round" />
            <path d={svgPaths.p38bc2580} id="Vector_4" stroke="var(--stroke-0, white)" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      </svg>
    </div>
  );
}

function Frame6() {
  return (
    <div className="absolute bg-[#08f] left-1/2 overflow-clip rounded-[100px] size-[36px] top-[16px] translate-x-[-50%]">
      <MessageSquare />
    </div>
  );
}

function Container1() {
  return (
    <div className="bg-white h-[108px] relative rounded-[8px] shrink-0 w-[113px]" data-name="Container">
      <p className="absolute font-['SF_Pro:Regular',sans-serif] font-normal leading-[1.2] left-1/2 text-[#111] text-[11px] text-center text-nowrap top-[60px] translate-x-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        총 회의횟수
      </p>
      <p className="absolute font-['SF_Pro:Medium',sans-serif] font-[510] leading-[1.2] left-1/2 text-[#111] text-[14px] text-center text-nowrap top-[calc(50%+26px)] translate-x-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        48회
      </p>
      <Frame6 />
    </div>
  );
}

function Frame7() {
  return (
    <div className="absolute bg-[#08f] left-[38px] overflow-clip rounded-[100px] size-[35px] top-[16px]">
      <div className="absolute flex flex-col font-['SF_Pro:Regular',sans-serif] font-normal justify-center leading-[0] left-1/2 text-[18px] text-center text-nowrap text-white top-1/2 translate-x-[-50%] translate-y-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        <p className="leading-[normal]">􀮅</p>
      </div>
    </div>
  );
}

function Container2() {
  return (
    <div className="bg-white h-[108px] relative rounded-[8px] shrink-0 w-[111px]" data-name="Container">
      <p className="absolute font-['SF_Pro:Regular',sans-serif] font-normal leading-[1.2] left-1/2 text-[#111] text-[11px] text-center text-nowrap top-[59px] translate-x-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        활성 부서
      </p>
      <p className="absolute font-['SF_Pro:Medium',sans-serif] font-[510] leading-[1.2] left-1/2 text-[#111] text-[14px] text-center text-nowrap top-[calc(50%+25px)] translate-x-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        4개
      </p>
      <Frame7 />
    </div>
  );
}

function Frame8() {
  return (
    <div className="absolute content-stretch flex gap-[6px] items-center left-1/2 top-[509px] translate-x-[-50%]">
      <Container />
      <Container1 />
      <Container2 />
    </div>
  );
}

function Graph() {
  return (
    <div className="absolute h-[160px] left-1/2 top-[670px] translate-x-[-50%] w-[345px]" data-name="graph">
      <div className="absolute inset-[-0.31%_0_-0.31%_-0.01%]">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 345.032 161">
          <g id="graph">
            <path d="M0.0318515 0.5H345.032" id="Vector 2" stroke="var(--stroke-0, #0088FF)" strokeDasharray="3 3" strokeOpacity="0.1" />
            <path d="M0.0318515 40.5H345.032" id="Vector 2.1" stroke="var(--stroke-0, #0088FF)" strokeDasharray="3 3" strokeOpacity="0.1" />
            <path d="M0.0318515 80.5H345.032" id="Vector 2.4" stroke="var(--stroke-0, #0088FF)" strokeDasharray="3 3" strokeOpacity="0.1" />
            <path d="M0.0318515 120.5H345.032" id="Vector 2.5" stroke="var(--stroke-0, #0088FF)" strokeDasharray="3 3" strokeOpacity="0.1" />
            <path d="M0.0318515 160.5H345.032" id="Vector 2.3" stroke="var(--stroke-0, #0088FF)" strokeOpacity="0.1" />
            <g id="Group 2107">
              <path d={svgPaths.p127ef360} fill="url(#paint0_linear_2195_2918)" id="Vector 4" />
              <path d={svgPaths.p234cac00} id="Vector 5" stroke="var(--stroke-0, #0088FF)" />
            </g>
          </g>
          <defs>
            <linearGradient gradientUnits="userSpaceOnUse" id="paint0_linear_2195_2918" x1="175.558" x2="175.558" y1="160.501" y2="19.5009">
              <stop stopColor="#0088FF" stopOpacity="0" />
              <stop offset="1" stopColor="#0088FF" stopOpacity="0.2" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
}

function Frame3() {
  return (
    <div className="absolute bg-white h-[126px] leading-[22px] left-1/2 overflow-clip rounded-[8px] text-center text-nowrap top-[330px] translate-x-[-50%] w-[345px]">
      <p className="absolute font-['SF_Pro:Semibold',sans-serif] font-[590] left-[82.69px] text-[#111] text-[17px] top-[18.82px] translate-x-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        <span>{`1TB/년 `}</span>
        <span className="text-[#08f]">99,000원</span>
      </p>
      <p className="absolute font-['SF_Pro:Regular',sans-serif] font-normal left-[65.69px] text-[#111] text-[14px] top-[47.8px] translate-x-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        음성 회의록 보관
      </p>
      <p className="absolute font-['SF_Pro:Regular',sans-serif] font-normal left-[76.86px] text-[#27c840] text-[14px] top-[83.09px] translate-x-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        회의록 1년 보관 무료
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
    <div className="bg-[#f1f3f5] relative size-full" data-name="크레딧">
      <Frame />
      <p className="absolute font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[22px] left-[57.5px] text-[#111] text-[17px] text-center text-nowrap top-[130px] translate-x-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        크레딧 충전
      </p>
      <p className="absolute font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[22px] left-[16px] text-[#111] text-[17px] text-nowrap top-[476px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        사용 내역
      </p>
      <p className="absolute font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[22px] left-[16px] text-[#111] text-[17px] text-nowrap top-[637px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        월별 사용량 추이
      </p>
      <Frame2 />
      <Frame8 />
      <Graph />
      <p className="absolute font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[22px] left-[75.14px] text-[#111] text-[17px] text-center text-nowrap top-[297px] translate-x-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        데이터 보관 요금
      </p>
      <Frame3 />
      <StatusBarIPhone />
    </div>
  );
}