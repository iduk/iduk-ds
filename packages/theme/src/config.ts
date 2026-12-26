/**
 * 프로젝트마다 바꾸는 값은 네 개(primary · neutral · radius · font)와 선택 입력 둘(palette · brandDark)이다.
 * 나머지(Semantic, Component, shadcn 이름 매핑)는 생성기가 고정 규칙으로 만든다.
 */
export interface DsConfig {
  /** 브랜드 주요색. HEX 하나를 받아 50~950 단계를 만든다. */
  primary: string;
  /**
   * 회색. 'auto' 면 primary 의 색조를 따르고 채도는 낮게 둔다.
   * 직접 지정하면 OKLCH 색조(0~360)와 채도를 받는다.
   */
  neutral: 'auto' | { hue: number; chroma: number };
  /** 모서리 단계. sm 4px(기본) · md 8px · lg 12px. full 은 버튼 · 입력칸만 알약 모양 */
  radius: 'none' | 'sm' | 'md' | 'lg' | 'full';
  /** 서체 한 벌. CSS font-family 값 그대로 */
  font: string;
  /** 선택. 칩 · 태그 · 타일용 여러 색. 이름 → HEX. 버튼에는 쓰지 않는다 */
  palette?: Record<string, string>;
  /**
   * 선택. 진한 브랜드 색(예: 녹회색 #243837). 있으면 밝은 화면 본문 글자, 밝은 Primary · 팔레트 면 위 글자,
   * 진한 강조 면(brand-dark)에 쓴다. 없으면 neutral 950. 입력색은 보정하지 않는다.
   */
  brandDark?: string;
}

/** 기본 테마 = Gray. primary 는 Tailwind gray-700 과 같은 값이다. */
export const DEFAULT_CONFIG: DsConfig = {
  primary: '#364153',
  neutral: 'auto',
  radius: 'sm',
  // 기본 글꼴 = Pretendard. 웹폰트 연결이 빠지면 OS 한글 글꼴로, 이모지는 OS 글꼴로 넘긴다
  font:
    "'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, system-ui, 'Apple SD Gothic Neo', 'Malgun Gothic', 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif",
};

const RADII = ['none', 'sm', 'md', 'lg', 'full'] as const;

/** 설정 파일 · CLI 값 검사. 틀린 값은 사용자 말로 알려 준다. */
const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;
const PALETTE_MAX = 12;

export function parseConfig(raw: Partial<Record<keyof DsConfig, unknown>>): DsConfig {
  const c = { ...DEFAULT_CONFIG, ...raw } as Record<keyof DsConfig, unknown>;
  if (typeof c.primary !== 'string' || !/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c.primary)) {
    throw new Error(`primary 는 HEX 색이어야 합니다 (예: #0068B7). 받은 값: ${String(c.primary)}`);
  }
  let neutral: DsConfig['neutral'];
  if (c.neutral === 'auto') neutral = 'auto';
  else if (
    typeof c.neutral === 'object' && c.neutral !== null &&
    typeof (c.neutral as { hue?: unknown }).hue === 'number' &&
    typeof (c.neutral as { chroma?: unknown }).chroma === 'number'
  ) {
    const { hue, chroma } = c.neutral as { hue: number; chroma: number };
    if (hue < 0 || hue > 360 || chroma < 0 || chroma > 0.1) {
      throw new Error('neutral 은 hue 0~360, chroma 0~0.1 범위여야 합니다.');
    }
    neutral = { hue, chroma };
  } else {
    throw new Error("neutral 은 'auto' 또는 { hue, chroma } 여야 합니다.");
  }
  if (!RADII.includes(c.radius as (typeof RADII)[number])) {
    throw new Error(`radius 는 ${RADII.join(', ')} 중 하나여야 합니다. 받은 값: ${String(c.radius)}`);
  }
  if (typeof c.font !== 'string' || c.font.trim() === '') throw new Error('font 는 비어 있지 않은 글자여야 합니다.');
  const primary = c.primary.startsWith('#') ? c.primary : `#${c.primary}`;
  const result: DsConfig = { primary, neutral, radius: c.radius as DsConfig['radius'], font: c.font };
  if (c.brandDark !== undefined) {
    if (typeof c.brandDark !== 'string' || !HEX.test(c.brandDark)) {
      throw new Error(`brandDark 는 HEX 색이어야 합니다 (예: #243837). 받은 값: ${String(c.brandDark)}`);
    }
    result.brandDark = c.brandDark.startsWith('#') ? c.brandDark : `#${c.brandDark}`;
  }
  if (c.palette !== undefined) {
    if (typeof c.palette !== 'object' || c.palette === null || Array.isArray(c.palette)) {
      throw new Error('palette 는 { 이름: HEX } 모양이어야 합니다 (예: { "lime": "#D7FF3A" }).');
    }
    const entries = Object.entries(c.palette as Record<string, unknown>);
    if (entries.length > PALETTE_MAX) throw new Error(`palette 는 ${PALETTE_MAX}색까지 넣을 수 있습니다. 받은 수: ${entries.length}`);
    const palette: Record<string, string> = {};
    for (const [name, hex] of entries) {
      if (!/^[a-z][a-z0-9-]*$/.test(name)) {
        throw new Error(`palette 이름은 영문 소문자로 시작하고 소문자 · 숫자 · 하이픈만 씁니다 (예: lime, sky-2). 받은 이름: ${name}`);
      }
      if (typeof hex !== 'string' || !HEX.test(hex)) throw new Error(`palette ${name} 은 HEX 색이어야 합니다. 받은 값: ${String(hex)}`);
      palette[name] = hex.startsWith('#') ? hex : `#${hex}`;
    }
    if (entries.length > 0) result.palette = palette;
  }
  return result;
}
