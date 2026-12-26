import { useState } from 'react';
import { ArrowRight, Check, Copy, RotateCcw } from 'lucide-react';
import type { BrandConfig, BrandPalette } from '../game/types';

const REWARD_IMAGE_URL = '/src/assets/images/reward_gift_box_1798276336793.jpg';

interface VictoryModalProps {
  brand: BrandConfig;
  palette: BrandPalette;
  score: number;
  targetScore: number;
  bestCombo: number;
  targetReached: boolean;
  onPlayAgain: () => void;
}

async function copyTextReliable(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback for restricted iframes
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function VictoryModal({
  brand,
  palette,
  score,
  targetScore,
  bestCombo,
  targetReached,
  onPlayAgain,
}: VictoryModalProps) {
  const [copied, setCopied] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const handleCopy = async () => {
    const ok = await copyTextReliable(brand.couponCode);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const handleClaim = async () => {
    if (!copied) {
      const ok = await copyTextReliable(brand.couponCode);
      if (ok) setCopied(true);
    }
    setClaimed(true);

    if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
      window.parent.postMessage(
        {
          type: 'CLAIM_OFFER',
          brandName: brand.brandName,
          couponCode: brand.couponCode,
          score,
          targetReached,
        },
        '*'
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/72 backdrop-blur-sm animate-backdrop-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-title"
    >
      <div
        className="relative w-full max-w-[400px] overflow-hidden rounded-[22px] bg-[#1D130E] text-[#F8F1E7] animate-modal-rise"
        style={{
          boxShadow: `0 30px 80px rgba(0, 0, 0, 0.78), 0 0 0 1px rgba(243, 219, 161, 0.34), 0 0 42px ${palette.glow}`,
        }}
      >
        {/* Top luxury gift box photography */}
        <div className="relative h-40 w-full overflow-hidden bg-[#261710]">
          {!imgFailed ? (
            <img
              src={REWARD_IMAGE_URL}
              alt={`${brand.brandName} luxury chocolate gift box`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div
              className="h-full w-full"
              style={{
                background: `radial-gradient(circle at 30% 30%, ${palette.light}, ${palette.dark})`,
              }}
            />
          )}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(20,12,8,0.18) 0%, rgba(29,19,14,0.62) 64%, rgba(29,19,14,1) 100%)',
            }}
          />
          <div className="absolute bottom-3 left-6 right-6 text-center">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#F3DBA1]">
              {targetReached ? 'TARGET REACHED' : 'ROUND COMPLETE'}
            </p>
            <h2
              id="victory-title"
              className="font-display mt-0.5 text-3xl font-semibold leading-tight text-[#FAF4EB] truncate"
            >
              {brand.brandName}
            </h2>
          </div>
        </div>

        {/* Reward body */}
        <div className="px-6 pb-6 pt-3 text-center">
          <p className="text-sm text-[#CDBBA8]">
            {targetReached
              ? 'You unlocked an exclusive boutique reward.'
              : 'Here is a thank-you gift for playing.'}
          </p>

          {/* Clean unboxed score summary */}
          <div className="mt-4 flex items-center justify-center gap-3 text-xs text-[#C7B4A0] border-y border-white/10 py-3">
            <div className="flex flex-col items-center min-w-[74px]">
              <span className="text-[11px] text-[#A8937E]">Score</span>
              <span className="mt-0.5 text-lg font-semibold tabular-nums text-[#F8F1E7]">
                {score.toLocaleString()}
              </span>
            </div>
            <span className="h-7 w-px bg-white/12" aria-hidden="true" />
            <div className="flex flex-col items-center min-w-[74px]">
              <span className="text-[11px] text-[#A8937E]">Target</span>
              <span className="mt-0.5 text-lg font-semibold tabular-nums text-[#F8F1E7]">
                {targetScore.toLocaleString()}
              </span>
            </div>
            <span className="h-7 w-px bg-white/12" aria-hidden="true" />
            <div className="flex flex-col items-center min-w-[74px]">
              <span className="text-[11px] text-[#A8937E]">Best Combo</span>
              <span className="mt-0.5 text-lg font-semibold tabular-nums text-[#F3DBA1]">
                ×{bestCombo.toFixed(bestCombo % 1 === 0 ? 0 : 1)}
              </span>
            </div>
          </div>

          {/* Promo Code + Copy button */}
          <div
            className="mt-5 flex items-center justify-between gap-3 rounded-xl px-4 py-3"
            style={{
              backgroundColor: 'rgba(255, 248, 236, 0.055)',
              boxShadow: 'inset 0 0 0 1px rgba(243, 219, 161, 0.34)',
            }}
          >
            <div className="min-w-0 text-left">
              <span className="block text-[11px] text-[#B8A490]">Promo Code</span>
              <span className="font-mono-code block truncate text-base font-semibold tracking-wider text-[#F8E2A6]">
                {brand.couponCode}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3DBA1]"
              style={{
                backgroundColor: copied ? '#264E39' : 'rgba(243, 219, 161, 0.14)',
                color: copied ? '#DCF7E6' : '#F6E0A8',
                boxShadow: copied
                  ? 'inset 0 0 0 1px rgba(134, 224, 174, 0.45)'
                  : 'inset 0 0 0 1px rgba(243, 219, 161, 0.32)',
              }}
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Code'}</span>
            </button>
          </div>

          {/* Primary Claim Offer CTA */}
          <button
            type="button"
            onClick={handleClaim}
            className="btn-shimmer mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold whitespace-nowrap transition-transform duration-150 hover:scale-[1.015] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3DBA1]"
            style={{
              background: `linear-gradient(135deg, ${palette.light} 0%, ${palette.accent} 65%, ${palette.dark} 100%)`,
              color: palette.onAccent,
              boxShadow: `0 10px 26px ${palette.glow}, inset 0 1px 0 rgba(255,255,255,0.28)`,
            }}
          >
            {claimed ? (
              <>
                <Check className="h-4 w-4" />
                <span>Offer Claimed</span>
              </>
            ) : (
              <>
                <span>Claim Offer</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          {claimed && (
            <p className="mt-2.5 text-xs text-[#DFC89D]">
              Code <span className="font-mono-code font-semibold">{brand.couponCode}</span> is ready to redeem at {brand.brandName}.
            </p>
          )}

          {/* Secondary Play Again action */}
          <button
            type="button"
            onClick={onPlayAgain}
            className="mt-3 inline-flex cursor-pointer items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#C8B4A0] whitespace-nowrap transition-colors hover:text-[#FAF4EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3DBA1] rounded-md"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Play Again</span>
          </button>
        </div>
      </div>
    </div>
  );
}
