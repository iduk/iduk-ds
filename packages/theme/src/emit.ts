import { clampToGamut, contrastRatio, formatOklch, hexToOklch, oklchToHex, type Oklch } from './color.js';
import type { DsConfig } from './config.js';
import { autoNeutral, chromaticScale, neutralScale, STEPS, type Scale, type Step } from './scale.js';
import { DARK_TONE, SHADCN_ALIAS, tokensFor, STATUS, STATUS_TONE, type Ref, type ScaleName, type Token } from './semantic.js';
import { paletteColor, paletteCss } from './palette.js';
import { DEFAULT_WEIGHT, firstFamily, leadingFor, iconStrokeFor, resolveFontProfile, trackingFor } from './fonts.js';

/** 상태색 기준 = Tailwind CSS 4.3.5 의 700 단계. 브랜드 입력과 무관하게 고정이다. */
const STATUS_BASE: Record<(typeof STATUS)[number], Oklch> = {
  success: { l: 0.527, c: 0.154, h: 150.069 },
  warning: { l: 0.555, c: 0.163, h: 48.998 },
  danger: { l: 0.505, c: 0.213, h: 27.518 },
  info: { l: 0.488, c: 0.243, h: 264.376 },
};

/**
 * radius 입력 → shadcn 기준 반경(--radius). 버튼 · 입력칸(rounded-control)은 기준값 그대로,
 * 카드 · 모달은 shadcn 최신 계산식(기준 × 1.4 등)을 따른다. 기본값 sm = 4px.
 */
const RADIUS: Record<DsConfig['radius'], { base: string; control: string }> = {
  none: { base: '0rem', control: '0rem' },
  sm: { base: '0.25rem', control: 'var(--radius)' },
  md: { base: '0.5rem', control: 'var(--radius)' },
  lg: { base: '0.75rem', control: 'var(--radius)' },
  full: { base: '0.75rem', control: '9999px' },
};

/**
 * radius 입력 → 아이콘 모서리 반경. 아이콘 안 좌표(24칸) 값이라 rem 이 아니라 px 로 쓴다(SVG 사용자 단위).
 *   frame  상태 아이콘의 틀(원 모양이던 것). full 은 반지름 10 = 원. 틀은 20칸 사각이라 sm 은 3칸(약 1/7)이다.
 *   corner 달력 · 복사 같은 아이콘의 사각 모서리(lucide 기본 2칸)
 * 값을 바꾸면 registry/lib/ds-icons.tsx 의 rx 속성값(theme.css 가 없을 때 쓰는 값)도 sm 과 같게 둔다.
 */
const ICON_CORNER: Record<DsConfig['radius'], { frame: string; corner: string }> = {
  none: { frame: '0px', corner: '0px' },
  sm: { frame: '3px', corner: '2px' },
  md: { frame: '5px', corner: '3px' },
  lg: { frame: '7px', corner: '4px' },
  full: { frame: '10px', corner: '4px' },
};

/**
 * 타입 스케일. 입력과 무관한 크기 단계다. 크기 rem, 행간 단위 없음, 자간 em.
 * 자간 · 행간은 손으로 정하지 않고 국내 기준 곡선으로 계산한다(fonts.ts KR_TRACKING · KR_LEADING).
 * 밀도를 위해 body-sm · caption 행간만 직접 정한다(컴팩트 기본).
 * 굵기는 역할(제목 · 본문)로 두고, 숫자는 글꼴 프로필이 정한다(fonts.ts).
 */
const TYPE: { name: string; px: number; role: 'title' | 'body'; leading?: number }[] = [
  { name: 'display', px: 40, role: 'title' },
  { name: 'title-1', px: 32, role: 'title' },
  { name: 'title-2', px: 24, role: 'title' },
  { name: 'title-3', px: 20, role: 'title' },
  { name: 'body-lg', px: 18, role: 'body' },
  { name: 'body', px: 16, role: 'body' },
  { name: 'body-sm', px: 14, role: 'body', leading: 20 / 14 },
  { name: 'caption', px: 12, role: 'body', leading: 16 / 12 },
];

