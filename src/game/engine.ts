import type { GridCoord, MatchGroup, Tile, TileKind, ValidMove } from './types';

export const GRID_SIZE = 6;
export const ROUND_DURATION = 30;
export const TARGET_SCORE = 1500;

export const TILE_KINDS: TileKind[] = ['truffle', 'giftbox', 'ribbon', 'macaron', 'praline'];

export const TILE_META: Record<
  TileKind,
  { label: string; particleColor: string; splashColor: string; gemColor: string }
> = {
  truffle: {
    label: 'Dark Truffle',
    particleColor: '#D69A64',
    splashColor: '#3C1D0E',
    gemColor: '#7B4624',
  },
  giftbox: {
    label: 'Velvet Gift Box',
    particleColor: '#F0758B',
    splashColor: '#4E1A16',
    gemColor: '#B82545',
  },
  ribbon: {
    label: 'Golden Ribbon',
    particleColor: '#F9DE93',
    splashColor: '#693B17',
    gemColor: '#E5B44D',
  },
  macaron: {
    label: 'Rose Macaron',
    particleColor: '#F8B9C9',
    splashColor: '#5B2524',
    gemColor: '#E484A0',
  },
  praline: {
    label: 'Pistachio Praline',
    particleColor: '#9CE0B2',
    splashColor: '#2B3A24',
    gemColor: '#3FA168',
  },
};

let nextTileId = 1;

export function allocateTileId(): number {
  return nextTileId++;
}

export function randomKind(exclude: TileKind[] = []): TileKind {
  const pool = exclude.length > 0 ? TILE_KINDS.filter((k) => !exclude.includes(k)) : TILE_KINDS;
  const source = pool.length > 0 ? pool : TILE_KINDS;
  return source[Math.floor(Math.random() * source.length)];
}

export function cloneBoard(board: (Tile | null)[][]): (Tile | null)[][] {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

export function areAdjacent(a: GridCoord, b: GridCoord): boolean {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col) === 1;
}

export function swapCoords(board: (Tile | null)[][], a: GridCoord, b: GridCoord): (Tile | null)[][] {
  const next = cloneBoard(board);
  const tileA = next[a.row][a.col];
  const tileB = next[b.row][b.col];

  if (tileA) {
    tileA.row = b.row;
    tileA.col = b.col;
  }
  if (tileB) {
    tileB.row = a.row;
    tileB.col = a.col;
  }

  next[a.row][a.col] = tileB;
  next[b.row][b.col] = tileA;
  return next;
}

interface RunSegment {
  kind: TileKind;
  coords: GridCoord[];
  length: number;
}

export function findMatchGroups(
  board: (Tile | null)[][],
  priorityCoords: GridCoord[] = []
): MatchGroup[] {
  const runs: RunSegment[] = [];

  // Horizontal runs
  for (let r = 0; r < GRID_SIZE; r++) {
    let c = 0;
    while (c < GRID_SIZE) {
      const tile = board[r][c];
      if (!tile) {
        c++;
        continue;
      }
      let end = c + 1;
      while (end < GRID_SIZE && board[r][end]?.kind === tile.kind) {
        end++;
      }
      const len = end - c;
      if (len >= 3) {
        const coords: GridCoord[] = [];
        for (let k = c; k < end; k++) coords.push({ row: r, col: k });
        runs.push({ kind: tile.kind, coords, length: len });
      }
      c = end;
    }
  }

  // Vertical runs
  for (let c = 0; c < GRID_SIZE; c++) {
    let r = 0;
    while (r < GRID_SIZE) {
      const tile = board[r][c];
      if (!tile) {
        r++;
        continue;
      }
      let end = r + 1;
      while (end < GRID_SIZE && board[end][c]?.kind === tile.kind) {
        end++;
      }
      const len = end - r;
      if (len >= 3) {
        const coords: GridCoord[] = [];
        for (let k = r; k < end; k++) coords.push({ row: k, col: c });
        runs.push({ kind: tile.kind, coords, length: len });
      }
      r = end;
    }
  }

  if (runs.length === 0) return [];

  // Merge intersecting runs of the same kind into unified MatchGroups
  const visited = new Array(runs.length).fill(false);
  const groups: MatchGroup[] = [];

  const shareCoord = (a: RunSegment, b: RunSegment) =>
    a.kind === b.kind &&
    a.coords.some((ca) => b.coords.some((cb) => ca.row === cb.row && ca.col === cb.col));

  for (let i = 0; i < runs.length; i++) {
    if (visited[i]) continue;
    visited[i] = true;
    const queue = [runs[i]];
    const mergedMap = new Map<string, GridCoord>();
    let maxRunLen = runs[i].length;
    const kind = runs[i].kind;

    while (queue.length > 0) {
      const current = queue.shift()!;
      if (current.length > maxRunLen) maxRunLen = current.length;
      for (const coord of current.coords) {
        mergedMap.set(`${coord.row},${coord.col}`, coord);
      }
      for (let j = 0; j < runs.length; j++) {
        if (!visited[j] && shareCoord(current, runs[j])) {
          visited[j] = true;
          queue.push(runs[j]);
        }
      }
    }

    const coords = Array.from(mergedMap.values());
    let spawnGoldenBoxAt: GridCoord | null = null;

    if (maxRunLen >= 4 || coords.length >= 5) {
      const prioritized = priorityCoords.find((pc) =>
        coords.some((gc) => gc.row === pc.row && gc.col === pc.col)
      );
      spawnGoldenBoxAt = prioritized ?? coords[Math.floor(coords.length / 2)];
    }

    groups.push({ kind, coords, spawnGoldenBoxAt });
  }

  return groups;
}

