import { memo, useId } from 'react';
import { TILE_META } from '../game/engine';
import type { TileKind, TileSpecial } from '../game/types';

interface ConfectionPieceProps {
  kind: TileKind;
  special: TileSpecial;
}

function TruffleSvg({ uid }: { uid: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className="h-full w-full drop-shadow-[0_8px_10px_rgba(0,0,0,0.58)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-ao`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-dome`} cx="32%" cy="24%" r="74%">
          <stop offset="0%" stopColor="#BE7C50" />
          <stop offset="22%" stopColor="#7C4120" />
          <stop offset="56%" stopColor="#3B1A0B" />
          <stop offset="86%" stopColor="#1D0B04" />
          <stop offset="100%" stopColor="#4A2411" />
        </radialGradient>
        <linearGradient id={`${uid}-cup`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6E4A18" />
          <stop offset="26%" stopColor="#FBE1A0" />
          <stop offset="54%" stopColor="#C9963D" />
          <stop offset="82%" stopColor="#F1CD7B" />
          <stop offset="100%" stopColor="#5D3C12" />
        </linearGradient>
        <linearGradient id={`${uid}-gloss`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF6E5" stopOpacity="0.96" />
          <stop offset="45%" stopColor="#EBB482" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#EBB482" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Contact shadow */}
      <ellipse cx="50" cy="88" rx="30" ry="6.5" fill={`url(#${uid}-ao)`} />
      {/* Fluted 24k gold foil cup */}
      <path d="M16 58 L24 83 Q50 92 76 83 L84 58 Z" fill={`url(#${uid}-cup)`} stroke="#5F3D10" strokeWidth="1.2" />
      <path d="M27 62 L32 84 M38 64 L41 86 M50 65 L50 87 M62 64 L59 86 M73 62 L68 84" stroke="#4D2F09" strokeOpacity="0.48" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M18 60 Q50 70 82 60" fill="none" stroke="#FFF2CE" strokeOpacity="0.6" strokeWidth="1.3" />
      {/* Glossy 3D ganache dome */}
      <circle cx="50" cy="46" r="33" fill={`url(#${uid}-dome)`} />
      {/* Warm rim bounce light along bottom right */}
      <path d="M24 62 A31 31 0 0 0 76 60" fill="none" stroke="#D19462" strokeOpacity="0.38" strokeWidth="2.6" strokeLinecap="round" />
      {/* Raised glossy chocolate swirl drizzle */}
      <path d="M22 53 C36 39, 64 60, 80 42" fill="none" stroke="#1A0903" strokeWidth="6.5" strokeLinecap="round" opacity="0.68" />
      <path d="M23 51.5 C37 37.5, 64 58.5, 79 40.5" fill="none" stroke="#C5824E" strokeWidth="2" strokeLinecap="round" opacity="0.58" />
      <path d="M27 38 C43 24, 60 40, 73 29" fill="none" stroke="#B67241" strokeWidth="2.4" strokeLinecap="round" opacity="0.48" />
      {/* Rich multi-layer glass specular sheen */}
      <ellipse cx="36" cy="30" rx="14.5" ry="7.8" transform="rotate(-29 36 30)" fill={`url(#${uid}-gloss)`} />
      <ellipse cx="34" cy="27.5" rx="6.5" ry="2.8" transform="rotate(-29 34 27.5)" fill="#FFFDF8" opacity="0.86" />
      <circle cx="27" cy="40" r="2.9" fill="#FFF4DE" opacity="0.82" />
      {/* 24k gold leaf accent crown */}
      <path d="M51 20 L58 22 L63 18 L66 25 L60 30 L53 28 L49 24 Z" fill="#FFE6A3" stroke="#A6741F" strokeWidth="0.7" />
      <path d="M63 29 L68 28 L69 33 L64 34 Z" fill="#F2C86A" />
    </svg>
  );
}

function GiftBoxSvg({ uid }: { uid: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className="h-full w-full drop-shadow-[0_8px_10px_rgba(0,0,0,0.58)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-ao`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-box`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E14467" />
          <stop offset="44%" stopColor="#9E1A37" />
          <stop offset="100%" stopColor="#4F0718" />
        </linearGradient>
        <linearGradient id={`${uid}-lid`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F56684" />
          <stop offset="55%" stopColor="#B81E40" />
          <stop offset="100%" stopColor="#6D0C23" />
        </linearGradient>
        <linearGradient id={`${uid}-rib`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#A67527" />
          <stop offset="32%" stopColor="#FFF0BD" />
          <stop offset="60%" stopColor="#E0AE4E" />
          <stop offset="100%" stopColor="#7C5314" />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="88" rx="33" ry="6.5" fill={`url(#${uid}-ao)`} />
      {/* Box body with glossy bevel */}
      <rect x="19" y="42" width="62" height="44" rx="6" fill={`url(#${uid}-box)`} stroke="#5B0A1E" strokeWidth="1.2" />
      <rect x="19" y="45" width="62" height="6" fill="#2A030B" opacity="0.45" />
      {/* Box lid */}
      <rect x="15" y="29" width="70" height="17" rx="5" fill={`url(#${uid}-lid)`} stroke="#FF9DB1" strokeOpacity="0.45" strokeWidth="1" />
      {/* Glossy vertical & horizontal satin ribbons */}
      <rect x="43" y="29" width="14" height="57" fill={`url(#${uid}-rib)`} />
      <rect x="19" y="57" width="62" height="11" fill={`url(#${uid}-rib)`} />
      <rect x="45.5" y="29" width="3.2" height="57" fill="#FFF8E6" opacity="0.58" />
      <rect x="19" y="59" width="62" height="2.4" fill="#FFF8E6" opacity="0.42" />
      {/* Sculpted top bow loops */}
      <path d="M50 30 C41 10, 18 14, 27 29 C32 35, 43 32, 50 30 Z" fill={`url(#${uid}-rib)`} stroke="#7A5214" strokeWidth="1" />
      <path d="M50 30 C59 10, 82 14, 73 29 C68 35, 57 32, 50 30 Z" fill={`url(#${uid}-rib)`} stroke="#7A5214" strokeWidth="1" />
      <path d="M31 21 C36 16, 43 18, 47 26" fill="none" stroke="#FFFBEB" strokeWidth="1.8" strokeLinecap="round" opacity="0.72" />
      <path d="M69 21 C64 16, 57 18, 53 26" fill="none" stroke="#FFFBEB" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
      {/* Satin center knot */}
      <circle cx="50" cy="29.5" r="7" fill="#FBE098" stroke="#7A5214" strokeWidth="1" />
      <ellipse cx="48" cy="27" rx="3" ry="1.8" fill="#FFFFFF" opacity="0.9" />
      {/* 3D lid & box edge sheen */}
      <path d="M21 32.5 L40 32.5" stroke="#FFE1E7" strokeWidth="2.6" strokeLinecap="round" opacity="0.72" />
      <path d="M23.5 50 L23.5 79" stroke="#FFA0B4" strokeWidth="2.5" strokeLinecap="round" opacity="0.38" />
    </svg>
  );
}

function RibbonSvg({ uid }: { uid: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className="h-full w-full drop-shadow-[0_8px_10px_rgba(0,0,0,0.58)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-ao`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF7D9" />
          <stop offset="30%" stopColor="#F0C76B" />
          <stop offset="68%" stopColor="#C1892E" />
          <stop offset="100%" stopColor="#6D4710" />
        </linearGradient>
        <linearGradient id={`${uid}-gold-soft`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#7C5315" />
          <stop offset="46%" stopColor="#FAE096" />
          <stop offset="100%" stopColor="#C69138" />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="88" rx="30" ry="6" fill={`url(#${uid}-ao)`} />
      {/* Flowing glossy satin tails */}
      <path d="M44 48 L20 86 L33 80 L40 90 L51 54 Z" fill={`url(#${uid}-gold)`} stroke="#6E4710" strokeWidth="1" strokeLinejoin="round" />
      <path d="M56 48 L80 86 L67 80 L60 90 L49 54 Z" fill={`url(#${uid}-gold-soft)`} stroke="#6E4710" strokeWidth="1" strokeLinejoin="round" />
      {/* Left sculpted loop */}
      <path d="M48 45 C31 12, 6 22, 14 47 C20 64, 38 56, 48 48 Z" fill={`url(#${uid}-gold)`} stroke="#6E4710" strokeWidth="1.2" />
      <path d="M43 44 C31 27, 18 32, 24 44 C28 52, 37 49, 43 46 Z" fill="#5F3B0B" opacity="0.6" />
      {/* Right sculpted loop */}
      <path d="M52 45 C69 12, 94 22, 86 47 C80 64, 62 56, 52 48 Z" fill={`url(#${uid}-gold-soft)`} stroke="#6E4710" strokeWidth="1.2" />
      <path d="M57 44 C69 27, 82 32, 76 44 C72 52, 63 49, 57 46 Z" fill="#5F3B0B" opacity="0.6" />
      {/* Liquid-gold satin sheen highlights */}
      <path d="M17 33 C25 20, 38 22, 46 39" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" opacity="0.86" />
      <path d="M83 33 C75 20, 62 22, 54 39" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" opacity="0.78" />
      <path d="M39 55 L26 78" fill="none" stroke="#FFF9E6" strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
      {/* Sculpted pillow knot */}
      <rect x="40" y="35" width="20" height="20" rx="8" fill={`url(#${uid}-gold)`} stroke="#6E4710" strokeWidth="1.2" />
      <ellipse cx="47" cy="41.5" rx="4.5" ry="2.4" fill="#FFFFFF" opacity="0.92" />
    </svg>
  );
}

function MacaronSvg({ uid }: { uid: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className="h-full w-full drop-shadow-[0_8px_10px_rgba(0,0,0,0.58)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-ao`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-shell-top`} cx="36%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFE8F0" />
          <stop offset="38%" stopColor="#F1A1BA" />
          <stop offset="80%" stopColor="#C85E7E" />
          <stop offset="100%" stopColor="#943955" />
        </radialGradient>
        <linearGradient id={`${uid}-shell-bot`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EA8DA9" />
          <stop offset="65%" stopColor="#B84B6C" />
          <stop offset="100%" stopColor="#7C2641" />
        </linearGradient>
        <linearGradient id={`${uid}-cream`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#F5E1D2" />
          <stop offset="50%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E1BFA9" />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="87" rx="33" ry="6.5" fill={`url(#${uid}-ao)`} />
      {/* Bottom domed shell */}
      <path d="M15 61 C15 79, 32 86, 50 86 C68 86, 85 79, 85 61 Z" fill={`url(#${uid}-shell-bot)`} stroke="#78253E" strokeWidth="1.2" />
      <path d="M22 71 Q50 82 78 71" fill="none" stroke="#FFC4D6" strokeOpacity="0.32" strokeWidth="2.4" strokeLinecap="round" />
      {/* Bottom crisp ruffled pied */}
      <path d="M14 58 Q20 65 25 60 Q30 66 36 60 Q43 66 50 60 Q57 66 64 60 Q70 66 75 60 Q80 65 86 58 L83 64 Q50 70 17 64 Z" fill="#D47491" />
      {/* Velvety vanilla ganache filling */}
      <rect x="13" y="48.5" width="74" height="12" rx="6" fill={`url(#${uid}-cream)`} stroke="#C79680" strokeWidth="1" />
      <line x1="20" y1="52" x2="80" y2="52" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      {/* Top pied ruffle */}
      <path d="M14 50 Q20 44 25 50 Q31 44 37 50 Q44 44 50 50 Q56 44 63 50 Q69 44 75 50 Q80 44 86 50 Z" fill="#C96482" />
      {/* Top glossy shell */}
      <path d="M15 49 C15 23, 32 14, 50 14 C68 14, 85 23, 85 49 Z" fill={`url(#${uid}-shell-top)`} stroke="#9B3E5B" strokeWidth="1.2" />
      {/* Crisp double glass sheen */}
      <path d="M26 36 C30 23, 42 19, 57 21" fill="none" stroke="#FFFFFF" strokeWidth="4.6" strokeLinecap="round" opacity="0.86" />
      <circle cx="24" cy="42" r="2.6" fill="#FFFFFF" opacity="0.78" />
      {/* Edible gold dragee pearls */}
      <circle cx="62" cy="29" r="2.3" fill="#FCE29C" stroke="#A6741F" strokeWidth="0.5" />
      <circle cx="69" cy="34.5" r="1.8" fill="#F6D072" />
    </svg>
  );
}

function PralineSvg({ uid }: { uid: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className="h-full w-full drop-shadow-[0_8px_10px_rgba(0,0,0,0.58)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-ao`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-base`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A5E7B8" />
          <stop offset="44%" stopColor="#3B9B65" />
          <stop offset="100%" stopColor="#0E3E25" />
        </linearGradient>
        <linearGradient id={`${uid}-top`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E6FCEB" />
          <stop offset="48%" stopColor="#5EC185" />
          <stop offset="100%" stopColor="#216E44" />
        </linearGradient>
        <linearGradient id={`${uid}-facet`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="88" rx="26" ry="5.5" fill={`url(#${uid}-ao)`} />
      {/* Faceted jewel diamond praline */}
      <polygon points="50,11 86,49 50,87 14,49" fill={`url(#${uid}-base)`} stroke="#0B331E" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points="50,23 73,49 50,75 27,49" fill={`url(#${uid}-top)`} stroke="#B8F0C9" strokeOpacity="0.65" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M50 11 L50 23 M86 49 L73 49 M50 87 L50 75 M14 49 L27 49" stroke="#E4FFEC" strokeOpacity="0.6" strokeWidth="1.4" />
      {/* High-gloss bevel reflection */}
      <polygon points="50,11 50,23 27,49 14,49" fill={`url(#${uid}-facet)`} />
      <line x1="25" y1="45" x2="45" y2="23" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.82" />
      {/* 24k gold crest diamond */}
      <polygon points="50,39 60,49 50,59 40,49" fill="#FCE29C" stroke="#8C621D" strokeWidth="0.9" />
      <circle cx="47.5" cy="46.5" r="2.2" fill="#FFFFFF" opacity="0.92" />
    </svg>
  );
}

/** Special 4-in-a-Row Power-Up: Radiant 24k Golden Gift Box */
function GoldenGiftBoxSvg({ uid, gemColor }: { uid: string; gemColor: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className="h-full w-full drop-shadow-[0_0_14px_rgba(255,214,102,0.85)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-goldbox`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF6D1" />
          <stop offset="30%" stopColor="#F4C75C" />
          <stop offset="68%" stopColor="#C48721" />
          <stop offset="100%" stopColor="#7C4B0C" />
        </linearGradient>
        <linearGradient id={`${uid}-goldlid`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFDF2" />
          <stop offset="48%" stopColor="#F9D578" />
          <stop offset="100%" stopColor="#B87E1C" />
        </linearGradient>
        <linearGradient id={`${uid}-ivoryrib`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#E6CFA3" />
          <stop offset="42%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#D7B478" />
        </linearGradient>
        <radialGradient id={`${uid}-gem`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="35%" stopColor={gemColor} />
          <stop offset="100%" stopColor="#1A0E0A" />
        </radialGradient>
      </defs>
      {/* Box body */}
      <rect x="16" y="41" width="68" height="46" rx="7" fill={`url(#${uid}-goldbox)`} stroke="#6E4209" strokeWidth="1.6" />
      <rect x="16" y="45" width="68" height="6" fill="#593306" opacity="0.38" />
      {/* Overhanging gilded lid */}
      <rect x="12" y="28" width="76" height="17" rx="5" fill={`url(#${uid}-goldlid)`} stroke="#FFF8DC" strokeOpacity="0.85" strokeWidth="1.2" />
      {/* Radiant ivory-satin cross ribbon */}
      <rect x="42" y="28" width="16" height="59" fill={`url(#${uid}-ivoryrib)`} />
      <rect x="16" y="57" width="68" height="12" fill={`url(#${uid}-ivoryrib)`} />
      {/* Cross-clear direction arrows subtly embossed */}
      <path d="M22 63 L28 59.5 L28 66.5 Z M78 63 L72 59.5 L72 66.5 Z M50 79 L46.5 73 L53.5 73 Z" fill="#C48721" opacity="0.7" />
      {/* Sculpted ivory-gold double bow */}
      <path d="M50 29 C38 6, 12 10, 24 28 C30 35, 42 32, 50 29 Z" fill={`url(#${uid}-ivoryrib)`} stroke="#9E6E1E" strokeWidth="1.2" />
      <path d="M50 29 C62 6, 88 10, 76 28 C70 35, 58 32, 50 29 Z" fill={`url(#${uid}-ivoryrib)`} stroke="#9E6E1E" strokeWidth="1.2" />
      {/* Glossy rim streaks */}
      <path d="M18 32 L39 32" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.92" />
      <path d="M21 50 L21 79" stroke="#FFF9DF" strokeWidth="2.8" strokeLinecap="round" opacity="0.6" />
      {/* Color-coded jewel crest inside bow knot */}
      <circle cx="50" cy="29" r="9.5" fill="#FFF2C2" stroke="#8F5E15" strokeWidth="1.2" />
      <circle cx="50" cy="29" r="6.4" fill={`url(#${uid}-gem)`} />
      <circle cx="48" cy="26.8" r="2" fill="#FFFFFF" opacity="0.92" />
    </svg>
  );
}

export const ConfectionPiece = memo(function ConfectionPiece({
  kind,
  special,
}: ConfectionPieceProps) {
  const uid = useId().replace(/:/g, '');

  if (special === 'golden-box') {
    return (
      <div className="relative h-full w-full flex items-center justify-center p-[5%] select-none pointer-events-none">
        {/* Soft golden radial aura */}
        <div
          className="pointer-events-none absolute inset-[2%] rounded-full animate-golden-aura"
          style={{
            background:
              'radial-gradient(circle, rgba(255,226,133,0.68) 0%, rgba(244,193,78,0.22) 55%, rgba(244,193,78,0) 78%)',
          }}
        />
        {/* Rotating starburst halo rays */}
        <svg
          viewBox="0 0 100 100"
          className="pointer-events-none absolute -inset-[8%] h-[116%] w-[116%] animate-golden-rays opacity-80"
          aria-hidden="true"
        >
          <path
            d="M50 0 L54 44 L100 50 L54 56 L50 100 L46 56 L0 50 L46 44 Z"
            fill="#FFE9A3"
            opacity="0.48"
          />
          <path
            d="M15 15 L50 45 L85 15 L55 50 L85 85 L50 55 L15 85 L45 50 Z"
            fill="#FFD46B"
            opacity="0.34"
          />
        </svg>
        {/* Corner diamond glints */}
        <span className="pointer-events-none absolute top-[6%] right-[8%] h-2.5 w-2.5 rotate-45 bg-[#FFFDF0] animate-golden-glint" />
        <span
          className="pointer-events-none absolute bottom-[10%] left-[6%] h-2 w-2 rotate-45 bg-[#FFE89D] animate-golden-glint"
          style={{ animationDelay: '0.6s' }}
        />
        <GoldenGiftBoxSvg uid={uid} gemColor={TILE_META[kind].gemColor} />
      </div>
    );
  }

  return (
    <div className="relative h-full w-full flex items-center justify-center p-[7%] select-none pointer-events-none">
      {kind === 'truffle' && <TruffleSvg uid={uid} />}
      {kind === 'giftbox' && <GiftBoxSvg uid={uid} />}
      {kind === 'ribbon' && <RibbonSvg uid={uid} />}
      {kind === 'macaron' && <MacaronSvg uid={uid} />}
      {kind === 'praline' && <PralineSvg uid={uid} />}
    </div>
  );
});
