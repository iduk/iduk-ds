import { STEPS, type Step } from './scale.js';

/*
 * Semantic 토큰 = 역할 이름 → 밝은 · 어두운 화면에서 가리킬 단계.
 * 컴포넌트는 이 이름만 쓴다. 단계(Primitive)는 Tailwind 클래스로 열지 않는다.
 */

export type ScaleName = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
export const STATUS = ['success', 'warning', 'danger', 'info'] as const;
export type Status = (typeof STATUS)[number];

type Lch = { l: number; c: number; h: number };
/**
 * 상태색의 글자 · 옅은 면 · 보더. 단계(50 · 700 등)에서 고르지 않고 직접 정한 고정 값이다.
 * 밝은 화면은 명도 0.96 이상의 맑은 면에 채도 높은 아이콘색, 어두운 화면은 바탕보다 살짝 밝은 면에 밝은 아이콘색을 쓴다.
 * 색조는 민트 · 레몬 · 로즈 · 하늘. 면 위 -fg 는 두 화면 모두 4.5:1 이상이다.
 */
export const STATUS_TONE: Record<Status, Record<'fg' | 'bg' | 'border', { light: Lch; dark: Lch }>> = {
  success: {
    fg: { light: { l: 0.52, c: 0.13, h: 158 }, dark: { l: 0.83, c: 0.16, h: 160 } },
    bg: { light: { l: 0.965, c: 0.038, h: 166 }, dark: { l: 0.29, c: 0.045, h: 162 } },
    border: { light: { l: 0.88, c: 0.08, h: 164 }, dark: { l: 0.42, c: 0.075, h: 162 } },
  },
  warning: {
    fg: { light: { l: 0.56, c: 0.15, h: 48 }, dark: { l: 0.86, c: 0.155, h: 85 } },
    bg: { light: { l: 0.975, c: 0.055, h: 98 }, dark: { l: 0.3, c: 0.05, h: 75 } },
    border: { light: { l: 0.9, c: 0.11, h: 95 }, dark: { l: 0.43, c: 0.08, h: 78 } },
  },
  danger: {
    fg: { light: { l: 0.555, c: 0.215, h: 20 }, dark: { l: 0.77, c: 0.15, h: 18 } },
    bg: { light: { l: 0.96, c: 0.022, h: 12 }, dark: { l: 0.29, c: 0.06, h: 18 } },
    border: { light: { l: 0.88, c: 0.065, h: 14 }, dark: { l: 0.43, c: 0.1, h: 18 } },
  },
  info: {
    fg: { light: { l: 0.54, c: 0.16, h: 248 }, dark: { l: 0.81, c: 0.11, h: 240 } },
    bg: { light: { l: 0.965, c: 0.022, h: 232 }, dark: { l: 0.29, c: 0.05, h: 248 } },
    border: { light: { l: 0.88, c: 0.06, h: 236 }, dark: { l: 0.43, c: 0.08, h: 246 } },
  },
};

/** 단계 참조. 'white' · 'black' 은 고정 값 */
export type Ref = { scale: ScaleName; step: Step; alpha?: number } | 'white' | 'black' | 'on-primary' | 'graphic' | 'control' | 'ink' | 'mark' | 'select-line' | 'select-tint' | { brandText: Step } | { tone: number } | { solid: ScaleName; by: number } | { status: Status; part: 'fg' | 'bg' | 'border' };

export interface Token {
  /** CSS 변수 이름(-- 제외)이자 Tailwind 색 이름 */
  name: string;
  light: Ref;
  dark: Ref;
  role: string;
}

const n = (step: Step, alpha?: number): Ref => ({ scale: 'neutral', step, alpha });
const p = (step: Step, alpha?: number): Ref => ({ scale: 'primary', step, alpha });
/** 어두운 화면 면: 회색 색조 · 채도로 명도만 정한 색. 단계 사이 명도가 필요해서 둔다 */
const tone = (l: number): Ref => ({ tone: l });

/**
 * 어두운 화면 면의 명도. 바탕은 차콜(#222 = 명도 25.0), 그 위 면은 한 단계씩 밝게.
 */
export const DARK_TONE = {
  bg: 0.25,
  subtle: 0.268,
  surface: 0.288,
  muted: 0.33,
  border: 0.34,
  hover: 0.37,
  strong: 0.42,
  pressed: 0.42,
} as const;

