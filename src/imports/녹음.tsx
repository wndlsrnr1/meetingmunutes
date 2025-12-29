import svgPaths from "./svg-xzp7png9nq";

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
        음성 기록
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

function Frame1() {
  return (
    <div className="absolute h-[58px] left-1/2 top-[5px] translate-x-[-50%] w-[402px]">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 402 58">
        <g id="Frame 1171277576">
          <line id="Line" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="6" x2="6" y1="40.616" y2="17.3839" />
          <line id="Line_2" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="14" x2="14" y1="37.1516" y2="20.8483" />
          <line id="Line_3" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="22" x2="22" y1="40.3693" y2="17.6306" />
          <line id="Line_4" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="30" x2="30" y1="34.2384" y2="23.7616" />
          <line id="Line_5" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="38" x2="38" y1="27.5667" y2="30.4333" />
          <line id="Line_6" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="46" x2="46" y1="36.8417" y2="21.1584" />
          <line id="Line_7" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="54" x2="54" y1="36.1671" y2="21.8328" />
          <line id="Line_8" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="62" x2="62" y1="29.9384" y2="28.0615" />
          <line id="Line_9" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="70" x2="70" y1="29.8258" y2="28.1741" />
          <line id="Line_10" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="78" x2="78" y1="35.8704" y2="22.1297" />
          <line id="Line_11" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="86" x2="86" y1="44.7401" y2="13.2599" />
          <line id="Line_12" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="94" x2="94" y1="42.8864" y2="15.1137" />
          <line id="Line_13" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="102" x2="102" y1="41.6764" y2="16.3236" />
          <line id="Line_14" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="110" x2="110" y1="38.1422" y2="19.8577" />
          <line id="Line_15" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="118" x2="118" y1="34.9946" y2="23.0053" />
          <line id="Line_16" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="126" x2="126" y1="33.8759" y2="24.1242" />
          <line id="Line_17" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="134" x2="134" y1="42.3875" y2="15.6124" />
          <line id="Line_18" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="142" x2="142" y1="28.4801" y2="29.52" />
          <line id="Line_19" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="150" x2="150" y1="29.1102" y2="28.8897" />
          <line id="Line_20" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="158" x2="158" y1="39.2427" y2="18.7573" />
          <line id="Line_21" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="166" x2="166" y1="33.3617" y2="24.6384" />
          <line id="Line_22" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="174" x2="174" y1="28.9695" y2="29.0304" />
          <line id="Line_23" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="182" x2="182" y1="32.2855" y2="25.7144" />
          <line id="Line_24" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="190" x2="190" y1="29.4475" y2="28.5524" />
          <line id="Line_25" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="198" x2="198" y1="41.0138" y2="16.9861" />
          <line id="Line_26" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="206" x2="206" y1="30.0253" y2="27.9748" />
          <line id="Line_27" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="214" x2="214" y1="41.6909" y2="16.3089" />
          <line id="Line_28" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="222" x2="222" y1="40.6771" y2="17.3227" />
          <line id="Line_29" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="230" x2="230" y1="44.3692" y2="13.6309" />
          <line id="Line_30" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="238" x2="238" y1="41.6531" y2="16.3469" />
          <line id="Line_31" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="246" x2="246" y1="44.5255" y2="13.4744" />
          <line id="Line_32" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="254" x2="254" y1="34.7243" y2="23.2757" />
          <line id="Line_33" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="262" x2="262" y1="34.202" y2="23.798" />
          <line id="Line_34" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="270" x2="270" y1="40.9843" y2="17.0158" />
          <line id="Line_35" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="278" x2="278" y1="28.5307" y2="29.4693" />
          <line id="Line_36" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="286" x2="286" y1="33.5932" y2="24.4066" />
          <line id="Line_37" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="294" x2="294" y1="29.4616" y2="28.5385" />
          <line id="Line_38" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="302" x2="302" y1="44.1489" y2="13.851" />
          <line id="Line_39" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="310" x2="310" y1="36.685" y2="21.3148" />
          <line id="Line_40" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="318" x2="318" y1="30.9065" y2="27.0934" />
          <line id="Line_41" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="326" x2="326" y1="41.4484" y2="16.5516" />
          <line id="Line_42" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="334" x2="334" y1="39.9105" y2="18.0893" />
          <line id="Line_43" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="342" x2="342" y1="28.9185" y2="29.0816" />
          <line id="Line_44" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="350" x2="350" y1="29.2617" y2="28.7382" />
          <line id="Line_45" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="358" x2="358" y1="39.9854" y2="18.0145" />
          <line id="Line_46" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="366" x2="366" y1="44.4822" y2="13.5178" />
          <line id="Line_47" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="374" x2="374" y1="36.9721" y2="21.028" />
          <line id="Line_48" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="382" x2="382" y1="35.1144" y2="22.8856" />
          <line id="Line_49" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="390" x2="390" y1="31.5866" y2="26.4135" />
          <line id="Line_50" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeWidth="4" x1="398" x2="398" y1="39.5734" y2="18.4266" />
        </g>
      </svg>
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

function ButtonLiquidGlassText() {
  return (
    <div className="absolute content-stretch flex h-[52px] items-center justify-center left-1/2 px-[20px] py-[6px] rounded-[1000px] top-0 translate-x-[-50%] w-[130px]" data-name="Button - Liquid Glass - Text">
      <Blur3 />
      <Fill1 />
      <GlassEffect1 />
    </div>
  );
}

function Pause() {
  return (
    <div className="relative shrink-0 size-[24px]" data-name="pause">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
        <g id="pause">
          <path d="M10 4H6V20H10V4Z" fill="var(--fill-0, #0088FF)" id="Vector" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          <path d="M18 4H14V20H18V4Z" fill="var(--fill-0, #0088FF)" id="Vector_2" stroke="var(--stroke-0, #0088FF)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}

function Frame3() {
  return (
    <div className="absolute content-stretch flex gap-[10px] h-[52px] items-center left-[136px] px-[53px] py-[14px] top-[110px] w-[130px]">
      <ButtonLiquidGlassText />
      <Pause />
    </div>
  );
}

function Frame2() {
  return (
    <div className="absolute bg-white bottom-0 h-[198px] left-[calc(50%-0.25px)] overflow-clip translate-x-[-50%] w-[402px]">
      <Frame1 />
      <p className="absolute font-['SF_Pro:Semibold',sans-serif] font-[590] leading-[22px] left-1/2 text-[#111] text-[28px] text-center text-nowrap top-[67px] tracking-[-0.43px] translate-x-[-50%]" style={{ fontVariationSettings: "'wdth' 100" }}>
        01:23
      </p>
      <Frame3 />
    </div>
  );
}

function Dot() {
  return <div className="bg-black rounded-[50px] shrink-0 size-[8px]" data-name="Dot 1" />;
}

function Dot1() {
  return <div className="bg-black opacity-30 rounded-[50px] shrink-0 size-[8px]" data-name="Dot 2" />;
}

function Frame() {
  return (
    <div className="absolute content-stretch flex gap-[8px] items-center justify-center left-[calc(50%-1px)] px-[12px] py-[8px] rounded-[50px] top-1/2 translate-x-[-50%] translate-y-[-50%]" data-name="Frame">
      <Dot />
      <Dot1 />
    </div>
  );
}

function PageControl() {
  return (
    <div className="absolute h-[44px] left-1/2 top-[110px] translate-x-[-50%] w-[402px]" data-name="Page control">
      <Frame />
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
    <div className="bg-[#f1f3f5] relative size-full" data-name="녹음">
      <ToolbarTopIPhone />
      <div className="absolute flex flex-col font-['Pretendard:Medium',sans-serif] justify-center leading-[0] left-[calc(50%-1.25px)] not-italic text-[#111] text-[16px] text-center text-nowrap top-[410.14px] translate-x-[-50%] translate-y-[-50%]">
        <p className="leading-[1.2]">
          {`현재 70% 정도 완료되었습니다. `}
          <br aria-hidden="true" />
          다음 주 월요일까지 베타 버전을 완성할 예정입니다.
        </p>
      </div>
      <div className="absolute flex flex-col font-['Pretendard:SemiBold',sans-serif] justify-center leading-[0] left-[calc(50%+0.25px)] not-italic text-[#111] text-[22px] text-center text-nowrap top-[264.17px] translate-x-[-50%] translate-y-[-50%]">
        <p className="leading-[1.2]">참가자 2 님이 말하고 있습니다.</p>
      </div>
      <Frame2 />
      <PageControl />
      <StatusBarIPhone />
    </div>
  );
}