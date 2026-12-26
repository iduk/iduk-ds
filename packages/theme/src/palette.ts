import { clampToGamut, contrastRatio, formatOklch, hexToOklch, oklchToHex, type Oklch } from './color.js';
import { chromaticScale, type Step } from './scale.js';

/**
 * 팔레트: 칩 · 태그 · 타일 · 카드 면에 쓰는 여러 색(선택 입력).
 * - 타일 면 = 입력색 그대로. 같은 명도로 끌어올리면 원래 진한 색(페리윙클 · 바이올렛)이 바랜다.
 * - 칩 면 = 정해진 명도에서 그 밝기의 최대 채도, 단 입력색 채도를 넘지 않는다.
 *   같은 명도라 여러 색이 한 세트로 보이고, 입력색보다 쨍해지지 않아 형광으로 튀지 않는다.
 */
export const PALETTE_SUBTLE_L = 0.92; // 칩 · 태그 면

export interface PaletteColor {
  name: string;
  /** 타일 · 카드 면 = 입력색 */
  face: Oklch;
  /** 타일 면 위 글자 · 아이콘 */
  fg: Oklch;
  /** 칩 · 태그 면 */
  subtle: Oklch;
  /** 칩 면 위 글자 · 아이콘 */
  subtleFg: Oklch;
}

const tint = (input: Oklch, l: number): Oklch => {
  const ceiling = clampToGamut({ l, c: 0.5, h: input.h }).c;
  return { l, c: Math.min(ceiling, input.c), h: input.h };
};

/**
 * 면 위 글자: 진한 글자와 옅은 글자 중 대비가 더 큰 쪽을 고르고, 그쪽에서 4.5:1 을 넘는 가장 가까운 단계를 쓴다.
 */
function textOn(bg: Oklch, scale: Record<Step, Oklch>, ink?: Oklch): Oklch {
  const bgHex = oklchToHex(bg);
  // brandDark 가 있으면 글자는 brandDark 를 쓴다. 면(입력색)은 보정하지 않는다
  if (ink && contrastRatio(oklchToHex(ink), bgHex) >= 4.5) return ink;
  const darkWins = contrastRatio(oklchToHex(scale[950]), bgHex) >= contrastRatio(oklchToHex(scale[50]), bgHex);
  const order: Step[] = darkWins ? [700, 800, 900, 950] : [100, 50];
  const hit = order.find((s) => contrastRatio(oklchToHex(scale[s]), bgHex) >= 4.5);
  if (hit) return scale[hit];
  return darkWins ? { l: 0, c: 0, h: 0 } : { l: 1, c: 0, h: 0 };
}

export function paletteColor(name: string, hex: string, ink?: Oklch): PaletteColor {
  const input = hexToOklch(hex);
  const scale = chromaticScale(input).scale;
  const subtle = tint(input, PALETTE_SUBTLE_L);
  return { name, face: input, fg: textOn(input, scale, ink), subtle, subtleFg: textOn(subtle, scale, ink) };
}

/** CSS 변수 줄. 밝은 · 어두운 화면 모두 같은 값이다(어두운 바탕에도 밝은 면을 그대로 올린다) */
export function paletteCss(colors: PaletteColor[]): { root: string[]; theme: string[] } {
  const root: string[] = [];
  const theme: string[] = [];
  for (const p of colors) {
    root.push(
      `  --ds-palette-${p.name}: ${formatOklch(p.face)};`,
      `  --ds-palette-${p.name}-fg: ${formatOklch(p.fg)};`,
      `  --ds-palette-${p.name}-subtle: ${formatOklch(p.subtle)};`,
      `  --ds-palette-${p.name}-subtle-fg: ${formatOklch(p.subtleFg)};`,
    );
    theme.push(
      `  --color-palette-${p.name}: var(--ds-palette-${p.name});`,
      `  --color-palette-${p.name}-fg: var(--ds-palette-${p.name}-fg);`,
      `  --color-palette-${p.name}-subtle: var(--ds-palette-${p.name}-subtle);`,
      `  --color-palette-${p.name}-subtle-fg: var(--ds-palette-${p.name}-subtle-fg);`,
    );
  }
  return { root, theme };
}

/**
 * 보조색(palette) 추가 규칙. 여러 색이 같은 톤(명도 · 채도)을 유지하게 한다.
 * 생성기는 입력색을 바꾸지 않고 알림만 낸다. 명도를 올려 맞추는 일은 색을 고르는 단계에서 사람이 한다.
 */
export const PALETTE_RULE = {
  l: [0.71, 0.8] as const,
  c: [0.13, 0.19] as const,
  minHueGap: 25,
  /** 핑크 계열 색상각(OKLCH). 이 구간은 채도 상한이 따로 있다 */
  pinkHue: [[320, 360], [0, 10]] as const,
  pinkMaxC: 0.165,
  lStep: 0.02,
};

const hueGap = (a: number, b: number) => {
  const d = Math.abs(a - b) % 360;
  return Math.min(d, 360 - d);
};

/** 규칙을 벗어난 점을 사용자 말로 돌려준다. 비어 있으면 통과 */
export function checkPalette(primary: string, palette: Record<string, string>, brandDark?: string): string[] {
  const R = PALETTE_RULE;
  const out: string[] = [];
  const entries = Object.entries(palette).map(([name, hex]) => ({ name, hex, o: hexToOklch(hex) }));
  const p = hexToOklch(primary);
  entries.forEach(({ name, hex, o }, i) => {
    const f = (v: number) => v.toFixed(3);
    if (o.l < R.l[0] || o.l > R.l[1]) out.push(`palette ${name}(${hex}) 명도 L ${f(o.l)} 가 ${R.l[0]}~${R.l[1]} 밖입니다.`);
    if (o.c < R.c[0] || o.c > R.c[1]) out.push(`palette ${name}(${hex}) 채도 C ${f(o.c)} 가 ${R.c[0]}~${R.c[1]} 밖입니다.`);
    const pink = R.pinkHue.some(([a, b]) => o.h >= a && o.h <= b);
    if (pink && o.c > R.pinkMaxC) out.push(`palette ${name}(${hex}) 는 핑크 계열이라 채도가 ${R.pinkMaxC} 를 넘지 않아야 합니다(현재 ${f(o.c)}).`);
    if (hueGap(o.h, p.h) < R.minHueGap) out.push(`palette ${name}(${hex}) 색상각이 primary 와 ${hueGap(o.h, p.h).toFixed(0)}도 차이입니다(${R.minHueGap}도 이상).`);
    for (const other of entries.slice(0, i)) {
      const g = hueGap(o.h, other.o.h);
      if (g < R.minHueGap) out.push(`palette ${name}(${hex}) 색상각이 ${other.name} 와 ${g.toFixed(0)}도 차이입니다(${R.minHueGap}도 이상).`);
    }
    if (brandDark && contrastRatio(brandDark, hex) < 4.5) {
      let l = o.l;
      let hit: string | undefined;
      for (let k = 0; k < 15 && !hit; k++) {
        l += R.lStep;
        const cand = oklchToHex(clampToGamut({ l, c: o.c, h: o.h }));
        if (contrastRatio(brandDark, cand) >= 4.5) hit = `${cand}(L ${l.toFixed(2)})`;
      }
      out.push(`palette ${name}(${hex}) 위 brandDark 글자 대비가 ${contrastRatio(brandDark, hex).toFixed(2)}:1 입니다. 명도를 ${R.lStep} 씩 올려 고르세요${hit ? `: 예) ${hit}` : ''}. 생성기는 입력색을 바꾸지 않습니다.`);
    }
  });
  return out;
}