/** 소수 셋째 자리까지, 끝 0 을 지운 숫자 글자 */
/**
 * 행간 비율. 행 높이가 정수 px 에 아주 조금 못 미치면(12px × 1.333 = 15.996) 브라우저가 위 여백을 1px 내림해
 * 글자가 위로 1px 치우친다. 정수 px 가 되는 비율은 소수 다섯 자리에서 올림해 행 높이가 모자라지 않게 한다.
 */
const leading = (ratio: number, px: number): string => {
  const line = Math.round(ratio * px);
  return Math.abs(ratio * px - line) < 0.05 ? (Math.ceil((line / px) * 1e5 - 1e-6) / 1e5).toString() : num(ratio);
};

const num = (v: number) => {
  const r = Math.round(v * 1000) / 1000;
  return (Object.is(r, -0) ? 0 : r).toString();
};

/**
 * 밀도: 기본은 컴팩트다. 입력과 무관한 고정값이고, 모두 rem 이다(16px 기준).
 * Tailwind 간격 이름으로 열어 h-control-md · px-control-md · p-card 처럼 쓴다.
 * 컨트롤 md 36px 는 shadcn 최신 기본 크기와 같아 원본을 거의 고치지 않고 쓸 수 있다.
 */
const SPACING: [string, string, string][] = [
  ['control-xs', '1.75rem', '컨트롤 높이 28px'],
  ['control-sm', '2rem', '컨트롤 높이 32px'],
  ['control-md', '2.25rem', '컨트롤 높이 36px (기본)'],
  ['control-lg', '2.5rem', '컨트롤 높이 40px'],
  ['control-xl', '3.25rem', '컨트롤 높이 52px (모바일 하단 CTA)'],
  ['control-pad-sm', '0.625rem', '컨트롤 좌우 여백 10px (xs · sm)'],
  ['control-pad-md', '0.75rem', '컨트롤 좌우 여백 12px (md)'],
  ['control-pad-lg', '1rem', '컨트롤 좌우 여백 16px (lg · xl)'],
  ['row', '2.5rem', '표 행 40px'],
  ['row-head', '2.25rem', '표 머리 36px'],
  ['cell', '0.75rem', '표 셀 좌우 12px'],
  ['card', '1rem', '카드 안쪽 16px'],
  ['stack', '0.75rem', '카드 안 요소 간격 12px'],
  ['section', '1.5rem', '섹션 간격 24px'],
  ['page', '1rem', '페이지 여백 16px (모바일)'],
  ['page-lg', '1.5rem', '페이지 여백 24px (데스크톱)'],
];

/**
 * 흰 글자가 4.5:1 이 안 되는 입력색은, 명도를 이 값 안에서 낮춰 흰 글자를 올릴 수 있으면 그렇게 한다(초록 · 파랑 · 빨강 · 보라).
 * 더 많이 낮춰야 하는 밝은 색(라임 · 노랑 · 주황)은 입력색 그대로 두고 진한 글자를 올린다. 2026-12-27.
 */
const MAX_FACE_DEEPEN = 0.1;
/** 고른 선택 칸 옅은 면의 명도와 채도 상한 */
const SELECT_TINT = { light: { l: 0.985, c: 0.017 }, dark: { l: 0.315, c: 0.04 } } as const;
/** 낮춘 면의 hover · 눌림 명도 차 */
const DEEPENED_STATE_L = 0.06;

/** 흰 글자 4.5:1 이 되도록 명도만 낮춘 색. 이미 되거나, MAX_FACE_DEEPEN 보다 더 낮춰야 하면 없다 */
function deepenForWhite(color: Oklch): Oklch | undefined {
  if (contrastRatio(oklchToHex(color), '#ffffff') >= 4.5) return undefined;
  for (let d = 0.002; d <= MAX_FACE_DEEPEN; d += 0.002) {
    const next = clampToGamut({ ...color, l: color.l - d });
    // CSS 에는 반올림한 값이 나가므로, 여유를 두고 고른다
    if (contrastRatio(oklchToHex(next), '#ffffff') >= 4.55) return next;
  }
  return undefined;
}