/**
 * Expands any Golden Gift Box tiles caught in the match (or explicitly activated via swap)
 * to clear their entire row AND column, chaining recursively if another Golden Gift Box is hit!
 */
export function expandMatchesWithGoldenBoxes(
  board: (Tile | null)[][],
  initialCoords: GridCoord[]
): {
  clearedCoords: GridCoord[];
  blastRows: number[];
  blastCols: number[];
  blastOrigins: GridCoord[];
  triggeredCount: number;
} {
  const clearedMap = new Map<string, GridCoord>();
  const blastRowSet = new Set<number>();
  const blastColSet = new Set<number>();
  const triggeredKeys = new Set<string>();
  const blastOrigins: GridCoord[] = [];
  const queue: GridCoord[] = [];

  for (const c of initialCoords) {
    const key = `${c.row},${c.col}`;
    if (!clearedMap.has(key)) {
      clearedMap.set(key, c);
      queue.push(c);
    }
  }

  while (queue.length > 0) {
    const coord = queue.shift()!;
    const key = `${coord.row},${coord.col}`;
    const tile = board[coord.row]?.[coord.col];
    if (!tile || tile.special !== 'golden-box' || triggeredKeys.has(key)) continue;

    triggeredKeys.add(key);
    blastOrigins.push(coord);
    blastRowSet.add(coord.row);
    blastColSet.add(coord.col);

    for (let col = 0; col < GRID_SIZE; col++) {
      const rk = `${coord.row},${col}`;
      if (!clearedMap.has(rk) && board[coord.row][col]) {
        const nextCoord = { row: coord.row, col };
        clearedMap.set(rk, nextCoord);
        queue.push(nextCoord);
      }
    }

    for (let row = 0; row < GRID_SIZE; row++) {
      const ck = `${row},${coord.col}`;
      if (!clearedMap.has(ck) && board[row][coord.col]) {
        const nextCoord = { row, col: coord.col };
        clearedMap.set(ck, nextCoord);
        queue.push(nextCoord);
      }
    }
  }

  return {
    clearedCoords: Array.from(clearedMap.values()),
    blastRows: Array.from(blastRowSet),
    blastCols: Array.from(blastColSet),
    blastOrigins,
    triggeredCount: triggeredKeys.size,
  };
}

export function findValidMoves(board: (Tile | null)[][]): ValidMove[] {
  const moves: ValidMove[] = [];

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const tile = board[r][c];
      if (!tile) continue;

      if (c + 1 < GRID_SIZE && board[r][c + 1]) {
        const neighbor = board[r][c + 1]!;
        if (tile.special === 'golden-box' || neighbor.special === 'golden-box') {
          moves.push({ a: { row: r, col: c }, b: { row: r, col: c + 1 } });
        } else if (neighbor.kind !== tile.kind) {
          const swapped = swapCoords(board, { row: r, col: c }, { row: r, col: c + 1 });
          if (findMatchGroups(swapped).length > 0) {
            moves.push({ a: { row: r, col: c }, b: { row: r, col: c + 1 } });
          }
        }
      }

      if (r + 1 < GRID_SIZE && board[r + 1][c]) {
        const neighbor = board[r + 1][c]!;
        if (tile.special === 'golden-box' || neighbor.special === 'golden-box') {
          moves.push({ a: { row: r, col: c }, b: { row: r + 1, col: c } });
        } else if (neighbor.kind !== tile.kind) {
          const swapped = swapCoords(board, { row: r, col: c }, { row: r + 1, col: c });
          if (findMatchGroups(swapped).length > 0) {
            moves.push({ a: { row: r, col: c }, b: { row: r + 1, col: c } });
          }
        }
      }
    }
  }

  return moves;
}

