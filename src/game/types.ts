export type TileKind = 'truffle' | 'giftbox' | 'ribbon' | 'macaron' | 'praline';

export type TileSpecial = 'none' | 'seal';

export interface Tile {
  id: number;
  kind: TileKind;
  special: TileSpecial;
  row: number;
  col: number;
  isMatched?: boolean;
  isNew?: boolean;
}

export interface GridCoord {
  row: number;
  col: number;
}

export interface ValidMove {
  a: GridCoord;
  b: GridCoord;
}

export interface MatchGroup {
  kind: TileKind;
  coords: GridCoord[];
  spawnSealAt: GridCoord | null;
}

export type GamePhase = 'title' | 'playing' | 'victory';

export interface BrandConfig {
  brandName: string;
  couponCode: string;
  accentColor: string;
}

export interface BrandPalette {
  accent: string;
  light: string;
  dark: string;
  glow: string;
  softBorder: string;
  onAccent: string;
}

export interface SparkleBurst {
  id: number;
  coords: GridCoord[];
  colors: string[];
  sealRows: number[];
  sealCols: number[];
  center: GridCoord;
  points: number;
  combo: number;
  isSealBlast: boolean;
}
