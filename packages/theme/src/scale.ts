import { clampToGamut, hexToOklch, type Oklch } from './color.js';

export const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type Step = (typeof STEPS)[number];
export type Scale = Record<Step, Oklch>;

/*
 * 기준 곡선 = Tailwind CSS 4.3.5 theme.css 원본 값.
 * 유채색 명도 · 채도 모양 = blue, 회색 명도 = neutral, 회색 채도 모양 = gray.
 * 값을 바꾸면 모든 프로젝트의 단계가 바뀌므로 major 변경이다.
 */
const CHROMATIC_L = [0.97, 0.932, 0.882, 0.809, 0.707, 0.623, 0.546, 0.488, 0.424, 0.379, 0.282];
const CHROMATIC_C = [0.014, 0.032, 0.059, 0.105, 0.165, 0.214, 0.245, 0.243, 0.199, 0.146, 0.091];
const NEUTRAL_L = [0.985, 0.97, 0.922, 0.87, 0.708, 0.556, 0.439, 0.371, 0.269, 0.205, 0.145];
const NEUTRAL_C_SHAPE = [0.002, 0.003, 0.006, 0.01, 0.022, 0.027, 0.03, 0.034, 0.033, 0.034, 0.028].map(
  (v) => v / 0.034,
);

const INDEX_700 = STEPS.indexOf(700);
/** 입력 명도가 700 기준 명도에서 이만큼 안이면 700 에 놓는다. 브랜드 Semantic 이 700 을 주요색으로 쓰기 때문이다. */
const ANCHOR_700_TOLERANCE = 0.1;

export interface ChromaticScale {
  scale: Scale;
  /** 입력색을 그대로 놓은 단계 */
  anchor: Step;
}

/**
 * 채도가 낮은 색은 회색처럼 명도가 분포해야 자연스럽다(Tailwind 도 gray 와 blue 의 단계 명도가 다르다).
 * 입력 채도가 0 이면 회색 곡선, FULL_CHROMA 이상이면 유채색 곡선, 그 사이는 섞는다.
 */
const FULL_CHROMA = 0.12;
const NEUTRAL_C_REF = NEUTRAL_C_SHAPE.map((v) => v * 0.034);

function referenceCurves(c: number): { L: number[]; C: number[] } {
  const t = Math.min(1, c / FULL_CHROMA);
  const mix = (a: number[], b: number[]) => a.map((v, i) => v * (1 - t) + b[i] * t);
  return { L: mix(NEUTRAL_L, CHROMATIC_L), C: mix(NEUTRAL_C_REF, CHROMATIC_C) };
}

function pickAnchor(l: number, L: number[]): number {
  if (Math.abs(l - L[INDEX_700]) <= ANCHOR_700_TOLERANCE) return INDEX_700;
  // 양 끝(50 · 950)은 곡선 고정점이라 기준 단계로 쓰지 않는다
  let best = 1;
  for (let i = 1; i < STEPS.length - 1; i++) {
    if (Math.abs(l - L[i]) < Math.abs(l - L[best])) best = i;
  }
  return best;
}

/**
 * 입력색 하나로 50~950 을 만든다.
 * - 기준 단계에는 입력색을 그대로 둔다.
 * - 다른 단계의 명도는 기준 곡선에 입력과의 명도 차를 더하되, 50 과 950 으로 갈수록 그 차를 0 으로 줄인다.
 * - 채도는 기준 곡선의 모양 비율을 따르고, sRGB 를 넘으면 채도만 줄인다.
 * - 색조는 입력 그대로 둔다.
 */
export function chromaticScale(input: string | Oklch): ChromaticScale {
  const base = typeof input === 'string' ? hexToOklch(input) : input;
  const { L, C } = referenceCurves(base.c);
  const k = pickAnchor(base.l, L);
  const d = base.l - L[k];
  const first = L[0];
  const last = L[STEPS.length - 1];

  const scale = {} as Scale;
  STEPS.forEach((step, i) => {
    if (i === k) {
      scale[step] = base;
      return;
    }
    const ref = L[i];
    const f = i < k ? (first - ref) / (first - L[k]) : (ref - last) / (L[k] - last);
    const l = ref + d * f;
    const c = base.c * (C[i] / C[k]);
    scale[step] = clampToGamut({ l, c, h: base.h });
  });
  return { scale, anchor: STEPS[k] };
}

/** 회색. chroma 는 가장 진한 쪽의 채도이고, 밝은 쪽으로 갈수록 줄어든다. */
export function neutralScale(hue: number, chroma: number): Scale {
  const scale = {} as Scale;
  STEPS.forEach((step, i) => {
    scale[step] = clampToGamut({ l: NEUTRAL_L[i], c: chroma * NEUTRAL_C_SHAPE[i], h: hue });
  });
  return scale;
}

/** neutral: 'auto' 일 때 primary 에서 회색의 색조 · 채도를 정한다. */
export function autoNeutral(primary: Oklch): { hue: number; chroma: number } {
  return { hue: primary.h, chroma: Math.min(0.02, primary.c * 0.12) };
}
