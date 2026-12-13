export type InspirationArtworkKind = "writing" | "code" | "research";

function WritingArtwork() {
  return (
    <svg className="inspiration-svg" viewBox="0 0 640 640" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="inspiration-writing-grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="1.4" cy="1.4" r="1.4" fill="rgba(66, 48, 103, .12)" />
        </pattern>
      </defs>
      <rect width="640" height="640" fill="#F0EBFA" />
      <rect width="640" height="640" fill="url(#inspiration-writing-grid)" />
      <circle cx="500" cy="128" r="160" fill="rgba(255, 255, 255, .5)" />
      <g transform="rotate(-8 320 320)">
        <rect x="142" y="108" width="340" height="420" rx="26" fill="#D9C9F5" />
      </g>
      <g transform="rotate(5 320 320)">
        <rect x="164" y="98" width="340" height="420" rx="26" fill="#EADFFC" />
      </g>
      <g>
        <rect x="174" y="110" width="340" height="420" rx="26" fill="#FFFFFF" stroke="rgba(66, 48, 103, .14)" />
        <rect x="208" y="150" width="126" height="9" rx="4.5" fill="var(--brand)" />
        <rect x="208" y="186" width="250" height="20" rx="7" fill="var(--ink)" opacity=".9" />
        <rect x="208" y="226" width="188" height="11" rx="5.5" fill="rgba(66, 48, 103, .28)" />
        <rect x="208" y="260" width="252" height="11" rx="5.5" fill="rgba(66, 48, 103, .18)" />
        <rect x="208" y="294" width="226" height="11" rx="5.5" fill="rgba(66, 48, 103, .18)" />
        <rect x="208" y="344" width="258" height="72" rx="12" fill="#F0E8FC" />
        <rect x="228" y="366" width="182" height="9" rx="4.5" fill="var(--brand-dark)" opacity=".72" />
        <rect x="228" y="388" width="132" height="8" rx="4" fill="var(--brand-dark)" opacity=".28" />
        <rect x="208" y="446" width="214" height="11" rx="5.5" fill="rgba(66, 48, 103, .18)" />
        <rect x="208" y="480" width="156" height="11" rx="5.5" fill="rgba(66, 48, 103, .18)" />
      </g>
      <g>
        <rect x="456" y="374" width="130" height="76" rx="16" fill="#FFFFFF" stroke="rgba(66, 48, 103, .14)" />
        <circle cx="484" cy="402" r="12" fill="#DDF3E9" />
        <path d="m479 402 4 4 7-8" fill="none" stroke="#267757" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <text x="504" y="407" fill="var(--ink)" fontFamily="var(--font-sans)" fontSize="13" fontWeight="650">Revision 03</text>
        <rect x="478" y="424" width="76" height="7" rx="3.5" fill="rgba(66, 48, 103, .18)" />
      </g>
      <circle cx="116" cy="500" r="8" fill="var(--brand)" />
      <path d="M92 500h48" stroke="var(--brand)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function CodeArtwork() {
  return (
    <svg className="inspiration-svg" viewBox="0 0 640 640" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="inspiration-code-grid" width="26" height="26" patternUnits="userSpaceOnUse">
          <path d="M26 0H0v26" fill="none" stroke="rgba(55, 78, 122, .08)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="640" height="640" fill="#EDF3FB" />
      <rect width="640" height="640" fill="url(#inspiration-code-grid)" />
      <circle cx="120" cy="116" r="150" fill="rgba(255, 255, 255, .56)" />
      <rect x="74" y="96" width="492" height="448" rx="26" fill="#FFFFFF" stroke="rgba(55, 78, 122, .16)" />
      <path d="M74 146h492" stroke="rgba(55, 78, 122, .14)" />
      <circle cx="108" cy="121" r="6" fill="#E88C8C" />
      <circle cx="130" cy="121" r="6" fill="#E5C56F" />
      <circle cx="152" cy="121" r="6" fill="#7BC7A0" />
      <rect x="74" y="146" width="116" height="398" fill="#F8FAFD" />
      <path d="M190 146v398" stroke="rgba(55, 78, 122, .12)" />
      <text x="96" y="184" fill="var(--ink-3)" fontFamily="var(--font-mono)" fontSize="11">PRIMA</text>
      <rect x="94" y="202" width="72" height="28" rx="7" fill="#E8E4F8" />
      <text x="106" y="221" fill="var(--brand-dark)" fontFamily="var(--font-mono)" fontSize="11">src</text>
      <text x="106" y="258" fill="var(--ink-2)" fontFamily="var(--font-mono)" fontSize="11">app.tsx</text>
      <text x="106" y="286" fill="var(--ink-2)" fontFamily="var(--font-mono)" fontSize="11">memory.ts</text>
      <text x="106" y="314" fill="var(--ink-2)" fontFamily="var(--font-mono)" fontSize="11">verify.ts</text>
      <g fontFamily="var(--font-mono)" fontSize="11">
        <text x="218" y="188" fill="#7B8498">01</text>
        <text x="250" y="188" fill="#5D4F80">const context = loadTask();</text>
        <text x="218" y="220" fill="#7B8498">02</text>
        <text x="250" y="220" fill="#357A67">{"applyChange({ files, context });"}</text>
        <text x="218" y="252" fill="#7B8498">03</text>
        <text x="250" y="252" fill="#5D4F80">assertConstraints(context);</text>
        <text x="218" y="284" fill="#7B8498">04</text>
        <text x="250" y="284" fill="#B66A5B">if (!verified) retryWithReason();</text>
      </g>
      <rect x="218" y="316" width="300" height="132" rx="14" fill="#F8FAFD" stroke="rgba(55, 78, 122, .13)" />
      <g fontFamily="var(--font-mono)" fontSize="11">
        <text x="238" y="346" fill="#B66A5B">- typeStatus = "draft"</text>
        <text x="238" y="372" fill="#357A67">+ typeStatus = "verified"</text>
        <text x="238" y="410" fill="var(--ink-3)">checkpoint: 03</text>
      </g>
      <g transform="translate(414 386)">
        <rect width="192" height="100" rx="17" fill="#FFFFFF" stroke="rgba(55, 78, 122, .16)" />
        <circle cx="28" cy="30" r="14" fill="#DDF3E9" />
        <path d="m22 30 4 4 8-9" fill="none" stroke="#267757" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <text x="52" y="35" fill="var(--ink)" fontFamily="var(--font-sans)" fontSize="13" fontWeight="650">Verification passed</text>
        <rect x="24" y="58" width="134" height="7" rx="3.5" fill="rgba(55, 78, 122, .14)" />
        <rect x="24" y="76" width="96" height="7" rx="3.5" fill="rgba(55, 78, 122, .1)" />
      </g>
      <circle cx="538" cy="302" r="24" fill="var(--brand)" />
      <path d="M527 302h22M541 294l8 8-8 8" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ResearchArtwork() {
  return (
    <svg className="inspiration-svg" viewBox="0 0 640 640" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="inspiration-research-grid" width="30" height="30" patternUnits="userSpaceOnUse">
          <circle cx="1.3" cy="1.3" r="1.3" fill="rgba(92, 63, 42, .11)" />
        </pattern>
      </defs>
      <rect width="640" height="640" fill="#FAF0E7" />
      <rect width="640" height="640" fill="url(#inspiration-research-grid)" />
      <circle cx="540" cy="148" r="172" fill="rgba(255, 255, 255, .48)" />
      <path d="M194 220C274 220 260 154 338 154H450" fill="none" stroke="rgba(92, 63, 42, .3)" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M194 312C292 312 288 334 378 334H480" fill="none" stroke="rgba(92, 63, 42, .36)" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M194 408C272 408 274 492 350 492H456" fill="none" stroke="rgba(92, 63, 42, .28)" strokeWidth="1.5" strokeLinecap="round" />
      <g>
        <rect x="76" y="164" width="206" height="310" rx="24" fill="#FFFFFF" stroke="rgba(92, 63, 42, .14)" />
        <rect x="102" y="190" width="90" height="9" rx="4.5" fill="#C37A4E" />
        <text x="102" y="234" fill="var(--ink)" fontFamily="var(--font-sans)" fontSize="15" fontWeight="650">Research brief</text>
        <rect x="102" y="256" width="144" height="8" rx="4" fill="rgba(92, 63, 42, .16)" />
        <rect x="102" y="276" width="112" height="8" rx="4" fill="rgba(92, 63, 42, .12)" />
        <rect x="102" y="314" width="150" height="54" rx="11" fill="#FFF2E7" />
        <rect x="118" y="332" width="92" height="7" rx="3.5" fill="#C37A4E" opacity=".6" />
        <rect x="118" y="348" width="64" height="6" rx="3" fill="#C37A4E" opacity=".28" />
        <rect x="102" y="388" width="144" height="8" rx="4" fill="rgba(92, 63, 42, .14)" />
        <rect x="102" y="408" width="118" height="8" rx="4" fill="rgba(92, 63, 42, .1)" />
        <rect x="102" y="438" width="76" height="20" rx="10" fill="#F0E4DA" />
      </g>
      <g>
        <rect x="390" y="116" width="180" height="90" rx="18" fill="#FFFFFF" stroke="rgba(92, 63, 42, .14)" />
        <circle cx="418" cy="144" r="12" fill="#E7E0F7" />
        <path d="M413 144h10M418 139v10" stroke="var(--brand)" strokeWidth="1.8" strokeLinecap="round" />
        <text x="440" y="149" fill="var(--ink)" fontFamily="var(--font-sans)" fontSize="13" fontWeight="650">Source note</text>
        <rect x="414" y="169" width="124" height="7" rx="3.5" fill="rgba(92, 63, 42, .14)" />
        <rect x="414" y="185" width="88" height="7" rx="3.5" fill="rgba(92, 63, 42, .1)" />
      </g>
      <g>
        <rect x="432" y="286" width="154" height="96" rx="18" fill="#FFFFFF" stroke="rgba(92, 63, 42, .14)" />
        <circle cx="462" cy="316" r="12" fill="#E3F0F7" />
        <path d="M457 316h10M462 311v10" stroke="#4B7692" strokeWidth="1.8" strokeLinecap="round" />
        <text x="484" y="321" fill="var(--ink)" fontFamily="var(--font-sans)" fontSize="13" fontWeight="650">Decision</text>
        <rect x="456" y="342" width="106" height="7" rx="3.5" fill="rgba(92, 63, 42, .14)" />
        <rect x="456" y="358" width="72" height="7" rx="3.5" fill="rgba(92, 63, 42, .1)" />
      </g>
      <g>
        <rect x="410" y="452" width="176" height="92" rx="18" fill="#FFFFFF" stroke="rgba(92, 63, 42, .14)" />
        <circle cx="438" cy="482" r="12" fill="#E6F2EA" />
        <path d="m432 482 4 4 8-9" fill="none" stroke="#3C7957" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <text x="460" y="487" fill="var(--ink)" fontFamily="var(--font-sans)" fontSize="13" fontWeight="650">Cited</text>
        <rect x="434" y="507" width="124" height="7" rx="3.5" fill="rgba(92, 63, 42, .14)" />
        <rect x="434" y="523" width="84" height="7" rx="3.5" fill="rgba(92, 63, 42, .1)" />
      </g>
      <circle cx="194" cy="220" r="7" fill="#C37A4E" />
      <circle cx="194" cy="312" r="7" fill="#C37A4E" />
      <circle cx="194" cy="408" r="7" fill="#C37A4E" />
    </svg>
  );
}

export default function InspirationArtwork({ kind }: { kind: InspirationArtworkKind }) {
  if (kind === "code") return <CodeArtwork />;
  if (kind === "research") return <ResearchArtwork />;
  return <WritingArtwork />;
}
