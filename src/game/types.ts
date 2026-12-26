export type TileKind = 'truffle' | 'giftbox' | 'ribbon' | 'macaron' | 'praline';

export type TileSpecial = 'none' | 'golden-box';

export interface Tile {
  id: number;
  kind: TileKind;
  special: TileSpecial;
  row: number;
  col: number;
  isMatched?: boolean;
  isNew?: boolean;
  landedAt?: number;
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
  spawnGoldenBoxAt: GridCoord | null;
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

export interface PraiseBanner {
  id: number;
  title: string;
  multiplierText: string;
  tone: 'sweet' | 'delicious' | 'royal' | 'golden';
}

export interface SparkleBurst {
  id: number;
  coords: GridCoord[];
  colors: string[];
  kinds: TileKind[];
  blastRows: number[];
  blastCols: number[];
  blastOrigins: GridCoord[];
  center: GridCoord;
  points: number;
  combo: number;
  isGoldenBurst: boolean;
}
