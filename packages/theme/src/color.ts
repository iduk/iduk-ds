/**
 * OKLCH ↔ sRGB 변환. 외부 의존 없이 Björn Ottosson 의 Oklab 정의식을 그대로 쓴다.
 * https://bottosson.github.io/posts/oklab/
 */

export interface Oklch {
  l: number; // 0~1
  c: number; // 0~약 0.4
  h: number; // 0~360
}

type Rgb = [number, number, number]; // 선형이 아닌 sRGB 0~1

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const fromLinear = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

export function hexToRgb(hex: string): Rgb {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) throw new Error(`HEX 형식이 아닙니다: ${hex}`);
  let s = m[1];
  if (s.length === 3) s = s.replace(/./g, (ch) => ch + ch);
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255) as Rgb;
}

export function rgbToHex([r, g, b]: Rgb): string {
  const to = (v: number) =>
    Math.round(Math.min(1, Math.max(0, v)) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`.toUpperCase();
}

export function rgbToOklch(rgb: Rgb): Oklch {
  const [r, g, b] = rgb.map(toLinear);
  const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const B = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  const c = Math.hypot(A, B);
  let h = (Math.atan2(B, A) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l: L, c, h: c < 1e-4 ? 0 : h };
}

/** 범위를 벗어난 값도 그대로 돌려준다. 범위 확인은 inGamut 로 한다. */
export function oklchToRgbUnclamped({ l, c, h }: Oklch): Rgb {
  const hr = (h * Math.PI) / 180;
  const A = c * Math.cos(hr);
  const B = c * Math.sin(hr);
  const l_ = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m_ = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s_ = (l - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const r = 4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_;
  const g = -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_;
  const b = -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_;
  return [r, g, b].map(fromLinear) as Rgb;
}

const EPS = 1e-4;
export function inGamut(color: Oklch): boolean {
  return oklchToRgbUnclamped(color).every((v) => v >= -EPS && v <= 1 + EPS);
}

/** 명도와 색조는 지키고 채도만 줄여 sRGB 안으로 넣는다. */
export function clampToGamut(color: Oklch): Oklch {
  if (inGamut(color)) return color;
  let lo = 0;
  let hi = color.c;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut({ ...color, c: mid })) lo = mid;
    else hi = mid;
  }
  return { ...color, c: lo };
}

export const hexToOklch = (hex: string) => rgbToOklch(hexToRgb(hex));
export const oklchToHex = (c: Oklch) => rgbToHex(oklchToRgbUnclamped(clampToGamut(c)));

/** CSS 값. 소수 자리를 고정해 같은 입력이면 같은 글자가 나오게 한다. */
export function formatOklch({ l, c, h }: Oklch, alpha?: number): string {
  const L = (l * 100).toFixed(1);
  const C = c.toFixed(3);
  const H = c < 1e-4 ? '0' : h.toFixed(1);
  return alpha === undefined ? `oklch(${L}% ${C} ${H})` : `oklch(${L}% ${C} ${H} / ${alpha})`;
}

/** WCAG 2 대비율 (두 HEX) */
export function contrastRatio(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = hexToRgb(hex).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
