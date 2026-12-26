/**
 * 글꼴 프로필: 글꼴마다 같은 숫자의 굵기 인상이 달라, 제목 · 라벨 · 본문 세 역할의 숫자를 글꼴별로 둔다.
 * 프로필은 글꼴 파일을 실제로 보고 하나씩 더한다.
 */

export interface FontProfile {
  name: string;
  /** font 입력의 글꼴 이름들과 맞춰 본다 */
  match: RegExp;
  weight: { title: number; label: number; body: number };
  /** 이 글꼴이 실제로 가진 굵기. 가변 글꼴이면 범위 */
  available: number[] | { min: number; max: number };
  /** 크기별 자간 곡선. 없으면 국내 기준 곡선을 쓴다 */
  tracking?: TrackingCurve;
}

/** 자간(em) = a + b × e^(c × 크기px) */
export interface TrackingCurve {
  a: number;
  b: number;
  c: number;
}

/**
 * 국내 기준 자간 곡선. 큰 글자일수록 좁히고, 12px 근처에서 0 이 된다.
 */
export const KR_TRACKING: TrackingCurve = { a: -0.0373, b: 0.1129, c: -0.088 };

/**
 * 국내 기준 제목 행간(px) = 1.084 × 크기 + 5.66. 20px 이상에 적용하는 직선이다.
 * 20px 미만 본문은 1.5 배.
 */
export const KR_LEADING = { slope: 1.084, intercept: 5.66, from: 20, body: 1.5 };

export function trackingFor(px: number, curve: TrackingCurve = KR_TRACKING): number {
  return curve.a + curve.b * Math.exp(curve.c * px);
}

/** 행간 비율. 제목은 직선으로 구한 px 를 2px 단위로 맞춘 뒤 비율로 바꾼다 */
export function leadingFor(px: number): number {
  if (px < KR_LEADING.from) return KR_LEADING.body;
  const lh = Math.round((KR_LEADING.slope * px + KR_LEADING.intercept) / 2) * 2;
  return lh / px;
}

export const FONT_PROFILES: FontProfile[] = [
  {
    name: 'Pretendard',
    match: /pretendard/i,
    tracking: KR_TRACKING,
    // 기본 글꼴. 700 이상은 지나치게 무거워 볼드는 600 까지만 쓴다
    weight: { title: 600, label: 500, body: 400 },
    available: { min: 45, max: 920 },
  },
  {
    name: 'NanumSquareRound',
    match: /nanumsquareround|나눔스퀘어라운드/i,
    // 500 · 600 이 없다. 라벨을 700 으로 올리면 제목과 구분이 사라져 400 에 둔다
    weight: { title: 700, label: 400, body: 400 },
    available: [300, 400, 700, 800],
  },
  {
    name: 'IBM Plex Sans KR',
    match: /ibm plex sans kr/i,
    // 볼드는 600 까지만 쓴다(700 은 쓰지 않는다)
    weight: { title: 600, label: 500, body: 400 },
    available: [100, 200, 300, 400, 500, 600, 700],
  },
];

/**
 * 아이콘 선 굵기(em). 라벨 글자의 세로획 굵기와 같게 둔다.
 * Pretendard 의 세로획(「l」 · 「I」)을 굵기별로 재면 400 은 0.084em, 500 은 0.104em, 600 은 0.124em 이라
 * 굵기 1 마다 0.0002em 씩 늘어난다. 기준은 라벨 굵기다(버튼 · 칩 · 메뉴 글자 옆에 놓이는 아이콘이 대부분이다).
 * 다른 글꼴도 같은 기울기로 둔다. 글꼴 파일을 재서 틀리면 프로필마다 값을 따로 둔다.
 */
export function iconStrokeFor(labelWeight: number): number {
  return Math.round((0.084 + 0.0002 * (labelWeight - 400)) * 1000) / 1000;
}

/** 프로필이 없는 글꼴 */
export const DEFAULT_WEIGHT = { title: 600, label: 500, body: 400 };

/** "'Pretendard Variable', Pretendard, sans-serif" → "Pretendard Variable" */
export function firstFamily(font: string): string {
  return font.split(',')[0].trim().replace(/^['"]|['"]$/g, '');
}

export function families(font: string): string[] {
  return font.split(',').map((f) => f.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
}

/**
 * 글꼴 목록에서 앞에서부터 프로필이 있는 첫 글꼴을 찾는다.
 * 한영 혼용(영문 글꼴을 앞에, 한글 글꼴을 뒤에)일 때 한글 글꼴의 프로필을 잡기 위해서다.
 */
export function resolveFontProfile(font: string): FontProfile | undefined {
  for (const family of families(font)) {
    const hit = FONT_PROFILES.find((p) => p.match.test(family));
    if (hit) return hit;
  }
  return undefined;
}