export interface GenerateResult {
  css: string;
  /** 굵기를 정한 글꼴 프로필 이름. 없으면 기본 굵기를 썼다 */
  fontProfile?: string;
  /** 입력 primary 를 그대로 놓은 단계. Primary 버튼 면이 이 단계다 */
  anchor: Step;
}

export function generate(config: DsConfig): GenerateResult {
  const profile = resolveFontProfile(config.font);
  const weight = profile?.weight ?? DEFAULT_WEIGHT;
  const primaryBase = hexToOklch(config.primary);
  const { scale: primary, anchor } = chromaticScale(primaryBase);
  const nc = config.neutral === 'auto' ? autoNeutral(primaryBase) : config.neutral;
  const scales: Record<ScaleName, Scale> = {
    primary,
    neutral: neutralScale(nc.hue, nc.chroma),
    success: chromaticScale(STATUS_BASE.success).scale,
    warning: chromaticScale(STATUS_BASE.warning).scale,
    danger: chromaticScale(STATUS_BASE.danger).scale,
    info: chromaticScale(STATUS_BASE.info).scale,
  };

  /** 흰 글자가 안 되는 면에는 진한 글자를 올린다 */
  const darkText = (step: Step) => contrastRatio(oklchToHex(primary[step]), '#ffffff') < 4.5;
  const stepOf = (list: Token[], name: string, mode: 'light' | 'dark') => (list.find((t) => t.name === name)![mode] as { step: Step }).step;
  // 진한 글자를 올린 면은 hover · 눌림도 대비 4.5:1 을 지켜야 한다. 진해지며 떨어지면 옅어지는 쪽으로 옮긴다.
  const n950 = oklchToHex(scales.neutral[950]);
  /** ink: 진한 글자 · 진한 강조 면. brandDark 입력, 없으면 neutral 950 */
  const inkOklch = config.brandDark ? hexToOklch(config.brandDark) : undefined;
  const inkHex = config.brandDark ?? n950;
  const inkCss = inkOklch ? formatOklch(inkOklch) : 'var(--ds-neutral-950)';
  const toneOf = (l: number) => clampToGamut({ l, c: nc.chroma, h: nc.hue });
  const darkBgHex = oklchToHex(toneOf(DARK_TONE.bg));
  // 면이 입력색 단계인 화면에서만 낮춘다. 어두운 화면이 다른 단계를 쓰면 그 단계 그대로다
  const deepened = (list: Token[], mode: 'light' | 'dark'): Oklch | undefined =>
    stepOf(list, 'ds-brand-primary', mode) === anchor ? deepenForWhite(primary[anchor]) : undefined;
  const keeps = (list: Token[]) =>
    (['light', 'dark'] as const).every((mode) => {
      const face = stepOf(list, 'ds-brand-primary', mode);
      if (deepened(list, mode) || !darkText(face)) return true;
      return ['ds-brand-primary-hover', 'ds-brand-primary-pressed'].every(
        (name) => contrastRatio(oklchToHex(primary[stepOf(list, name, mode)]), inkHex) >= 4.5,
      );
    });
  const tokens = keeps(tokensFor(anchor, 1)) ? tokensFor(anchor, 1) : tokensFor(anchor, -1);
  const onPrimary = (mode: 'light' | 'dark') =>
    !deepened(tokens, mode) && darkText(stepOf(tokens, 'ds-brand-primary', mode))
      ? contrastRatio(oklchToHex(primary[stepOf(tokens, 'ds-brand-primary', mode)]), inkHex) >= 4.5 ? inkCss : 'var(--ds-neutral-950)'
      : 'oklch(100% 0 0)';
  /**
   * 그래프 · 점 색 = 입력색 그대로. 비텍스트 요소는 대비 때문에 입력색의 명도 · 채도를 보정하지 않는다.
   * 색만으로 정보를 전하지 않도록 수치 · 라벨 · 모양을 함께 준다(guide/brand.md 4절).
   */
  const graphic = (_mode: 'light' | 'dark'): string => `var(--ds-primary-${anchor})`;
  /**
   * 고른 면(selected) 위의 체크 · 점 · 손잡이. 입력색 그대로 쓰고, 면과 4.5:1 이 안 되면 보정하지 않고 on-selected 로 돌아간다.
   * 예: 라임은 밝은 화면(진한 면)에서 라임, 어두운 화면(밝은 면)에서 진한색. 진한 파랑은 그 반대다.
   */
  const mark = (mode: 'light' | 'dark'): string => {
    const face = mode === 'light' ? inkHex : oklchToHex(scales.neutral[50]);
    if (contrastRatio(oklchToHex(primary[anchor]), face) >= 4.5) return graphic(mode);
    return mode === 'light' ? 'oklch(100% 0 0)' : inkCss;
  };
  /**
   * 선택 컨트롤 테두리. Checkbox · Radio · 입력칸은 테두리가 유일한 경계이고 꺼진 Switch 는 트랙과 손잡이 차이가 유일한 단서라
   * 바탕과 면 모두에 3:1 을 넘는 가장 옅은(어두운 화면은 가장 어두운) 회색 단계를 고른다. 입력색이 아니라 회색 단계를 고르는 것이다.
   */
  const control = (mode: 'light' | 'dark'): string => {
    const grounds = mode === 'light' ? ['#ffffff'] : [darkBgHex, oklchToHex(toneOf(DARK_TONE.surface))];
    const order = mode === 'light' ? STEPS : [...STEPS].reverse();
    const step = order.find((st) => grounds.every((g) => contrastRatio(oklchToHex(scales.neutral[st]), g) >= 3)) ?? (mode === 'light' ? 600 : 400);
    return `var(--ds-neutral-${step})`;
  };
  /**
   * 고른 선택 칸의 테두리. 주요 버튼 면이 바탕과 3:1 을 넘으면 그 색 그대로다.
   * 안 넘는 밝은 색은 밝은 화면에서 brandDark, brandDark 가 없으면 3:1 을 넘는 첫 진한 단계를 쓴다(어두운 화면은 첫 밝은 단계).
   */
  const selectLine = (mode: 'light' | 'dark'): string => {
    const ground = mode === 'light' ? '#ffffff' : oklchToHex(toneOf(DARK_TONE.surface));
    const passes = (color: Oklch) => contrastRatio(oklchToHex(color), ground) >= 3;
    const face = tokens.find((t) => t.name === 'ds-brand-primary')!;
    const lowered = deepened(tokens, mode);
    if (lowered && passes(lowered)) return formatOklch(clampToGamut(lowered));
    const step = stepOf(tokens, face.name, mode);
    if (!lowered && passes(primary[step])) return `var(--ds-primary-${step})`;
    if (mode === 'light' && config.brandDark) return inkCss;
    const rest = mode === 'light' ? STEPS.slice(STEPS.indexOf(step)) : STEPS.slice(0, STEPS.indexOf(step) + 1).reverse();
    const next = rest.find((st) => passes(primary[st]));
    return next ? `var(--ds-primary-${next})` : mode === 'light' ? inkCss : 'var(--ds-neutral-50)';
  };
  /** 고른 선택 칸의 옅은 면. 색조는 입력색, 명도는 설명 글자가 읽히는 값으로 고정한다 */
  const selectTint = (mode: 'light' | 'dark'): string => {
    const { l, c } = SELECT_TINT[mode];
    return formatOklch(clampToGamut({ l, c: Math.min(primaryBase.c, c), h: primaryBase.h }));
  };
  const resolve = (ref: Ref, mode: 'light' | 'dark'): string => {
    if (ref === 'select-line') return selectLine(mode);
    if (ref === 'select-tint') return selectTint(mode);
    if (ref === 'graphic') return graphic(mode);
    if (ref === 'control') return control(mode);
    if (ref === 'mark') return mark(mode);
    if (ref === 'ink') return inkCss;
    if (typeof ref === 'object' && 'brandText' in ref) {
      if (!config.brandDark) return `var(--ds-primary-${ref.brandText})`;
      return mode === 'light' ? inkCss : 'var(--ds-neutral-50)';
    }
    if (typeof ref === 'object' && 'tone' in ref) return formatOklch(toneOf(ref.tone));
    if (typeof ref === 'object' && 'status' in ref) return formatOklch(clampToGamut(STATUS_TONE[ref.status][ref.part][mode]));
    if (typeof ref === 'object' && 'solid' in ref) {
      const sc = scales[ref.solid];
      const base: Step = ([600, 700, 800] as Step[]).find((st) => contrastRatio(oklchToHex(sc[st]), '#ffffff') >= 4.5) ?? 800;
      return `var(--ds-${ref.solid}-${STEPS[Math.min(STEPS.length - 1, STEPS.indexOf(base) + ref.by)]})`;
    }
    if (ref === 'white') return 'oklch(100% 0 0)';
    if (ref === 'black') return 'oklch(0% 0 0)';
    if (ref === 'on-primary') return onPrimary(mode);
    if (ref.alpha !== undefined) return formatOklch(scales[ref.scale][ref.step], ref.alpha);
    return `var(--ds-${ref.scale}-${ref.step})`;
  };

  /** Semantic 값 한 줄. 낮춘 면은 단계가 아니라 계산한 값을 쓴다 */
  const FACE_STATE: Record<string, number> = { 'ds-brand-primary': 0, 'ds-brand-primary-hover': 1, 'ds-brand-primary-pressed': 2 };
  const value = (t: Token, mode: 'light' | 'dark') => {
    const face = t.name in FACE_STATE ? deepened(tokens, mode) : undefined;
    return face ? formatOklch(clampToGamut({ ...face, l: face.l - DEEPENED_STATE_L * FACE_STATE[t.name] })) : resolve(t[mode], mode);
  };

  // shadcn 이름은 :root 에서 한 번 계산되어 내려가므로, 화면마다 값이 다른 대체 블록 안에서 다시 이어 준다
  const aliasLines = Object.entries(SHADCN_ALIAS).map(([alias, target]) => `    --${alias}: var(--${target});`);
  const palette = paletteCss(Object.entries(config.palette ?? {}).map(([name, hex]) => paletteColor(name, hex, inkOklch)));
  const out: string[] = [];
  const neutralDesc = config.neutral === 'auto' ? 'auto' : `hue ${nc.hue}, chroma ${nc.chroma}`;
  out.push(
    '/*',
    ' * 생성 파일이다. 직접 고치지 않는다. @iduk-ds/theme 으로 다시 만든다.',
    ` * 입력: primary ${config.primary.toUpperCase()} · neutral ${neutralDesc} · radius ${config.radius} · font ${config.font}`,
    ...(config.brandDark ? [` * brandDark: ${config.brandDark.toUpperCase()} (본문 글자 · 밝은 면 위 글자 · 진한 강조 면)`] : []),
    ...(config.palette ? [` * palette: ${Object.entries(config.palette).map(([n, h]) => `${n} ${h.toUpperCase()}`).join(' · ')}`] : []),
    ` * primary 입력색 위치: ${anchor} 단계 (주요 버튼 면${anchor <= 200 ? ' · 밝은 브랜드색: 브랜드 테두리 버튼을 쓰지 않는다' : ''})`,
    ...(deepened(tokens, 'light') ? [' * 주요 버튼 면: 흰 글자를 올리려고 입력색보다 명도를 조금 낮췄다(진행 막대 · 선택 표시도 같은 면, 그래프 · 점은 입력색)'] : []),
    ` * 굵기: ${profile ? `${profile.name} 프로필` : `프로필 없음(${firstFamily(config.font)}), 기본값`} · 제목 ${weight.title} · 라벨 ${weight.label} · 본문 ${weight.body}`,
    ' */',
    '',
    '@custom-variant dark (&:where(.dark, .dark *));',
    '',
    ':root {',
    '  color-scheme: light;',
    '',
    '  /* 단계 (Primitive). 컴포넌트에서 직접 쓰지 않는다 */',
  );
  for (const name of Object.keys(scales) as ScaleName[]) {
    for (const step of STEPS) out.push(`  --ds-${name}-${step}: ${formatOklch(scales[name][step])};`);
  }
  out.push('', '  /* Semantic */');
  for (const t of tokens) {
    out.push(`  --${t.name}: light-dark(${value(t, 'light')}, ${value(t, 'dark')});`);
  }
  if (palette.root.length) out.push('', '  /* 팔레트: 칩 · 태그 · 타일 면과 그 위 글자. 버튼에 쓰지 않는다. 두 화면 같은 값 */', ...palette.root);
  out.push('', '  /* shadcn/ui 이름 */');
  for (const [alias, target] of Object.entries(SHADCN_ALIAS)) out.push(`  --${alias}: var(--${target});`);
  out.push(
    '',
    '  /* 반경 · 서체 */',
    `  --radius: ${RADIUS[config.radius].base};`,
    `  --ds-radius-control: ${RADIUS[config.radius].control};`,
    `  --ds-font-sans: ${config.font};`,
    `  --ds-weight-title: ${weight.title};`,
    `  --ds-weight-label: ${weight.label};`,
    `  --ds-weight-body: ${weight.body};`,
    '',
    '  /* 아이콘: 선 굵기는 라벨 글자 굵기와 같고(em), 끝 모양과 모서리는 반경을 따른다 */',
    `  --ds-icon-stroke: ${iconStrokeFor(weight.label)};`,
    `  --ds-icon-cap: ${config.radius === 'none' ? 'square' : 'round'};`,
    `  --ds-icon-join: ${config.radius === 'none' ? 'miter' : 'round'};`,
    `  --ds-icon-frame: ${ICON_CORNER[config.radius].frame};`,
    `  --ds-icon-corner: ${ICON_CORNER[config.radius].corner};`,
    '}',
    '',
    '.light {',
    '  color-scheme: light;',
    '}',
    '',
    '.dark {',
    '  color-scheme: dark;',
    '}',
    '',
    '/* light-dark() 를 모르는 브라우저(Chrome 122 이하 · Safari 17.4 이하 · 삼성 인터넷 26 이하)에서는 위 Semantic 값이 통째로 무효가 된다.',
    ' * 같은 값을 .light · .dark 로 나눠 주고 shadcn 이름도 다시 잇는다. 이런 브라우저에서는 `[color-scheme:dark]` 로 면마다 화면을 바꾸는 방식은 듣지 않고, .dark 클래스만 듣는다. */',
    '@supports not (color: light-dark(white, black)) {',
    '  :root,',
    '  .light {',
    ...tokens.map((t) => `    --${t.name}: ${value(t, 'light')};`),
    ...aliasLines,
    '  }',
    '',
    '  .dark {',
    ...tokens.map((t) => `    --${t.name}: ${value(t, 'dark')};`),
    ...aliasLines,
    '  }',
    '}',
    '',
    '@theme inline {',
  );
  for (const alias of Object.keys(SHADCN_ALIAS)) out.push(`  --color-${alias}: var(--${alias});`);
  for (const t of tokens) {
    const short = t.name.replace(/^ds-/, '');
    if (short in SHADCN_ALIAS) continue; // border · ring 은 shadcn 이름과 같은 값
    out.push(`  --color-${short}: var(--${t.name});`);
  }
  out.push(...palette.theme);
  out.push(
    '  --radius-sm: calc(var(--radius) * 0.6);',
    '  --radius-md: calc(var(--radius) * 0.8);',
    '  --radius-lg: var(--radius);',
    '  --radius-xl: calc(var(--radius) * 1.4);',
    '  --radius-2xl: calc(var(--radius) * 1.8);',
    '  --radius-3xl: calc(var(--radius) * 2.2);',
    '  --radius-4xl: calc(var(--radius) * 2.6);',
    '  --radius-control: var(--ds-radius-control);',
    '  --font-sans: var(--ds-font-sans);',
    '  /* 굵기 역할: font-title · font-label · font-body */',
    '  --font-weight-title: var(--ds-weight-title);',
    '  --font-weight-label: var(--ds-weight-label);',
    '  --font-weight-body: var(--ds-weight-body);',
    '}',
    '',
    '/* 타입 스케일: text-body, text-title-1 … 크기 · 행간 · 자간 · 굵기가 함께 걸린다 */',
    '@theme {',
  );
  for (const t of TYPE) {
    out.push(
      `  --text-${t.name}: ${num(t.px / 16)}rem; /* ${t.px}px */`,
      `  --text-${t.name}--line-height: ${leading(t.leading ?? leadingFor(t.px), t.px)};`,
      `  --text-${t.name}--letter-spacing: ${num(trackingFor(t.px, profile?.tracking))}em;`,
      `  --text-${t.name}--font-weight: var(--ds-weight-${t.role});`,
    );
  }
  out.push('', '  /* 밀도 (컴팩트 기본): h-control-md · px-control-pad-md · p-card · gap-stack … */');
  for (const [name, value, role] of SPACING) out.push(`  --spacing-${name}: ${value}; /* ${role} */`);
  out.push(
    '}',
    '',
    '@layer base {',
    '  /* rem 기준은 브라우저 기본값을 그대로 둔다. html 에 font-size 를 지정하지 않는다 */',
    '  body {',
    '    background-color: var(--ds-bg);',
    '    color: var(--ds-fg);',
    '    font-family: var(--ds-font-sans);',
    '    font-size: var(--text-body);',
    '    line-height: var(--text-body--line-height);',
    '    letter-spacing: var(--text-body--letter-spacing);',
    '    font-weight: var(--ds-weight-body);',
    '    /* 한글은 어절 단위로 줄을 바꾸고, 끊을 곳이 없는 긴 문자열만 글자 단위로 끊는다 */',
    '    word-break: keep-all;',
    '    overflow-wrap: anywhere;',
    '  }',
    '',
    '  /* 아이콘(lucide). 선 굵기 · 끝 모양을 한 곳에서 정한다. 컴포넌트 안 아이콘과 프로젝트가 직접 넣은 아이콘이 같다.',
    '     strokeWidth 를 따로 준 아이콘(기본값 2 가 아닌 것)은 건드리지 않는다. 굵은 표시는 data-icon-weight="bold". */',
    '  svg.lucide[stroke-width="2"] {',
    '    stroke-width: calc(var(--ds-icon-stroke) * 1em);',
    '    stroke-linecap: var(--ds-icon-cap);',
    '    stroke-linejoin: var(--ds-icon-join);',
    '  }',
    '  svg.lucide[data-icon-weight="bold"] {',
    '    stroke-width: calc(var(--ds-icon-stroke) * 1.25em);',
    '    stroke-linecap: var(--ds-icon-cap);',
    '    stroke-linejoin: var(--ds-icon-join);',
    '  }',
    '  /* 모서리 반경도 같은 방식으로 한 곳에서 정한다. 틀([data-ds-frame])은 icons 항목(lib/ds-icons.tsx)의 상태 아이콘이 갖고,',
    '     사각 모서리는 lucide 기본값 rx="2" 인 아이콘 전부(달력 · 복사 · 이미지 등)에 걸린다. rx 속성은 theme.css 가 없을 때의 값이다 */',
    '  svg.lucide [data-ds-frame] {',
    '    rx: var(--ds-icon-frame);',
    '  }',
    '  svg.lucide rect[rx="2"] {',
    '    rx: var(--ds-icon-corner);',
    '  }',
    '  /* 선 굵기를 글자 크기(em)로 잡으므로 아이콘 상자 크기가 달라도 굵기가 같다 */',
    '  svg.lucide:is([stroke-width="2"], [data-icon-weight="bold"]) :is(path, circle, rect, line, polyline, polygon, ellipse) {',
    '    vector-effect: non-scaling-stroke;',
    '  }',
    '}',
    '',
  );
  return { css: out.join('\n'), anchor, fontProfile: profile?.name };
}