export function createInitialBoard(): Tile[][] {
  for (let attempt = 0; attempt < 40; attempt++) {
    const board: Tile[][] = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      const row: Tile[] = [];
      for (let c = 0; c < GRID_SIZE; c++) {
        const exclude: TileKind[] = [];
        if (c >= 2 && row[c - 1].kind === row[c - 2].kind) {
          exclude.push(row[c - 1].kind);
        }
        if (r >= 2 && board[r - 1][c].kind === board[r - 2][c].kind) {
          exclude.push(board[r - 1][c].kind);
        }
        row.push({
          id: allocateTileId(),
          kind: randomKind(exclude),
          special: 'none',
          row: r,
          col: c,
        });
      }
      board.push(row);
    }

    if (findValidMoves(board).length >= 2) {
      return board;
    }
  }

  const fallback: Tile[][] = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    const row: Tile[] = [];
    for (let c = 0; c < GRID_SIZE; c++) {
      row.push({
        id: allocateTileId(),
        kind: TILE_KINDS[(r * 2 + c) % TILE_KINDS.length],
        special: 'none',
        row: r,
        col: c,
      });
    }
    fallback.push(row);
  }
  fallback[0][2].kind = fallback[0][0].kind;
  fallback[1][1].kind = fallback[0][0].kind;
  return fallback;
}

export function shuffleBoard(board: (Tile | null)[][]): Tile[][] {
  const flatKinds: TileKind[] = [];
  const flatSpecials: ('none' | 'golden-box')[] = [];

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const t = board[r][c];
      flatKinds.push(t ? t.kind : randomKind());
      flatSpecials.push(t ? t.special : 'none');
    }
  }

  for (let attempt = 0; attempt < 30; attempt++) {
    for (let i = flatKinds.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [flatKinds[i], flatKinds[j]] = [flatKinds[j], flatKinds[i]];
      [flatSpecials[i], flatSpecials[j]] = [flatSpecials[j], flatSpecials[i]];
    }

    const candidate: Tile[][] = [];
    let idx = 0;
    for (let r = 0; r < GRID_SIZE; r++) {
      const row: Tile[] = [];
      for (let c = 0; c < GRID_SIZE; c++) {
        row.push({
          id: allocateTileId(),
          kind: flatKinds[idx],
          special: flatSpecials[idx],
          row: r,
          col: c,
          isNew: true,
        });
        idx++;
      }
      candidate.push(row);
    }

    if (findMatchGroups(candidate).length === 0 && findValidMoves(candidate).length > 0) {
      return candidate;
    }
  }

  return createInitialBoard();
}

export function calculateMatchPoints(
  baseTileCount: number,
  extraBurstCleared: number,
  combo: number
): number {
  let base = 0;
  if (baseTileCount <= 3) base = 100;
  else if (baseTileCount === 4) base = 250;
  else base = 400 + (baseTileCount - 5) * 80;

  const multiplier = combo <= 1 ? 1 : combo;
  const total = (base + extraBurstCleared * 55) * multiplier;
  return Math.round(total / 10) * 10;
}

export function resolveClearAndRefill(
  board: (Tile | null)[][],
  clearedCoords: GridCoord[],
  groups: MatchGroup[]
): { nextBoard: Tile[][]; spawnRows: Map<number, number>; spawnedGoldenIds: number[] } {
  const working = cloneBoard(board);
  const goldenSpawns = new Map<string, TileKind>();

  for (const group of groups) {
    if (group.spawnGoldenBoxAt) {
      const key = `${group.spawnGoldenBoxAt.row},${group.spawnGoldenBoxAt.col}`;
      const existing = working[group.spawnGoldenBoxAt.row][group.spawnGoldenBoxAt.col];
      if (!existing || existing.special !== 'golden-box') {
        goldenSpawns.set(key, group.kind);
      }
    }
  }

  const spawnedGoldenIds: number[] = [];

  for (const coord of clearedCoords) {
    const key = `${coord.row},${coord.col}`;
    if (goldenSpawns.has(key)) {
      const newId = allocateTileId();
      spawnedGoldenIds.push(newId);
      working[coord.row][coord.col] = {
        id: newId,
        kind: goldenSpawns.get(key)!,
        special: 'golden-box',
        row: coord.row,
        col: coord.col,
        isNew: false,
        landedAt: Date.now(),
      };
    } else {
      working[coord.row][coord.col] = null;
    }
  }

  const nextBoard: Tile[][] = Array.from({ length: GRID_SIZE }, () =>
    new Array<Tile>(GRID_SIZE)
  );
  const spawnRows = new Map<number, number>();
  const now = Date.now();

  for (let c = 0; c < GRID_SIZE; c++) {
    let writeRow = GRID_SIZE - 1;
    for (let r = GRID_SIZE - 1; r >= 0; r--) {
      const tile = working[r][c];
      if (tile) {
        const fell = tile.row !== writeRow;
        tile.row = writeRow;
        tile.col = c;
        tile.isMatched = false;
        tile.isNew = false;
        if (fell) tile.landedAt = now;
        nextBoard[writeRow][c] = tile;
        writeRow--;
      }
    }

    let spawnOffset = 1;
    for (let r = writeRow; r >= 0; r--) {
      const newTile: Tile = {
        id: allocateTileId(),
        kind: randomKind(),
        special: 'none',
        row: r,
        col: c,
        isNew: true,
        landedAt: now,
      };
      nextBoard[r][c] = newTile;
      spawnRows.set(newTile.id, -spawnOffset);
      spawnOffset++;
    }
  }

  return { nextBoard, spawnRows, spawnedGoldenIds };
}
