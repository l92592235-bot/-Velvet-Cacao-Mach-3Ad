import type { BrandConfig, BrandPalette } from './types';

export const DEFAULT_BRAND: BrandConfig = {
  brandName: 'Velvet Cacao',
  couponCode: 'SWEET15',
  accentColor: '#5C2C16',
};

const HEX_COLOR_RE = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function normalizeHexColor(raw: unknown, fallback = DEFAULT_BRAND.accentColor): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  const match = trimmed.match(HEX_COLOR_RE);
  if (!match) return fallback;
  let hex = match[1];
  if (hex.length === 3) {
    hex = hex
      .split('')
      .map((ch) => ch + ch)
      .join('');
  }
  return `#${hex.toUpperCase()}`;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = normalizeHexColor(hex).slice(1);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [r, g, b];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function mixRgb(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function buildBrandPalette(accentColor: string): BrandPalette {
  const accent = normalizeHexColor(accentColor);
  const rgb = hexToRgb(accent);
  const lightRgb = mixRgb(rgb, [245, 224, 188], 0.34);
  const darkRgb = mixRgb(rgb, [16, 10, 8], 0.42);
  const lum = relativeLuminance(rgb);

  // Pick crisp accessible foreground text based on WCAG contrast ratio
  const onAccent = lum > 0.44 ? '#1B110C' : '#FAF3E8';

  return {
    accent,
    light: rgbToHex(...lightRgb),
    dark: rgbToHex(...darkRgb),
    glow: `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.52)`,
    softBorder: `rgba(${Math.round(lightRgb[0])}, ${Math.round(lightRgb[1])}, ${Math.round(lightRgb[2])}, 0.42)`,
    onAccent,
  };
}

export function parseBrandFromUrl(): BrandConfig {
  if (typeof window === 'undefined') return DEFAULT_BRAND;
  const params = new URLSearchParams(window.location.search);
  const brand = params.get('brand')?.trim();
  const coupon = params.get('coupon')?.trim();
  const color = params.get('color')?.trim();

  return {
    brandName: brand && brand.length > 0 ? brand.slice(0, 48) : DEFAULT_BRAND.brandName,
    couponCode: coupon && coupon.length > 0 ? coupon.toUpperCase().slice(0, 28) : DEFAULT_BRAND.couponCode,
    accentColor: color ? normalizeHexColor(color) : DEFAULT_BRAND.accentColor,
  };
}

export interface UpdateBrandMessage {
  type: 'UPDATE_BRAND';
  brandName?: unknown;
  couponCode?: unknown;
  accentColor?: unknown;
}

export function applyBrandUpdate(current: BrandConfig, data: unknown): BrandConfig | null {
  if (!data || typeof data !== 'object') return null;
  const msg = data as UpdateBrandMessage;
  if (msg.type !== 'UPDATE_BRAND') return null;

  const nextBrand =
    typeof msg.brandName === 'string' && msg.brandName.trim().length > 0
      ? msg.brandName.trim().slice(0, 48)
      : current.brandName;

  const nextCoupon =
    typeof msg.couponCode === 'string' && msg.couponCode.trim().length > 0
      ? msg.couponCode.trim().toUpperCase().slice(0, 28)
      : current.couponCode;

  const nextColor =
    typeof msg.accentColor === 'string' && msg.accentColor.trim().length > 0
      ? normalizeHexColor(msg.accentColor, current.accentColor)
      : current.accentColor;

  return {
    brandName: nextBrand,
    couponCode: nextCoupon,
    accentColor: nextColor,
  };
}