/** 공통 Semantic. 브랜드 입력의 색조를 따르는 것은 neutral 'auto' 를 거친 회색뿐이다. */
export const COMMON: Token[] = [
  { name: 'ds-bg', light: 'white', dark: tone(DARK_TONE.bg), role: '페이지 바탕' },
  { name: 'ds-surface', light: 'white', dark: tone(DARK_TONE.surface), role: '카드 · 메뉴 · 모달 · 입력칸 바탕' },
  { name: 'ds-surface-subtle', light: n(50), dark: tone(DARK_TONE.subtle), role: '아주 옅은 면: 표 머리 · 읽기 전용 입력 · 사이드바' },
  { name: 'ds-surface-muted', light: n(100), dark: tone(DARK_TONE.muted), role: '옅은 면: 스켈레톤 · 보조 버튼 · 칩' },
  { name: 'ds-surface-hover', light: n(200), dark: tone(DARK_TONE.hover), role: '버튼 밖 요소의 hover 면' },
  { name: 'ds-surface-pressed', light: n(300), dark: tone(DARK_TONE.pressed), role: '버튼 밖 요소의 눌림 면' },
  // ink = brandDark 입력, 없으면 neutral 950. 어두운 화면 본문은 밝은 회색 그대로다
  { name: 'ds-fg', light: 'ink', dark: n(50), role: '기본 글자' },
  { name: 'ds-fg-secondary', light: n(700), dark: n(300), role: '보조 글자' },
  { name: 'ds-fg-tertiary', light: n(500), dark: n(400), role: '설명 · 힌트 글자' },
  // 아이콘 색. 글자 옆 아이콘은 글자색을 따르고(currentColor), 혼자 놓인 아이콘만 이 두 색을 쓴다
  { name: 'ds-icon', light: n(600), dark: n(300), role: '혼자 놓인 아이콘(눌러서 쓰는 것)' },
  { name: 'ds-icon-subtle', light: n(500), dark: n(400), role: '입력칸 · 목록 안 장식 아이콘(검색 돋보기 · 펼침 화살표)' },
  { name: 'ds-fg-disabled', light: n(400), dark: n(600), role: '비활성 글자' },
  { name: 'ds-fg-inverse', light: 'white', dark: 'ink', role: '진한 면 위 글자' },
  { name: 'ds-border', light: n(200), dark: tone(DARK_TONE.border), role: '기본 보더 · 구분선' },
  { name: 'ds-border-strong', light: n(300), dark: tone(DARK_TONE.strong), role: '테두리 버튼 보더 · 강조 구분선' },
  { name: 'ds-ring', light: n(500), dark: n(400), role: '포커스 링. 브랜드와 무관하다' },
  // 선택 컨트롤 테두리: 테두리가 컨트롤의 유일한 모양이라 바탕 · 면과 3:1 을 넘는 가장 옅은 회색 단계를 생성기가 고른다
  { name: 'ds-border-control', light: 'control', dark: 'control', role: '입력칸 · Checkbox · Radio 테두리와 꺼진 Switch 트랙. 바탕 · 면 대비 3:1' },
  // 진한 선택 면(슬라이더 · 분할 선택 · 진행 내역 등). 체크박스 · 라디오 · 스위치 · 칩 · 달력은 brand-primary, 선택 칸 · 탭은 brand-selected 를 쓴다
  { name: 'ds-selected', light: 'ink', dark: n(50), role: '고른 상태의 면 · 테두리 · 표시줄' },
  { name: 'ds-on-selected', light: 'white', dark: 'ink', role: '고른 상태 면 위 글자 · 아이콘' },
  // 진한 면 위에서 고름을 알리는 작은 표시(체크 · 점 · 손잡이)만 브랜드 색이다. 입력색이 면에 묻히면 생성기가 on-selected 를 고른다
  { name: 'ds-selected-mark', light: 'mark', dark: 'mark', role: '고른 상태 면 위 체크 · 점 · 손잡이. 입력색 그대로, 면과 4.5:1 이 안 되면 on-selected' },
  // 뜻이 있는 빨강. 상태색(오류)과 이름을 나눠 프로젝트가 따로 바꿀 수 있게 한다. 브랜드 입력은 바꾸지 않는다
  { name: 'ds-date-holiday', light: { status: 'danger', part: 'fg' }, dark: { status: 'danger', part: 'fg' }, role: '달력의 일요일 · 공휴일 글자' },
  { name: 'ds-price-discount', light: { status: 'danger', part: 'fg' }, dark: { status: 'danger', part: 'fg' }, role: '할인율 글자' },
  { name: 'ds-overlay', light: { scale: 'neutral', step: 950, alpha: 0.5 }, dark: { scale: 'neutral', step: 950, alpha: 0.7 }, role: '모달 뒤 덮개' },
];

