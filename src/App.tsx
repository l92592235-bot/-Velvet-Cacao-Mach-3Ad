import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Clock, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { MatchGrid } from './components/MatchGrid';
import { VictoryModal } from './components/VictoryModal';
import { soundEngine } from './game/audio';
import { applyBrandUpdate, buildBrandPalette, parseBrandFromUrl } from './game/brand';
import {
  ROUND_DURATION,
  TARGET_SCORE,
  TILE_META,
  areAdjacent,
  calculateMatchPoints,
  createInitialBoard,
  expandMatchesWithGoldenBoxes,
  findMatchGroups,
  findValidMoves,
  resolveClearAndRefill,
  shuffleBoard,
  swapCoords,
} from './game/engine';
import type {
  BrandConfig,
  GamePhase,
  GridCoord,
  MatchGroup,
  PraiseBanner,
  SparkleBurst,
  Tile,
} from './game/types';

const BACKDROP_URL = '/src/assets/images/boutique_backdrop_1798276336546.jpg';

const HINT_DELAY_MS = 3500;
const SWAP_ANIM_MS = 225;
const POP_ANIM_MS = 240;
const FALL_SETTLE_MS = 265;

function getPraiseForCascade(combo: number, isGoldenBurst: boolean): Omit<PraiseBanner, 'id'> | null {
  if (isGoldenBurst) {
    return {
      title: 'GOLDEN BURST!',
      multiplierText: combo > 1 ? `×${combo} COMBO` : 'ROW + COLUMN',
      tone: 'golden',
    };
  }
  if (combo === 2) return { title: 'SWEET!', multiplierText: '×2', tone: 'sweet' };
  if (combo === 3) return { title: 'DELICIOUS!', multiplierText: '×3', tone: 'delicious' };
  if (combo === 4) return { title: 'ROYAL COMBO!', multiplierText: '×4', tone: 'royal' };
  if (combo >= 5) return { title: 'DIVINE!', multiplierText: `×${combo}`, tone: 'golden' };
  return null;
}

