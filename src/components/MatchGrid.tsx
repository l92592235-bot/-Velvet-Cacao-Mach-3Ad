import { useCallback, useEffect, useRef, useState } from 'react';
import { GRID_SIZE, TILE_META } from '../game/engine';
import type { GridCoord, PraiseBanner, SparkleBurst, Tile } from '../game/types';
import { ConfectionPiece } from './ConfectionPiece';
import { ParticleCanvas } from './ParticleCanvas';

interface MatchGridProps {
  board: (Tile | null)[][];
  selected: GridCoord | null;
  hintPair: [GridCoord, GridCoord] | null;
  spawnOffsets: Map<number, number>;
  goldenSpawnIds: Set<number>;
  isBusy: boolean;
  isInteractive: boolean;
  isShuffling: boolean;
  burst: SparkleBurst | null;
  praiseBanner: PraiseBanner | null;
  shake: { key: number; intensity: 'light' | 'heavy' } | null;
  onTileTap: (coord: GridCoord) => void;
  onSwapRequest: (a: GridCoord, b: GridCoord) => void;
}

const SWIPE_THRESHOLD_PX = 20;

export function MatchGrid({
  board,
  selected,
  hintPair,
  spawnOffsets,
  goldenSpawnIds,
  isBusy,
  isInteractive,
  isShuffling,
  burst,
  praiseBanner,
  shake,
  onTileTap,
  onSwapRequest,
}: MatchGridProps) {
  const dragOriginRef = useRef<{
    coord: GridCoord;
    startX: number;
    startY: number;
    pointerId: number;
    swiped: boolean;
  } | null>(null);

  const [settledOffsets, setSettledOffsets] = useState<Map<number, number> | null>(null);

  useEffect(() => {
    if (spawnOffsets.size === 0) return;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setSettledOffsets(spawnOffsets);
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, [spawnOffsets]);

  const flatTiles: Tile[] = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const tile = board[r][c];
      if (tile) flatTiles.push(tile);
    }
  }

  const isHinted = (row: number, col: number) =>
    hintPair !== null &&
    ((hintPair[0].row === row && hintPair[0].col === col) ||
      (hintPair[1].row === row && hintPair[1].col === col));

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>, coord: GridCoord) => {
      if (!isInteractive || isBusy) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      dragOriginRef.current = {
        coord,
        startX: e.clientX,
        startY: e.clientY,
        pointerId: e.pointerId,
        swiped: false,
      };
    },
    [isInteractive, isBusy]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      const drag = dragOriginRef.current;
      if (!drag || drag.swiped || drag.pointerId !== e.pointerId) return;
      if (!isInteractive || isBusy) {
        dragOriginRef.current = null;
        return;
      }

      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      if (Math.hypot(dx, dy) < SWIPE_THRESHOLD_PX) return;

      drag.swiped = true;
      let target: GridCoord;
      if (Math.abs(dx) >= Math.abs(dy)) {
        target = { row: drag.coord.row, col: drag.coord.col + (dx > 0 ? 1 : -1) };
      } else {
        target = { row: drag.coord.row + (dy > 0 ? 1 : -1), col: drag.coord.col };
      }

      if (
        target.row >= 0 &&
        target.row < GRID_SIZE &&
        target.col >= 0 &&
        target.col < GRID_SIZE
      ) {
        onSwapRequest(drag.coord, target);
      }
      dragOriginRef.current = null;
    },
    [isInteractive, isBusy, onSwapRequest]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>, coord: GridCoord) => {
      const drag = dragOriginRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;
      const wasSwiped = drag.swiped;
      dragOriginRef.current = null;
      if (!wasSwiped && isInteractive && !isBusy) {
        onTileTap(coord);
      }
    },
    [isInteractive, isBusy, onTileTap]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>, coord: GridCoord) => {
      if (!isInteractive || isBusy) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onTileTap(coord);
        return;
      }
      if (!selected || selected.row !== coord.row || selected.col !== coord.col) return;
      let target: GridCoord | null = null;
      if (e.key === 'ArrowUp' && coord.row > 0) target = { row: coord.row - 1, col: coord.col };
      if (e.key === 'ArrowDown' && coord.row < GRID_SIZE - 1) target = { row: coord.row + 1, col: coord.col };
      if (e.key === 'ArrowLeft' && coord.col > 0) target = { row: coord.row, col: coord.col - 1 };
      if (e.key === 'ArrowRight' && coord.col < GRID_SIZE - 1) target = { row: coord.row, col: coord.col + 1 };
      if (target) {
        e.preventDefault();
        onSwapRequest(coord, target);
      }
    },
    [isInteractive, isBusy, onTileTap, onSwapRequest, selected]
  );

  const boardFrameRef = useRef<HTMLDivElement | null>(null);
  const cellPct = 100 / GRID_SIZE;
  const nowTs = Date.now();

  useEffect(() => {
    const el = boardFrameRef.current;
    if (!el || !shake) return;
    el.classList.remove('animate-shake-light', 'animate-shake-heavy');
    // Force reflow so consecutive shakes restart cleanly without remounting children
    void el.offsetWidth;
    el.classList.add(
      shake.intensity === 'heavy' ? 'animate-shake-heavy' : 'animate-shake-light'
    );
  }, [shake]);

  return (
    <div
      ref={boardFrameRef}
      className="relative aspect-square w-full select-none rounded-[20px] p-2 sm:p-2.5"
      style={{
        background:
          'linear-gradient(155deg, rgba(243,219,161,0.28) 0%, rgba(120,82,42,0.18) 45%, rgba(28,17,12,0.92) 100%)',
        boxShadow:
          '0 28px 64px rgba(0,0,0,0.72), 0 0 0 1px rgba(243,219,161,0.32), inset 0 1px 0 rgba(255,244,219,0.32)',
      }}
    >
      {/* Inner recessed cacao velvet tray */}
      <div
        className="relative h-full w-full overflow-hidden rounded-[13px] touch-none"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, #2F1C14 0%, #190F0B 72%, #110906 100%)',
          boxShadow: 'inset 0 3px 16px rgba(0,0,0,0.7)',
        }}
      >
        {/* Subtle checkerboard inlay cells */}
        <div className="pointer-events-none grid h-full w-full grid-cols-6 grid-rows-6">
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, idx) => {
            const r = Math.floor(idx / GRID_SIZE);
            const c = idx % GRID_SIZE;
            const lightCell = (r + c) % 2 === 0;
            return (
              <div
                key={idx}
                className="relative"
                style={{
                  backgroundColor: lightCell
                    ? 'rgba(248, 232, 206, 0.046)'
                    : 'rgba(0, 0, 0, 0.16)',
                  boxShadow: 'inset 0 0 0 0.5px rgba(243, 219, 161, 0.06)',
                }}
              />
            );
          })}
        </div>

        {/* Active interactive tiles with spring bounce motion */}
        <div className="absolute inset-0">
          {flatTiles.map((tile) => {
            const isSelected =
              selected !== null && selected.row === tile.row && selected.col === tile.col;
            const hinted = !isSelected && isHinted(tile.row, tile.col);
            const spawnRow = spawnOffsets.get(tile.id);
            const isAtSpawnOrigin =
              spawnRow !== undefined && settledOffsets !== spawnOffsets;
            const displayRow = isAtSpawnOrigin ? spawnRow : tile.row;
            const isGoldenBox = tile.special === 'golden-box';
            const isFreshGolden = isGoldenBox && goldenSpawnIds.has(tile.id);
            const justLanded =
              !isAtSpawnOrigin &&
              !tile.isMatched &&
              !isFreshGolden &&
              tile.landedAt !== undefined &&
              nowTs - tile.landedAt < 450;

            return (
              <button
                key={tile.id}
                type="button"
                aria-label={`${
                  isGoldenBox
                    ? `Golden Gift Box (${TILE_META[tile.kind].label}) — clears row and column`
                    : TILE_META[tile.kind].label
                }, row ${tile.row + 1}, column ${tile.col + 1}`}
                disabled={!isInteractive}
                onPointerDown={(e) => handlePointerDown(e, { row: tile.row, col: tile.col })}
                onPointerMove={handlePointerMove}
                onPointerUp={(e) => handlePointerUp(e, { row: tile.row, col: tile.col })}
                onPointerCancel={() => {
                  dragOriginRef.current = null;
                }}
                onKeyDown={(e) => handleKeyDown(e, { row: tile.row, col: tile.col })}
                className="absolute left-0 top-0 cursor-pointer focus-visible:outline-none focus-visible:z-20"
                style={{
                  width: `${cellPct}%`,
                  height: `${cellPct}%`,
                  transform: `translate3d(${tile.col * 100}%, ${displayRow * 100}%, 0)`,
                  transition: isAtSpawnOrigin
                    ? 'none'
                    : 'transform 260ms cubic-bezier(0.34, 1.42, 0.64, 1), opacity 160ms ease-out',
                  zIndex: isSelected ? 16 : isGoldenBox ? 11 : 5,
                }}
              >
                <div
                  className={`relative h-full w-full transition-transform duration-150 ${
                    tile.isMatched
                      ? 'animate-tile-pop'
                      : isFreshGolden
                      ? 'animate-golden-spawn'
                      : hinted
                      ? 'animate-tile-hint'
                      : justLanded
                      ? 'animate-tile-land'
                      : ''
                  } ${isSelected ? 'scale-112' : 'hover:scale-106 active:scale-92'}`}
                >
                  {isSelected && (
                    <span
                      className="pointer-events-none absolute inset-[4%] rounded-[14px]"
                      style={{
                        boxShadow:
                          '0 0 0 2.2px #FBE096, 0 0 22px var(--brand-accent-glow), inset 0 0 16px rgba(246, 220, 151, 0.3)',
                        background:
                          'radial-gradient(circle, rgba(246,220,151,0.22) 0%, rgba(246,220,151,0.03) 72%)',
                      }}
                    />
                  )}
                  <ConfectionPiece kind={tile.kind} special={tile.special} />
                </div>
              </button>
            );
          })}
        </div>

        {/* Dedicated sparkle, melted chocolate splash, shockwave & floating score canvas */}
        <ParticleCanvas burst={burst} />

        {/* Bold animated floating praise banner on cascades & Golden Gift Box bursts */}
        {praiseBanner && (
          <div
            key={praiseBanner.id}
            className="pointer-events-none absolute left-1/2 top-1/2 z-30 flex flex-col items-center justify-center whitespace-nowrap animate-praise-banner"
            aria-live="polite"
          >
            <span
              className="font-display text-4xl font-bold tracking-wide sm:text-[42px]"
              style={{
                background:
                  praiseBanner.tone === 'golden'
                    ? 'linear-gradient(180deg, #FFFFFF 0%, #FFE48F 52%, #D4901C 100%)'
                    : praiseBanner.tone === 'royal'
                    ? 'linear-gradient(180deg, #FFF7DF 0%, #F7C75C 50%, #C86C28 100%)'
                    : praiseBanner.tone === 'delicious'
                    ? 'linear-gradient(180deg, #FFF0F4 0%, #F8A5BC 55%, #C95B7A 100%)'
                    : 'linear-gradient(180deg, #FFFBF0 0%, #F6DC92 60%, #D99B3E 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter:
                  'drop-shadow(0 3px 0 rgba(20,10,6,0.95)) drop-shadow(0 8px 18px rgba(0,0,0,0.85))',
              }}
            >
              {praiseBanner.title}
            </span>
            {praiseBanner.multiplierText && (
              <span
                className="font-mono-code -mt-1 text-base font-bold tracking-[0.14em] text-[#FFF8E4]"
                style={{
                  textShadow: '0 2px 6px rgba(15,8,4,0.95), 0 0 14px rgba(247,209,110,0.72)',
                }}
              >
                {praiseBanner.multiplierText}
              </span>
            )}
          </div>
        )}

        {/* Subtle shuffle notice */}
        {isShuffling && (
          <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-black/35 backdrop-blur-[2px] animate-backdrop-fade">
            <span className="font-display text-2xl font-semibold tracking-wide text-[#F6DC97]">
              Freshly arranged
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