/** 상태색. 브랜드 입력이 바꾸지 않는다. */
export const STATUS_TOKENS: Token[] = STATUS.flatMap((s) => [
  { name: `ds-${s}-fg`, light: { status: s, part: 'fg' }, dark: { status: s, part: 'fg' }, role: `${s} 글자 · 아이콘` },
  { name: `ds-${s}-bg`, light: { status: s, part: 'bg' }, dark: { status: s, part: 'bg' }, role: `${s} 옅은 면` },
  { name: `ds-${s}-border`, light: { status: s, part: 'border' }, dark: { status: s, part: 'border' }, role: `${s} 보더` },
  // 채운 면: 흰 글자가 4.5:1 을 넘는 가장 밝은 단계(600 · 700 · 800 중). 두 화면 같은 값이다
  { name: `ds-${s}-solid`, light: { solid: s, by: 0 }, dark: { solid: s, by: 0 }, role: `${s} 채운 면(위험 버튼 등)` },
  { name: `ds-${s}-solid-hover`, light: { solid: s, by: 1 }, dark: { solid: s, by: 1 }, role: `${s} 채운 면 hover` },
  { name: `ds-${s}-solid-pressed`, light: { solid: s, by: 2 }, dark: { solid: s, by: 2 }, role: `${s} 채운 면 눌림` },
  { name: `ds-${s}-on-solid`, light: 'white', dark: 'white', role: `${s} 채운 면 위 글자` },
] as Token[]);

/** 단계를 몇 칸 옮긴 단계. 양 끝에서 멈춘다 */
const stepAt = (step: Step, by: number): Step => STEPS[Math.max(0, Math.min(STEPS.length - 1, STEPS.indexOf(step) + by))];

/** 입력색이 이 단계 이하면 「밝은 브랜드색」으로 본다 */
export const LIGHT_ANCHOR_MAX: Step = 200;
/** 어두운 화면에서 입력색을 그대로 쓰는 단계 상한. 더 진한 면은 어두운 바탕과 구분되지 않아 단계 규칙으로 돌아간다 */
export const DARK_FACE_MAX: Step = 600;

/**
 * 브랜드 Semantic 16개. 브랜드 면은 주요 버튼, 켜진 스위치, 진행 막대, 고른 체크박스 · 라디오 · 칩 · 날짜에 쓴다.
 * 보조 · 절제 · 글자만 버튼은 브랜드 토큰이 아니라 공통 회색 토큰을 쓴다(guide/brand.md 2절).
 * - Primary 버튼 면 = 입력색이 놓인 단계(anchor). hover · 눌림은 한 단계씩, 밝은 브랜드색(anchor 200 이하)은 두 단계씩.
 *   어두운 화면은 anchor 가 600 이하면 같은 면, 더 진하면 400 → 300 → 200.
 * - 브랜드 글자 700 → 800 → 900(어두운 화면 300 → 200 → 100): 링크 · 강조 숫자 · 브랜드 테두리 버튼 글자.
 *
 * dir = 1 이면 hover · 눌림이 진해지고, -1 이면 옅어진다. 진한 글자를 올린 면이 진해지며 대비 4.5:1 아래로 떨어지면 생성기가 -1 을 고른다.
 */
