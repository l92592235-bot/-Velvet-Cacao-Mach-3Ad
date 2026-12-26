import { useCallback, useEffect, useRef, useState } from 'react';
import { GRID_SIZE, TILE_META } from '../game/engine';
import type { GridCoord, SparkleBurst, Tile } from '../game/types';
import { ConfectionPiece } from './ConfectionPiece';
import { ParticleCanvas } from './ParticleCanvas';

interface MatchGridProps {
  board: (Tile | null)[][];
  selected: GridCoord | null;
  hintPair: [GridCoord, GridCoord] | null;
  spawnOffsets: Map<number, number>;
  isBusy: boolean;
  isInteractive: boolean;
  isShuffling: boolean;
  burst: SparkleBurst | null;
  onTileTap: (coord: GridCoord) => void;
  onSwapRequest: (a: GridCoord, b: GridCoord) => void;
}

const SWIPE_THRESHOLD_PX = 20;

export function MatchGrid({
  board,
  selected,
  hintPair,
  spawnOffsets,
  isBusy,
  isInteractive,
  isShuffling,
  burst,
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

  const cellPct = 100 / GRID_SIZE;

  return (
    <div
      className="relative aspect-square w-full select-none rounded-[20px] p-2 sm:p-2.5"
      style={{
        background:
          'linear-gradient(155deg, rgba(243,219,161,0.22) 0%, rgba(120,82,42,0.16) 45%, rgba(28,17,12,0.88) 100%)',
        boxShadow:
          '0 28px 60px rgba(0,0,0,0.68), 0 0 0 1px rgba(243,219,161,0.26), inset 0 1px 0 rgba(255,244,219,0.28)',
      }}
    >
      {/* Inner recessed cacao velvet tray */}
      <div
        className="relative h-full w-full overflow-hidden rounded-[13px] touch-none"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, #2B1A13 0%, #180E0A 72%, #110906 100%)',
          boxShadow: 'inset 0 2px 14px rgba(0,0,0,0.65)',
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
                    ? 'rgba(248, 232, 206, 0.042)'
                    : 'rgba(0, 0, 0, 0.14)',
                  boxShadow: 'inset 0 0 0 0.5px rgba(243, 219, 161, 0.055)',
                }}
              />
            );
          })}
        </div>

        {/* Active interactive tiles */}
        <div className="absolute inset-0">
          {flatTiles.map((tile) => {
            const isSelected =
              selected !== null && selected.row === tile.row && selected.col === tile.col;
            const hinted = !isSelected && isHinted(tile.row, tile.col);
            const spawnRow = spawnOffsets.get(tile.id);
            const isAtSpawnOrigin =
              spawnRow !== undefined && settledOffsets !== spawnOffsets;
            const displayRow = isAtSpawnOrigin ? spawnRow : tile.row;

            return (
              <button
                key={tile.id}
                type="button"
                aria-label={`${TILE_META[tile.kind].label}${tile.special === 'seal' ? ' with Gold Seal' : ''}, row ${tile.row + 1}, column ${tile.col + 1}`}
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
                    : 'transform 225ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease-out',
                  zIndex: isSelected ? 15 : tile.special === 'seal' ? 10 : 5,
                }}
              >
                <div
                  className={`relative h-full w-full transition-transform duration-150 ${
                    tile.isMatched ? 'animate-tile-pop' : hinted ? 'animate-tile-hint' : ''
                  } ${isSelected ? 'scale-110' : 'hover:scale-105 active:scale-95'}`}
                >
                  {isSelected && (
                    <span
                      className="pointer-events-none absolute inset-[5%] rounded-[14px]"
                      style={{
                        boxShadow:
                          '0 0 0 2px #F6DC97, 0 0 18px var(--brand-accent-glow), inset 0 0 14px rgba(246, 220, 151, 0.25)',
                        background:
                          'radial-gradient(circle, rgba(246,220,151,0.18) 0%, rgba(246,220,151,0.03) 70%)',
                      }}
                    />
                  )}
                  <ConfectionPiece kind={tile.kind} special={tile.special} />
                </div>
              </button>
            );
          })}
        </div>

        {/* Dedicated sparkle / floating-score canvas overlay */}
        <ParticleCanvas burst={burst} />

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