export default function App() {
  const [brand, setBrand] = useState<BrandConfig>(() => parseBrandFromUrl());
  const palette = useMemo(() => buildBrandPalette(brand.accentColor), [brand.accentColor]);

  const [phase, setPhase] = useState<GamePhase>('title');
  const [board, setBoard] = useState<Tile[][]>(() => createInitialBoard());
  const [selected, setSelected] = useState<GridCoord | null>(null);
  const [hintPair, setHintPair] = useState<[GridCoord, GridCoord] | null>(null);
  const [spawnOffsets, setSpawnOffsets] = useState<Map<number, number>>(() => new Map());
  const [goldenSpawnIds, setGoldenSpawnIds] = useState<Set<number>>(() => new Set());
  const [isBusy, setIsBusy] = useState(false);
  const [isShuffling, setIsShuffling] = useState(false);

  const [score, setScore] = useState(0);
  const [scoreBumpKey, setScoreBumpKey] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_DURATION);
  const [activeCombo, setActiveCombo] = useState(1);
  const [bestCombo, setBestCombo] = useState(1);
  const [comboBannerKey, setComboBannerKey] = useState(0);
  const [praiseBanner, setPraiseBanner] = useState<PraiseBanner | null>(null);
  const [shake, setShake] = useState<{ key: number; intensity: 'light' | 'heavy' } | null>(null);
  const [targetReached, setTargetReached] = useState(false);
  const [muted, setMuted] = useState(false);
  const [burst, setBurst] = useState<SparkleBurst | null>(null);
  const [bgFailed, setBgFailed] = useState(false);

  // Refs for clean async loop & timer orchestration without stale closures
  const boardRef = useRef<Tile[][]>(board);
  const phaseRef = useRef<GamePhase>(phase);
  const scoreRef = useRef(0);
  const bestComboRef = useRef(1);
  const isBusyRef = useRef(false);
  const runTokenRef = useRef(0);
  const burstIdRef = useRef(1);
  const praiseIdRef = useRef(1);
  const shakeKeyRef = useRef(1);
  const timeoutsRef = useRef<number[]>([]);
  const hintTimerRef = useRef<number | null>(null);
  const endingRef = useRef(false);

  boardRef.current = board;
  phaseRef.current = phase;
  scoreRef.current = score;
  bestComboRef.current = bestCombo;
  isBusyRef.current = isBusy;

  const clearScheduled = useCallback(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number): Promise<void> => {
    return new Promise((resolve) => {
      const id = window.setTimeout(() => {
        timeoutsRef.current = timeoutsRef.current.filter((t) => t !== id);
        fn();
        resolve();
      }, ms);
      timeoutsRef.current.push(id);
    });
  }, []);

  const triggerShake = useCallback((intensity: 'light' | 'heavy') => {
    shakeKeyRef.current += 1;
    setShake({ key: shakeKeyRef.current, intensity });
  }, []);

  const showPraise = useCallback((banner: Omit<PraiseBanner, 'id'> | null) => {
    if (!banner) return;
    praiseIdRef.current += 1;
    setPraiseBanner({ ...banner, id: praiseIdRef.current });
  }, []);

  const resetHintTimer = useCallback(() => {
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
    setHintPair(null);

    if (phaseRef.current !== 'playing') return;
    hintTimerRef.current = window.setTimeout(() => {
      if (phaseRef.current !== 'playing' || isBusyRef.current) return;
      const moves = findValidMoves(boardRef.current);
      if (moves.length > 0) {
        setHintPair([moves[0].a, moves[0].b]);
      }
    }, HINT_DELAY_MS);
  }, []);

  // Listen to live dynamic brand updates via postMessage
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      setBrand((prev) => applyBrandUpdate(prev, event.data) ?? prev);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  // Sync document title & root CSS custom properties with brand palette
  useEffect(() => {
    document.title = `${brand.brandName} — Luxury Match-3`;
    const root = document.documentElement;
    root.style.setProperty('--brand-accent', palette.accent);
    root.style.setProperty('--brand-accent-light', palette.light);
    root.style.setProperty('--brand-accent-dark', palette.dark);
    root.style.setProperty('--brand-accent-glow', palette.glow);
    root.style.setProperty('--brand-on-accent', palette.onAccent);
  }, [brand.brandName, palette]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      clearScheduled();
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
    };
  }, [clearScheduled]);

  const finishRound = useCallback((wonTarget: boolean) => {
    if (endingRef.current || phaseRef.current === 'victory') return;
    endingRef.current = true;
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
    setHintPair(null);
    setSelected(null);
    setPraiseBanner(null);
    setTargetReached(wonTarget);
    soundEngine.playVictoryFanfare(wonTarget);
    setPhase('victory');
  }, []);

  // 30-second countdown timer
  useEffect(() => {
    if (phase !== 'playing') return;

    const intervalId = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(intervalId);
          return 0;
        }
        const next = prev - 1;
        if (next <= 5) {
          soundEngine.playTick(next <= 3);
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [phase]);

  // Trigger round completion when timer reaches 0 (letting any final cascade finish gloriously)
  useEffect(() => {
    if (phase !== 'playing' || timeLeft > 0 || endingRef.current) return;
    if (!isBusy) {
      finishRound(scoreRef.current >= TARGET_SCORE);
    }
  }, [phase, timeLeft, isBusy, finishRound]);

  const startRound = useCallback(() => {
    runTokenRef.current += 1;
    clearScheduled();
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }

    const freshBoard = createInitialBoard();
    endingRef.current = false;
    setBoard(freshBoard);
    boardRef.current = freshBoard;
    setSpawnOffsets(new Map());
    setGoldenSpawnIds(new Set());
    setSelected(null);
    setHintPair(null);
    setIsBusy(false);
    isBusyRef.current = false;
    setIsShuffling(false);
    setScore(0);
    scoreRef.current = 0;
    setTimeLeft(ROUND_DURATION);
    setActiveCombo(1);
    setBestCombo(1);
    bestComboRef.current = 1;
    setPraiseBanner(null);
    setShake(null);
    setTargetReached(false);
    setBurst(null);
    setPhase('playing');
    phaseRef.current = 'playing';

    soundEngine.playStart();
    resetHintTimer();
  }, [clearScheduled, resetHintTimer]);

  const ensurePlayableBoard = useCallback(
    async (token: number) => {
      if (runTokenRef.current !== token || phaseRef.current !== 'playing') return;
      if (findValidMoves(boardRef.current).length > 0) return;

      setIsShuffling(true);
      await schedule(() => {
        if (runTokenRef.current !== token) return;
        const reshuffled = shuffleBoard(boardRef.current);
        setBoard(reshuffled);
        boardRef.current = reshuffled;
      }, 420);

      await schedule(() => {
        if (runTokenRef.current !== token) return;
        setIsShuffling(false);
      }, 280);
    },
    [schedule]
  );

  const executeClearStep = useCallback(
    async (
      token: number,
      combo: number,
      groups: MatchGroup[],
      directGoldenCoords: GridCoord[] = []
    ) => {
      setActiveCombo(combo);
      if (combo > bestComboRef.current) {
        bestComboRef.current = combo;
        setBestCombo(combo);
      }
      if (combo > 1) {
        setComboBannerKey((k) => k + 1);
      }

      const initialCoords: GridCoord[] = [
        ...directGoldenCoords,
        ...groups.flatMap((g) => g.coords),
      ];

      const { clearedCoords, blastRows, blastCols, blastOrigins, triggeredCount } =
        expandMatchesWithGoldenBoxes(boardRef.current, initialCoords);

      const isGoldenBurst = triggeredCount > 0;
      const createsGoldenBox = groups.some((g) => g.spawnGoldenBoxAt !== null);

      const baseMatchedCount = new Set(
        groups.flatMap((g) => g.coords.map((c) => `${c.row},${c.col}`))
      ).size;
      const extraBurstCleared = Math.max(
        0,
        clearedCoords.length - Math.max(baseMatchedCount, 3)
      );
      const effectiveBase = baseMatchedCount > 0 ? baseMatchedCount : 3;
      const points = calculateMatchPoints(effectiveBase, extraBurstCleared, combo);

      const colors = clearedCoords.map((c) => {
        const t = boardRef.current[c.row][c.col];
        return t ? TILE_META[t.kind].particleColor : '#F3DBA1';
      });
      const kinds = clearedCoords.map((c) => boardRef.current[c.row][c.col]?.kind ?? 'truffle');

      const avgRow =
        clearedCoords.reduce((acc, c) => acc + c.row, 0) / Math.max(1, clearedCoords.length);
      const avgCol =
        clearedCoords.reduce((acc, c) => acc + c.col, 0) / Math.max(1, clearedCoords.length);

      // Mark matched tiles for juicy pop animation
      const marked = boardRef.current.map((row) =>
        row.map((cell) => ({ ...cell, isMatched: false }))
      );
      for (const coord of clearedCoords) {
        marked[coord.row][coord.col].isMatched = true;
      }
      setBoard(marked);
      boardRef.current = marked;

      setBurst({
        id: burstIdRef.current++,
        coords: clearedCoords,
        colors,
        kinds,
        blastRows,
        blastCols,
        blastOrigins,
        center: { row: avgRow, col: avgCol },
        points,
        combo,
        isGoldenBurst,
      });

      // Audio + screen shake + floating praise banner
      if (isGoldenBurst) {
        soundEngine.playGoldenBurst();
        triggerShake('heavy');
        showPraise(getPraiseForCascade(combo, true));
      } else {
        soundEngine.playMatch(combo, createsGoldenBox);
        if (combo >= 3) {
          triggerShake('heavy');
          showPraise(getPraiseForCascade(combo, false));
        } else if (combo === 2) {
          triggerShake('light');
          showPraise(getPraiseForCascade(combo, false));
        } else if (createsGoldenBox) {
          triggerShake('light');
          showPraise({ title: 'GOLDEN GIFT!', multiplierText: 'POWER-UP READY', tone: 'golden' });
        }
      }

      const nextScore = scoreRef.current + points;
      scoreRef.current = nextScore;
      setScore(nextScore);
      setScoreBumpKey((k) => k + 1);

      await schedule(() => {}, POP_ANIM_MS);
      if (runTokenRef.current !== token) return;

      // Apply gravity & refill with spring bounce
      const { nextBoard, spawnRows, spawnedGoldenIds } = resolveClearAndRefill(
        boardRef.current,
        clearedCoords,
        groups
      );
      setSpawnOffsets(spawnRows);
      setGoldenSpawnIds(new Set(spawnedGoldenIds));
      setBoard(nextBoard);
      boardRef.current = nextBoard;

      await schedule(() => {}, FALL_SETTLE_MS);
    },
    [schedule, showPraise, triggerShake]
  );

  const runCascades = useCallback(
    async (
      token: number,
      priorityCoords: GridCoord[],
      initialGoldenCoords: GridCoord[] = []
    ) => {
      let combo = 0;

      if (initialGoldenCoords.length > 0) {
        combo = 1;
        const groups = findMatchGroups(boardRef.current, priorityCoords);
        await executeClearStep(token, combo, groups, initialGoldenCoords);
      }

      while (runTokenRef.current === token && phaseRef.current === 'playing') {
        const groups = findMatchGroups(boardRef.current, combo === 0 ? priorityCoords : []);
        if (groups.length === 0) break;
        combo += 1;
        await executeClearStep(token, combo, groups);
      }
    },
    [executeClearStep]
  );

  const handleSwapRequest = useCallback(
    async (a: GridCoord, b: GridCoord) => {
      if (phaseRef.current !== 'playing' || isBusyRef.current) return;
      if (!areAdjacent(a, b)) return;

      const token = runTokenRef.current;
      setSelected(null);
      setHintPair(null);
      if (hintTimerRef.current !== null) {
        window.clearTimeout(hintTimerRef.current);
        hintTimerRef.current = null;
      }

      setIsBusy(true);
      isBusyRef.current = true;
      soundEngine.playSwap();

      const swapped = swapCoords(boardRef.current, a, b) as Tile[][];
      setBoard(swapped);
      boardRef.current = swapped;

      await schedule(() => {}, SWAP_ANIM_MS);
      if (runTokenRef.current !== token) return;

      // Check if either swapped piece is a Golden Gift Box (direct instant cross-burst!)
      const tileAtA = boardRef.current[a.row][a.col];
      const tileAtB = boardRef.current[b.row][b.col];
      const directGoldenCoords: GridCoord[] = [];
      if (tileAtA.special === 'golden-box') directGoldenCoords.push(a);
      if (tileAtB.special === 'golden-box') directGoldenCoords.push(b);

      const groups = findMatchGroups(boardRef.current, [a, b]);
      if (groups.length === 0 && directGoldenCoords.length === 0) {
        soundEngine.playInvalidSwap();
        const reverted = swapCoords(boardRef.current, b, a) as Tile[][];
        setBoard(reverted);
        boardRef.current = reverted;
        await schedule(() => {}, SWAP_ANIM_MS);
        if (runTokenRef.current !== token) return;
        setIsBusy(false);
        isBusyRef.current = false;
        resetHintTimer();
        return;
      }

      await runCascades(token, [a, b], directGoldenCoords);
      if (runTokenRef.current !== token) return;

      // Check victory condition right after the cascade finishes gloriously
      if (scoreRef.current >= TARGET_SCORE) {
        await schedule(() => {
          if (runTokenRef.current !== token) return;
          setIsBusy(false);
          isBusyRef.current = false;
          finishRound(true);
        }, 320);
        return;
      }

      await ensurePlayableBoard(token);
      if (runTokenRef.current !== token) return;

      setIsBusy(false);
      isBusyRef.current = false;
      setActiveCombo(1);
      resetHintTimer();
    },
    [schedule, runCascades, ensurePlayableBoard, resetHintTimer, finishRound]
  );

  const handleTileTap = useCallback(
    (coord: GridCoord) => {
      if (phaseRef.current !== 'playing' || isBusyRef.current) return;

      if (!selected) {
        soundEngine.playTapPop();
        setSelected(coord);
        return;
      }

      if (selected.row === coord.row && selected.col === coord.col) {
        setSelected(null);
        return;
      }

      if (areAdjacent(selected, coord)) {
        handleSwapRequest(selected, coord);
      } else {
        soundEngine.playTapPop();
        setSelected(coord);
      }
    },
    [selected, handleSwapRequest]
  );

  const handleToggleMute = () => {
    setMuted(soundEngine.toggleMute());
  };

  const progressPct = Math.min(100, Math.round((score / TARGET_SCORE) * 100));
  const timerUrgent = phase === 'playing' && timeLeft <= 5 && timeLeft > 0;
  const formattedTime = `0:${String(timeLeft).padStart(2, '0')}`;

  return (
    <div className="relative flex h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#140D0A] text-[#F8F1E7]">
      {/* Atmospheric Boutique Backdrop */}
      {!bgFailed && (
        <img
          src={BACKDROP_URL}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-45"
        />
      )}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 35%, ${palette.glow} 0%, rgba(20,13,10,0.78) 54%, rgba(12,7,5,0.95) 100%)`,
        }}
      />

      {/* Centered Interactive Boutique Experience */}
      <main className="relative z-10 flex w-full max-w-[464px] flex-col gap-3 px-4 py-3 sm:gap-3.5 sm:px-5 sm:py-4">
        {/* Compact Brand Header */}
        <header className="flex items-center justify-between gap-4 border-b border-white/12 pb-2.5">
          <h1 className="font-display truncate text-[26px] font-semibold leading-none tracking-tight text-[#FAF3E8] sm:text-[30px]">
            {brand.brandName}
          </h1>

          <div className="flex shrink-0 items-center gap-1.5">
            {phase === 'playing' && (
              <button
                type="button"
                onClick={startRound}
                aria-label="Restart round"
                title="Restart round"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#D8C7B4] transition-colors hover:bg-white/10 hover:text-[#FAF3E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3DBA1]"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              title={muted ? 'Unmute sound' : 'Mute sound'}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#D8C7B4] transition-colors hover:bg-white/10 hover:text-[#FAF3E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3DBA1]"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* Unboxed HUD Metrics + Target Progress */}
        <section aria-label="Game status" className="flex flex-col gap-2">
          <div className="flex items-end justify-between gap-4">
            {/* Timer */}
            <div className="flex items-center gap-2">
              <Clock
                className={`h-4 w-4 shrink-0 ${
                  timerUrgent ? 'text-[#FF9D7E]' : 'text-[#F3DBA1]'
                }`}
              />
              <div>
                <span className="block text-[11px] leading-none text-[#B8A490]">
                  Time Left
                </span>
                <span
                  className={`font-mono-code mt-0.5 block text-xl font-semibold leading-none tabular-nums ${
                    timerUrgent
                      ? 'animate-timer-urgent text-[#FF9D7E]'
                      : 'text-[#FAF3E8]'
                  }`}
                >
                  {formattedTime}
                </span>
              </div>
            </div>

            {/* Dynamic Combo HUD Callout */}
            <div className="flex h-9 min-w-[82px] items-center justify-center">
              {activeCombo > 1 && (
                <span
                  key={comboBannerKey}
                  className="animate-combo-flash text-sm font-semibold tracking-wide text-[#F7DC94]"
                >
                  ×{activeCombo} Combo
                </span>
              )}
            </div>

            {/* Score */}
            <div className="text-right">
              <span className="block text-[11px] leading-none text-[#B8A490]">
                Target {TARGET_SCORE.toLocaleString()}
              </span>
              <span
                key={scoreBumpKey}
                className="animate-score-bump font-mono-code mt-0.5 block text-xl font-semibold leading-none tabular-nums text-[#F8E2A6]"
              >
                {score.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Target Progress Bar */}
          <div
            className="relative h-2 w-full overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={TARGET_SCORE}
            aria-valuenow={Math.min(score, TARGET_SCORE)}
            aria-label="Target score progress"
          >
            <div
              className="h-full rounded-full transition-[width] duration-300 ease-out"
              style={{
                width: `${progressPct}%`,
                background: `linear-gradient(90deg, ${palette.accent} 0%, ${palette.light} 60%, #F4D88F 100%)`,
                boxShadow: progressPct > 0 ? `0 0 12px ${palette.glow}` : 'none',
              }}
            />
          </div>
        </section>

        {/* Hero 6×6 Match-3 Board with Optional Title Start Card */}
        <div className="relative">
          <MatchGrid
            board={board}
            selected={selected}
            hintPair={hintPair}
            spawnOffsets={spawnOffsets}
            goldenSpawnIds={goldenSpawnIds}
            isBusy={isBusy}
            isInteractive={phase === 'playing'}
            isShuffling={isShuffling}
            burst={burst}
            praiseBanner={praiseBanner}
            shake={shake}
            onTileTap={handleTileTap}
            onSwapRequest={handleSwapRequest}
          />

          {/* Inviting Boutique Start Overlay */}
          {phase === 'title' && (
            <div className="absolute inset-0 z-30 flex items-center justify-center rounded-[20px] bg-[#140C09]/68 p-5 backdrop-blur-[4px] animate-backdrop-fade">
              <div
                className="w-full max-w-[300px] rounded-[18px] bg-[#1E140F]/95 px-6 py-6 text-center"
                style={{
                  boxShadow:
                    '0 22px 50px rgba(0,0,0,0.68), 0 0 0 1px rgba(243,219,161,0.34)',
                }}
              >
                <p className="text-[11px] font-semibold tracking-[0.16em] text-[#F3DBA1]">
                  30-SECOND CHALLENGE
                </p>
                <h2 className="font-display mt-1 text-3xl font-semibold leading-tight text-[#FAF3E8]">
                  Match to Unlock
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#CBB8A5]">
                  Reach{' '}
                  <span className="font-semibold tabular-nums text-[#F8F1E7]">
                    {TARGET_SCORE.toLocaleString()}
                  </span>{' '}
                  points in{' '}
                  <span className="font-semibold tabular-nums text-[#F8F1E7]">
                    {ROUND_DURATION}s
                  </span>{' '}
                  to reveal your exclusive{' '}
                  <span className="font-mono-code text-[#F5DC97]">{brand.couponCode}</span>{' '}
                  code.
                </p>

                <button
                  type="button"
                  onClick={startRound}
                  className="btn-shimmer mt-5 inline-flex w-full cursor-pointer items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold whitespace-nowrap transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3DBA1]"
                  style={{
                    background: `linear-gradient(135deg, ${palette.light} 0%, ${palette.accent} 65%, ${palette.dark} 100%)`,
                    color: palette.onAccent,
                    boxShadow: `0 10px 24px ${palette.glow}, inset 0 1px 0 rgba(255,255,255,0.28)`,
                  }}
                >
                  Play Now
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Quiet control hint */}
        <footer className="text-center text-xs text-[#B6A18C]">
          Swipe or tap · Match 4 for a Golden Gift Box
        </footer>
      </main>

      {/* Promotional Victory Popup */}
      {phase === 'victory' && (
        <VictoryModal
          brand={brand}
          palette={palette}
          score={score}
          targetScore={TARGET_SCORE}
          bestCombo={bestCombo}
          targetReached={targetReached}
          onPlayAgain={startRound}
        />
      )}
    </div>
  );
}
