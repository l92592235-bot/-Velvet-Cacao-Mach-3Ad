import { memo, useId } from 'react';
import type { TileKind, TileSpecial } from '../game/types';

interface ConfectionPieceProps {
  kind: TileKind;
  special: TileSpecial;
}

function TruffleSvg({ uid }: { uid: string }) {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-[0_6px_8px_rgba(0,0,0,0.48)]" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-dome`} cx="35%" cy="28%" r="68%">
          <stop offset="0%" stopColor="#9A603C" />
          <stop offset="32%" stopColor="#5E331A" />
          <stop offset="72%" stopColor="#2F160A" />
          <stop offset="100%" stopColor="#1B0C06" />
        </radialGradient>
        <linearGradient id={`${uid}-cup`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8C6526" />
          <stop offset="30%" stopColor="#F0CE84" />
          <stop offset="65%" stopColor="#BA8B3E" />
          <stop offset="100%" stopColor="#6D4B19" />
        </linearGradient>
        <linearGradient id={`${uid}-gloss`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFE9C7" stopOpacity="0.88" />
          <stop offset="55%" stopColor="#D99B66" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#D99B66" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Fluted gold foil wrapper cup */}
      <path d="M18 60 L25 84 Q50 92 75 84 L82 60 Z" fill={`url(#${uid}-cup)`} stroke="#6E4A16" strokeWidth="1.2" />
      <path d="M29 63 L33 85 M40 65 L42 87 M50 66 L50 88 M60 65 L58 87 M71 63 L67 85" stroke="#5A390C" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
      {/* Glossy ganache dome */}
      <circle cx="50" cy="48" r="32" fill={`url(#${uid}-dome)`} />
      {/* Dark swirl drizzle */}
      <path d="M25 56 C38 42, 62 62, 77 44" fill="none" stroke="#261006" strokeWidth="5.5" strokeLinecap="round" opacity="0.65" />
      <path d="M28 40 C42 28, 60 44, 72 32" fill="none" stroke="#B67647" strokeWidth="2.4" strokeLinecap="round" opacity="0.45" />
      {/* Specular gloss highlight */}
      <ellipse cx="37" cy="33" rx="13" ry="7.5" transform="rotate(-28 37 33)" fill={`url(#${uid}-gloss)`} />
      <circle cx="29" cy="42" r="2.6" fill="#FFF0D4" opacity="0.65" />
      {/* 24k gold leaf accent flake */}
      <path d="M51 23 L57 25 L61 21 L64 27 L58 31 L53 29 L49 26 Z" fill="#F6D98C" stroke="#B9872C" strokeWidth="0.6" />
      <path d="M62 31 L66 30 L67 34 L63 35 Z" fill="#E8BE63" />
    </svg>
  );
}

function GiftBoxSvg({ uid }: { uid: string }) {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-[0_6px_8px_rgba(0,0,0,0.48)]" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-box`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#B82A49" />
          <stop offset="52%" stopColor="#82152E" />
          <stop offset="100%" stopColor="#4F091A" />
        </linearGradient>
        <linearGradient id={`${uid}-lid`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D63B5B" />
          <stop offset="100%" stopColor="#7C142B" />
        </linearGradient>
        <linearGradient id={`${uid}-rib`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#B48738" />
          <stop offset="42%" stopColor="#F9DF9F" />
          <stop offset="68%" stopColor="#D9AB52" />
          <stop offset="100%" stopColor="#8E6520" />
        </linearGradient>
      </defs>
      {/* Box body */}
      <rect x="20" y="42" width="60" height="44" rx="5" fill={`url(#${uid}-box)`} stroke="#5B0C1F" strokeWidth="1.2" />
      {/* Lid shadow */}
      <rect x="20" y="45" width="60" height="5" fill="#2B040D" opacity="0.4" />
      {/* Box lid */}
      <rect x="16" y="30" width="68" height="16" rx="4" fill={`url(#${uid}-lid)`} stroke="#E47A92" strokeOpacity="0.35" strokeWidth="1" />
      {/* Satin cross ribbon */}
      <rect x="43" y="30" width="14" height="56" fill={`url(#${uid}-rib)`} />
      <rect x="20" y="58" width="60" height="11" fill={`url(#${uid}-rib)`} />
      {/* Rib highlight sheen */}
      <rect x="45.5" y="30" width="3" height="56" fill="#FFF6DE" opacity="0.45" />
      {/* Top bow loops */}
      <path d="M50 31 C42 12, 21 15, 29 29 C33 34, 43 32, 50 31 Z" fill={`url(#${uid}-rib)`} stroke="#8B631E" strokeWidth="1" />
      <path d="M50 31 C58 12, 79 15, 71 29 C67 34, 57 32, 50 31 Z" fill={`url(#${uid}-rib)`} stroke="#8B631E" strokeWidth="1" />
      {/* Bow knot */}
      <circle cx="50" cy="30" r="6.5" fill="#F2D184" stroke="#8B631E" strokeWidth="1" />
      <ellipse cx="48.5" cy="28" rx="2.5" ry="1.5" fill="#FFF9EA" opacity="0.8" />
      {/* Glassy corner highlight on box */}
      <path d="M23 33 L41 33" stroke="#FFD6DF" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      <path d="M25 50 L25 79" stroke="#F08EA4" strokeWidth="2" strokeLinecap="round" opacity="0.28" />
    </svg>
  );
}

function RibbonSvg({ uid }: { uid: string }) {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-[0_6px_8px_rgba(0,0,0,0.48)]" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF0C4" />
          <stop offset="35%" stopColor="#E6BC63" />
          <stop offset="70%" stopColor="#C18D35" />
          <stop offset="100%" stopColor="#7C5418" />
        </linearGradient>
        <linearGradient id={`${uid}-gold-soft`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#946822" />
          <stop offset="48%" stopColor="#F5D589" />
          <stop offset="100%" stopColor="#C99842" />
        </linearGradient>
      </defs>
      {/* Flowing tails */}
      <path d="M44 48 L22 86 L34 80 L40 89 L51 54 Z" fill={`url(#${uid}-gold)`} stroke="#7A5218" strokeWidth="1" strokeLinejoin="round" />
      <path d="M56 48 L78 86 L66 80 L60 89 L49 54 Z" fill={`url(#${uid}-gold-soft)`} stroke="#7A5218" strokeWidth="1" strokeLinejoin="round" />
      {/* Left loop */}
      <path d="M48 45 C32 14, 7 24, 15 47 C21 63, 38 56, 48 48 Z" fill={`url(#${uid}-gold)`} stroke="#7A5218" strokeWidth="1.2" />
      <path d="M43 44 C31 28, 19 32, 24 44 C28 52, 37 49, 43 46 Z" fill="#6F4712" opacity="0.55" />
      {/* Right loop */}
      <path d="M52 45 C68 14, 93 24, 85 47 C79 63, 62 56, 52 48 Z" fill={`url(#${uid}-gold-soft)`} stroke="#7A5218" strokeWidth="1.2" />
      <path d="M57 44 C69 28, 81 32, 76 44 C72 52, 63 49, 57 46 Z" fill="#6F4712" opacity="0.55" />
      {/* Satin edge sheen */}
      <path d="M18 33 C25 22, 38 24, 46 39" fill="none" stroke="#FFF9E6" strokeWidth="2.4" strokeLinecap="round" opacity="0.72" />
      <path d="M82 33 C75 22, 62 24, 54 39" fill="none" stroke="#FFF9E6" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
      {/* Center sculpted knot */}
      <rect x="41" y="36" width="18" height="19" rx="7" fill={`url(#${uid}-gold)`} stroke="#7A5218" strokeWidth="1.2" />
      <ellipse cx="47" cy="42" rx="4" ry="2.2" fill="#FFF9EA" opacity="0.82" />
    </svg>
  );
}

function MacaronSvg({ uid }: { uid: string }) {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-[0_6px_8px_rgba(0,0,0,0.48)]" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-shell-top`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FAD2DE" />
          <stop offset="48%" stopColor="#E695AC" />
          <stop offset="100%" stopColor="#C15E7B" />
        </linearGradient>
        <linearGradient id={`${uid}-shell-bot`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DF86A0" />
          <stop offset="100%" stopColor="#A14360" />
        </linearGradient>
        <linearGradient id={`${uid}-cream`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#F8E7D9" />
          <stop offset="50%" stopColor="#FFF8F1" />
          <stop offset="100%" stopColor="#E7C9B4" />
        </linearGradient>
      </defs>
      {/* Bottom shell */}
      <path d="M16 61 C16 79, 32 85, 50 85 C68 85, 84 79, 84 61 Z" fill={`url(#${uid}-shell-bot)`} stroke="#8B334E" strokeWidth="1.1" />
      {/* Bottom pied ruffle */}
      <path d="M15 58 Q20 65 25 60 Q30 66 36 60 Q43 66 50 60 Q57 66 64 60 Q70 66 75 60 Q80 65 85 58 L83 63 Q50 69 17 63 Z" fill="#D57A95" />
      {/* Silky vanilla ganache filling */}
      <rect x="14" y="49" width="72" height="11" rx="5.5" fill={`url(#${uid}-cream)`} stroke="#C99A85" strokeWidth="0.9" />
      {/* Top pied ruffle */}
      <path d="M15 50 Q20 45 25 50 Q31 44 37 50 Q44 44 50 50 Q56 44 63 50 Q69 44 75 50 Q80 45 85 50 Z" fill="#C96D88" />
      {/* Top glossy shell */}
      <path d="M16 49 C16 25, 32 16, 50 16 C68 16, 84 25, 84 49 Z" fill={`url(#${uid}-shell-top)`} stroke="#A64865" strokeWidth="1.1" />
      {/* Specular glossy arc */}
      <path d="M27 36 C31 25, 42 21, 56 22" fill="none" stroke="#FFF4F7" strokeWidth="4" strokeLinecap="round" opacity="0.72" />
      <circle cx="25" cy="41" r="2.2" fill="#FFF4F7" opacity="0.65" />
      {/* Tiny delicate gold sugar pearl accents */}
      <circle cx="62" cy="30" r="1.8" fill="#F5D78D" />
      <circle cx="68" cy="35" r="1.4" fill="#F5D78D" />
    </svg>
  );
}

function PralineSvg({ uid }: { uid: string }) {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-[0_6px_8px_rgba(0,0,0,0.48)]" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-base`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8ED1A2" />
          <stop offset="45%" stopColor="#3B9361" />
          <stop offset="100%" stopColor="#144D30" />
        </linearGradient>
        <linearGradient id={`${uid}-top`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#CFF4D8" />
          <stop offset="52%" stopColor="#58B37C" />
          <stop offset="100%" stopColor="#267349" />
        </linearGradient>
        <linearGradient id={`${uid}-facet`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Diamond faceted pistachio emerald jewel praline */}
      <polygon points="50,12 85,50 50,88 15,50" fill={`url(#${uid}-base)`} stroke="#0F3B24" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Inner beveled jewel table */}
      <polygon points="50,24 72,50 50,76 28,50" fill={`url(#${uid}-top)`} stroke="#A8E8BC" strokeOpacity="0.55" strokeWidth="1.2" strokeLinejoin="round" />
      {/* Facet ridge lines */}
      <path d="M50 12 L50 24 M85 50 L72 50 M50 88 L50 76 M15 50 L28 50" stroke="#D8F8E0" strokeOpacity="0.48" strokeWidth="1.2" />
      {/* Glossy top-left facet sheen */}
      <polygon points="50,12 50,24 28,50 15,50" fill={`url(#${uid}-facet)`} />
      {/* Fine gold leaf center pip */}
      <polygon points="50,41 59,50 50,59 41,50" fill="#F2D282" stroke="#8C621D" strokeWidth="0.8" />
      <circle cx="48" cy="47.5" r="2" fill="#FFF9EA" opacity="0.85" />
    </svg>
  );
}

export const ConfectionPiece = memo(function ConfectionPiece({
  kind,
  special,
}: ConfectionPieceProps) {
  const uid = useId().replace(/:/g, '');

  return (
    <div className="relative h-full w-full flex items-center justify-center p-[8%] select-none pointer-events-none">
      {special === 'seal' && (
        <div
          className="absolute inset-[4%] rounded-full border-2 border-[#F5D68A]/90 animate-seal-ring"
          style={{
            boxShadow:
              '0 0 18px rgba(245, 214, 138, 0.72), inset 0 0 12px rgba(245, 214, 138, 0.42)',
            background:
              'radial-gradient(circle, rgba(245,214,138,0.22) 0%, rgba(245,214,138,0) 70%)',
          }}
        >
          <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-[#FFF1C4]" />
          <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-[#FFF1C4]" />
          <span className="absolute top-1/2 -left-1 h-2 w-2 -translate-y-1/2 rotate-45 bg-[#FFF1C4]" />
          <span className="absolute top-1/2 -right-1 h-2 w-2 -translate-y-1/2 rotate-45 bg-[#FFF1C4]" />
        </div>
      )}
      {kind === 'truffle' && <TruffleSvg uid={uid} />}
      {kind === 'giftbox' && <GiftBoxSvg uid={uid} />}
      {kind === 'ribbon' && <RibbonSvg uid={uid} />}
      {kind === 'macaron' && <MacaronSvg uid={uid} />}
      {kind === 'praline' && <PralineSvg uid={uid} />}
    </div>
  );
});