export function brandTokens(anchor: Step, dir: 1 | -1 = 1): Token[] {
  const bright = STEPS.indexOf(anchor) <= STEPS.indexOf(LIGHT_ANCHOR_MAX);
  const shift = bright ? 2 : 1;
  const darkFace = STEPS.indexOf(anchor) <= STEPS.indexOf(DARK_FACE_MAX);
  const face = (by: number): { light: Ref; dark: Ref } => ({
    light: p(stepAt(anchor, dir * by * shift)),
    dark: darkFace ? p(stepAt(anchor, dir * by * shift)) : p(stepAt(400, -by)),
  });
  return [
    { name: 'ds-brand-primary', ...face(0), role: '주요 버튼 면' },
    { name: 'ds-brand-primary-hover', ...face(1), role: '주요 버튼 hover' },
    { name: 'ds-brand-primary-pressed', ...face(2), role: '주요 버튼 눌림' },
    { name: 'ds-brand-on-primary', light: 'on-primary', dark: 'on-primary', role: '주요 버튼 면 위 글자 · 아이콘' },
    // brandDark 가 있으면 브랜드 글자도 ink(밝은 화면) · 기본 글자(어두운 화면)다. 밝은 팝 색으로 글자를 쓰지 않는다
    { name: 'ds-brand-fg', light: { brandText: 700 }, dark: { brandText: 300 }, role: '브랜드 글자 · 링크 · 강조 숫자 · 브랜드 테두리 버튼 글자' },
    { name: 'ds-brand-fg-hover', light: { brandText: 800 }, dark: { brandText: 200 }, role: '브랜드 글자 hover' },
    { name: 'ds-brand-fg-pressed', light: { brandText: 900 }, dark: { brandText: 100 }, role: '브랜드 글자 눌림' },
    { name: 'ds-brand-border', light: p(400, 0.48), dark: p(600, 0.48), role: '브랜드 테두리 버튼 보더(밝은 브랜드색에는 쓰지 않는다)' },
    { name: 'ds-brand-border-state', light: p(400), dark: p(500), role: '브랜드 테두리 버튼 보더 hover · 눌림' },
    { name: 'ds-brand-hover-bg', light: p(50), dark: p(900), role: '브랜드 테두리 버튼 hover 면' },
    { name: 'ds-brand-pressed-bg', light: p(100), dark: p(800), role: '브랜드 테두리 버튼 눌림 면' },
    // 고른 선택 칸(선택 타일 · 행, FieldLabel 선택 카드)과 탭. 테두리는 메인색, 면은 메인색이 살짝 비치는 옅은 색이다
    { name: 'ds-brand-selected', light: 'select-line', dark: 'select-line', role: '고른 선택 칸의 테두리와 탭 인디케이터. 주요 버튼 면 색, 바탕과 3:1 이 안 되면 brandDark 또는 같은 색의 다른 단계' },
    { name: 'ds-brand-selected-bg', light: 'select-tint', dark: 'select-tint', role: '고른 선택 칸의 옅은 면. 설명 글자(fg-tertiary)가 4.5:1 을 넘는 명도로 고정' },
    { name: 'ds-brand-graphic', light: 'graphic', dark: 'graphic', role: '그래프 · 점. 입력색 그대로(비텍스트 요소는 대비 보정을 하지 않는다)' },
    { name: 'ds-brand-dark', light: 'ink', dark: 'ink', role: '진한 강조 면(헤더 · 배너 · 다크 카드). brandDark, 없으면 neutral 950' },
    { name: 'ds-brand-on-dark', light: 'white', dark: 'white', role: '진한 강조 면 위 글자' },
  ];
}

/** 이름 목록 · 문서용. 값은 입력 위치에 따라 brandTokens 가 정한다 */
export const BRAND: Token[] = brandTokens(700);

/** shadcn/ui 최신 테마 변수 → ds Semantic. shadcn 컴포넌트를 그대로 붙여도 이 시스템의 색을 쓰게 한다. */
export const SHADCN_ALIAS: Record<string, string> = {
  background: 'ds-bg',
  foreground: 'ds-fg',
  card: 'ds-surface',
  'card-foreground': 'ds-fg',
  popover: 'ds-surface',
  'popover-foreground': 'ds-fg',
  primary: 'ds-brand-primary',
  'primary-foreground': 'ds-brand-on-primary',
  secondary: 'ds-surface-muted',
  'secondary-foreground': 'ds-fg',
  muted: 'ds-surface-muted',
  'muted-foreground': 'ds-fg-tertiary',
  accent: 'ds-surface-muted',
  'accent-foreground': 'ds-fg',
  destructive: 'ds-danger-solid',
  border: 'ds-border',
  input: 'ds-border-control',
  ring: 'ds-ring',
  'chart-1': 'ds-brand-graphic',
  'chart-2': 'ds-chart-2',
  'chart-3': 'ds-chart-3',
  'chart-4': 'ds-chart-4',
  'chart-5': 'ds-chart-5',
  sidebar: 'ds-surface-subtle',
  'sidebar-foreground': 'ds-fg',
  'sidebar-primary': 'ds-brand-primary',
  'sidebar-primary-foreground': 'ds-brand-on-primary',
  'sidebar-accent': 'ds-surface-muted',
  'sidebar-accent-foreground': 'ds-fg',
  'sidebar-border': 'ds-border',
  'sidebar-ring': 'ds-ring',
};

/** 차트 2~5. 차트 팔레트는 선택 사항이라 기본은 회색 단계로 둔다. */
export const CHART: Token[] = [
  { name: 'ds-chart-2', light: n(600), dark: n(300), role: '차트 2' },
  { name: 'ds-chart-3', light: n(500), dark: n(400), role: '차트 3' },
  { name: 'ds-chart-4', light: n(400), dark: n(500), role: '차트 4' },
  { name: 'ds-chart-5', light: n(300), dark: n(600), role: '차트 5' },
];

export const ALL_TOKENS: Token[] = [...COMMON, ...STATUS_TOKENS, ...BRAND, ...CHART];
export const tokensFor = (anchor: Step, dir: 1 | -1 = 1): Token[] => [...COMMON, ...STATUS_TOKENS, ...brandTokens(anchor, dir), ...CHART];
