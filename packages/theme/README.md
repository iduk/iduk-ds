# @iduk-ds/theme

입력 4개와 선택 입력 2개로 `theme.css` 를 만드는 생성기와 기본 테마. Tailwind CSS v4 와 shadcn/ui 최신 버전 기준이다.

## 설치

```bash
pnpm add @iduk-ds/theme
```

## 기본 테마 쓰기

```css
@import "tailwindcss";
@import "@iduk-ds/theme/theme.css";
```

## 내 브랜드로 만들기

```bash
npx ds-theme --primary '#B1FA63' --brand-dark '#243837' \
  --neutral 0,0 --palette 'orange=#FE7733,violet=#B2A1FF' --out theme.css
```

| 입력 | 뜻 |
|---|---|
| `primary` | 주요 버튼 · 켜진 스위치 · 진행 막대에 쓰는 브랜드 색. 입력값 그대로 쓴다 |
| `neutral` | 무채색 바탕의 색조 |
| `radius` | 모서리 기준값 (기본 4px) |
| `font` | 글꼴. 굵기 숫자는 글꼴 프로필이 정한다 |
| `palette` (선택) | 칩 · 태그 · 타일용 보조색. 버튼에 쓰지 않는다 |
| `brandDark` (선택) | 본문 글자와 밝은 면 위 글자, 진한 강조 면 |

입력색의 명도 · 채도는 보정하지 않는다. 대비는 그 위의 글자색을 골라 맞춘다(바탕과 글자 4.5:1).

## 컴포넌트

컴포넌트는 shadcn CLI 레지스트리로 받는다.

```json
{ "registries": { "@iduk-ds": "https://iduk-ds.vercel.app/r/{name}.json" } }
```

```bash
npx shadcn@latest add @iduk-ds/button
```

## 라이선스

[MIT](LICENSE) © 2026 iduk. 기본 글꼴 Pretendard(SIL Open Font License 1.1)는 이름만 지정한다. 글꼴은 프로젝트에서 불러온다.
