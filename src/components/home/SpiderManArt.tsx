/**
 * Original high-detail Spider-Verse comic-book & watercolor ink Spider-Man bust
 * illustration (400x500 coordinate space aligned 1:1 with the unmasked reveal).
 */
export function SpiderManArt() {
  return (
    <svg
      viewBox="0 0 400 500"
      className="h-full w-full"
      role="img"
      aria-label="Spider-Verse comic-illustrated masked Spider-Man portrait"
    >
      <defs>
        {/* Deep dark Stark/Spider-Verse canvas */}
        <radialGradient id="svCanvasBg" cx="50%" cy="42%" r="68%">
          <stop offset="0%" stopColor="#121C36" />
          <stop offset="52%" stopColor="#070D1C" />
          <stop offset="100%" stopColor="#04070F" />
        </radialGradient>

        {/* Heroic Crimson Mask & Suit Volume Gradients */}
        <radialGradient id="svMaskRed" cx="44%" cy="34%" r="62%">
          <stop offset="0%" stopColor="#FF2E5B" />
          <stop offset="48%" stopColor="#E60036" />
          <stop offset="82%" stopColor="#990024" />
          <stop offset="100%" stopColor="#4A0012" />
        </radialGradient>

        <linearGradient id="svTorsoRed" x1="25%" y1="0%" x2="75%" y2="100%">
          <stop offset="0%" stopColor="#FF1A4D" />
          <stop offset="55%" stopColor="#C8002E" />
          <stop offset="100%" stopColor="#5C0015" />
        </linearGradient>

        <linearGradient id="svSuitBlueL" x1="0%" y1="15%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#26A0FF" />
          <stop offset="45%" stopColor="#1066D6" />
          <stop offset="100%" stopColor="#051B42" />
        </linearGradient>

        <linearGradient id="svSuitBlueR" x1="100%" y1="15%" x2="0%" y2="85%">
          <stop offset="0%" stopColor="#00D9FF" />
          <stop offset="42%" stopColor="#1270E3" />
          <stop offset="100%" stopColor="#051B42" />
        </linearGradient>

        {/* Watercolor/Ink Splatter Glows */}
        <radialGradient id="svSplashRed" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF003C" stopOpacity="0.65" />
          <stop offset="65%" stopColor="#FF003C" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#FF003C" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="svSplashBlue" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#168BFF" stopOpacity="0.58" />
          <stop offset="65%" stopColor="#00D9FF" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#00D9FF" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="svSplashCyan" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#00D9FF" stopOpacity="0" />
        </radialGradient>

        {/* Comic Ben-Day Halftone Pattern */}
        <pattern id="svHalftoneDots" width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.25" fill="#050810" fillOpacity="0.42" />
        </pattern>

        <pattern id="svHalftoneCyan" width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="1.15" fill="#00D9FF" fillOpacity="0.26" />
        </pattern>

        {/* Subtle organic ink-edge filter for background splashes */}
        <filter id="svInkEdge" x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="14" />
        </filter>

        {/* Clip to torso & head silhouettes for clean shading */}
        <clipPath id="svHeadClip">
          <path d="M132,178 C130,108 160,72 200,72 C240,72 270,108 268,178 C267,226 242,272 214,288 C205,293 195,293 186,288 C158,272 133,226 132,178 Z" />
        </clipPath>

        <clipPath id="svChestClip">
          <path d="M138,312 C164,302 184,298 200,298 C216,298 236,302 262,312 L274,344 C260,398 236,448 200,486 C164,448 140,398 126,344 Z" />
        </clipPath>
      </defs>

      {/* Base Canvas */}
      <rect width="400" height="500" fill="url(#svCanvasBg)" />

      {/* Spider-Verse Watercolor / Ink Splatter Aura */}
      <g filter="url(#svInkEdge)">
        <ellipse cx="122" cy="180" rx="132" ry="140" fill="url(#svSplashRed)" />
        <ellipse cx="282" cy="195" rx="132" ry="145" fill="url(#svSplashBlue)" />
        <ellipse cx="205" cy="110" rx="115" ry="90" fill="url(#svSplashCyan)" />
        <ellipse cx="200" cy="360" rx="165" ry="125" fill="url(#svSplashBlue)" opacity="0.7" />
      </g>

      {/* Comic Halftone Burst & Speed Lines */}
      <circle cx="200" cy="195" r="168" fill="url(#svHalftoneCyan)" opacity="0.65" />
      <g stroke="#00D9FF" strokeOpacity="0.16" strokeWidth="1.2">
        <line x1="200" y1="190" x2="18" y2="28" />
        <line x1="200" y1="190" x2="382" y2="28" />
        <line x1="200" y1="190" x2="8" y2="210" />
        <line x1="200" y1="190" x2="392" y2="210" />
        <line x1="200" y1="190" x2="35" y2="335" />
        <line x1="200" y1="190" x2="365" y2="335" />
      </g>

      {/* Dynamic Paint Splatters */}
      <g opacity="0.82">
        <circle cx="62" cy="112" r="5" fill="#FF003C" />
        <circle cx="76" cy="96" r="2.5" fill="#FF003C" />
        <circle cx="48" cy="144" r="3" fill="#00D9FF" />
        <circle cx="338" cy="118" r="5.5" fill="#00D9FF" />
        <circle cx="322" cy="96" r="2.5" fill="#168BFF" />
        <circle cx="352" cy="150" r="3" fill="#FF003C" />
        <circle cx="88" cy="296" r="4" fill="#FFCC00" opacity="0.75" />
        <circle cx="318" cy="290" r="3.5" fill="#00D9FF" />
      </g>

      {/* ================= HEROIC SHOULDERS, ARMS & TORSO ================= */}
      {/* Left & Right Muscular Deltoids / Arms (Electric Blue) */}
      <path
        d="M42,500 C38,425 56,358 104,326 C120,315 138,308 158,304 L168,364 L112,500 Z"
        fill="url(#svSuitBlueL)"
        stroke="#050810"
        strokeWidth="3.2"
      />
      <path
        d="M358,500 C362,425 344,358 296,326 C280,315 262,308 242,304 L232,364 L288,500 Z"
        fill="url(#svSuitBlueR)"
        stroke="#050810"
        strokeWidth="3.2"
      />

      {/* Forearm / Bicep Red Accent Stripes */}
      <path
        d="M64,500 C68,432 82,388 108,356 L124,368 C102,402 90,446 88,500 Z"
        fill="url(#svTorsoRed)"
        stroke="#050810"
        strokeWidth="2.5"
      />
      <path
        d="M336,500 C332,432 318,388 292,356 L276,368 C298,402 310,446 312,500 Z"
        fill="url(#svTorsoRed)"
        stroke="#050810"
        strokeWidth="2.5"
      />

      {/* Lower Torso Blue Waist/Ribs */}
      <path
        d="M98,500 L122,362 L278,362 L302,500 Z"
        fill="#0A2B66"
        stroke="#050810"
        strokeWidth="3"
      />

      {/* Muscular Trapezius & Red Chest Armor Panel */}
      <path
        d="M110,334 C138,306 168,296 200,296 C232,296 262,306 290,334 L276,374 C258,418 232,458 200,492 C168,458 142,418 124,374 Z"
        fill="url(#svTorsoRed)"
        stroke="#050810"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />

      {/* Chest Muscle Contouring & Halftone Shading */}
      <g clipPath="url(#svChestClip)">
        {/* Subtle halftone shadow across lower chest */}
        <path d="M118,390 Q200,425 282,390 L282,500 L118,500 Z" fill="url(#svHalftoneDots)" />
        {/* Pectoral muscle ink lines */}
        <path
          d="M132,356 Q166,376 198,368 M268,356 Q234,376 202,368"
          fill="none"
          stroke="#050810"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.7"
        />
        {/* Curved chest webbing */}
        <g stroke="#050810" strokeOpacity="0.6" strokeWidth="1.35" fill="none">
          <line x1="200" y1="296" x2="200" y2="492" />
          <path d="M174,302 Q165,375 154,442" />
          <path d="M226,302 Q235,375 246,442" />
          <path d="M142,316 Q135,365 130,410" />
          <path d="M258,316 Q265,365 270,410" />
          <path d="M126,348 Q200,368 274,348" />
          <path d="M138,386 Q200,408 262,386" />
          <path d="M158,426 Q200,446 242,426" />
        </g>
      </g>

      {/* Sharp Spider-Verse Chest Emblem */}
      <g transform="translate(200 392)">
        {/* Upper & lower body */}
        <ellipse cx="0" cy="-12" rx="6.5" ry="9" fill="#050810" />
        <path d="M0,-4 C6,-2 9,8 6,18 C3,25 0,28 0,28 C0,28 -3,25 -6,18 C-9,8 -6,-2 0,-4 Z" fill="#050810" />
        {/* 8 angular Spider legs */}
        <path
          d="M-5,-14 L-19,-32 L-28,-46 M5,-14 L19,-32 L28,-46
             M-6,-8 L-26,-16 L-38,-30 M6,-8 L26,-16 L38,-30
             M-6,0 L-28,10 L-36,30 M6,0 L28,10 L36,30
             M-5,8 L-18,26 L-24,46 M5,8 L18,26 L24,46"
          fill="none"
          stroke="#050810"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Crisp white/cyan highlight edge */}
        <ellipse cx="-2" cy="-14" rx="1.6" ry="3" fill="#FF003C" opacity="0.65" />
      </g>

      {/* ================= SCULPTED NECK & MASKED HEAD ================= */}
      {/* Athletic Neck with muscle tendons */}
      <path
        d="M170,270 L230,270 L236,312 C215,322 185,322 164,312 Z"
        fill="#A30025"
        stroke="#050810"
        strokeWidth="3.2"
      />
      <path
        d="M180,282 Q186,300 182,314 M220,282 Q214,300 218,314"
        fill="none"
        stroke="#050810"
        strokeWidth="2"
        opacity="0.65"
      />
      {/* Chin shadow on neck */}
      <path d="M170,272 Q200,298 230,272 L230,286 Q200,308 170,286 Z" fill="#050810" opacity="0.55" />

      {/* Sculpted Masked Head Silhouette (cheekbones + tapered heroic jaw) */}
      <path
        d="M132,178 C130,108 160,72 200,72 C240,72 270,108 268,178 C267,226 242,272 214,288 C205,293 195,293 186,288 C158,272 133,226 132,178 Z"
        fill="url(#svMaskRed)"
        stroke="#050810"
        strokeWidth="3.6"
      />

      {/* Head Curvature Shading, Halftone & Spherical Webbing */}
      <g clipPath="url(#svHeadClip)">
        {/* Comic halftone shadow along right jaw & temples */}
        <path
          d="M220,76 C265,98 274,175 256,238 C242,276 218,292 198,294 C224,264 236,216 238,168 C240,122 232,94 220,76 Z"
          fill="url(#svHalftoneDots)"
        />
        {/* Rim light on left & right edge */}
        <path
          d="M134,176 C133,120 156,82 194,75"
          fill="none"
          stroke="#FF5C82"
          strokeWidth="3.5"
          opacity="0.7"
        />
        <path
          d="M266,176 C267,120 244,82 206,75"
          fill="none"
          stroke="#00D9FF"
          strokeWidth="3"
          opacity="0.65"
        />

        {/* Contoured 3D Spherical Webbing radiating from Nose Bridge (200, 194) */}
        <g stroke="#050810" strokeWidth="1.55" strokeOpacity="0.78" fill="none">
          {/* Vertical center & brow spokes */}
          <line x1="200" y1="70" x2="200" y2="294" />
          <path d="M200,194 Q175,126 164,74" />
          <path d="M200,194 Q225,126 236,74" />
          <path d="M200,194 Q156,144 132,118" />
          <path d="M200,194 Q244,144 268,118" />
          {/* Horizontal & cheek spokes */}
          <path d="M200,194 Q162,192 128,184" />
          <path d="M200,194 Q238,192 272,184" />
          {/* Lower jaw spokes */}
          <path d="M200,194 Q165,222 142,248" />
          <path d="M200,194 Q235,222 258,248" />
          <path d="M200,194 Q182,245 174,286" />
          <path d="M200,194 Q218,245 226,286" />

          {/* Concentric curved web rings */}
          <ellipse cx="200" cy="192" rx="22" ry="26" />
          <ellipse cx="200" cy="190" rx="42" ry="54" />
          <ellipse cx="200" cy="186" rx="60" ry="82" />
          <ellipse cx="200" cy="182" rx="78" ry="112" />
        </g>

        {/* Subtle nose-bridge & brow contour shadows */}
        <path
          d="M188,188 Q200,196 212,188"
          fill="none"
          stroke="#050810"
          strokeWidth="2"
          opacity="0.55"
        />
      </g>

      {/* Iconic Expressive Spider-Man Eye Lenses */}
      {/* Left Eye */}
      <g>
        <path
          d="M142,147 C165,147 185,163 194,187 C173,198 150,191 141,171 C138,163 138,154 142,147 Z"
          fill="#050810"
        />
        <path
          d="M148,154 C166,155 180,167 187,183 C171,190 155,185 147,170 C145,164 145,158 148,154 Z"
          fill="#F5F7FA"
        />
        {/* Lens cyan HUD reflection & inner contour */}
        <path
          d="M151,158 C164,159 175,167 181,178"
          fill="none"
          stroke="#00D9FF"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.75"
        />
      </g>

      {/* Right Eye (subtle expressive squint asymmetry for Spider-Verse character) */}
      <g>
        <path
          d="M258,145 C235,146 215,162 206,187 C227,198 250,191 259,171 C262,163 262,153 258,145 Z"
          fill="#050810"
        />
        <path
          d="M252,152 C234,154 220,167 213,183 C229,190 245,185 253,170 C255,164 255,157 252,152 Z"
          fill="#F5F7FA"
        />
        <path
          d="M249,156 C236,158 225,167 219,178"
          fill="none"
          stroke="#00D9FF"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.75"
        />
      </g>

      {/* Dramatic Shoulder Rim Highlights */}
      <path
        d="M44,442 C52,374 86,334 134,314"
        fill="none"
        stroke="#FF003C"
        strokeWidth="2.2"
        opacity="0.55"
      />
      <path
        d="M356,442 C348,374 314,334 266,314"
        fill="none"
        stroke="#00D9FF"
        strokeWidth="2.4"
        opacity="0.65"
      />
    </svg>
  );
}
