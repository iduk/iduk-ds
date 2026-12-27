# @iduk-ds/theme

브랜드 컬러 하나로 완성하는 Tailwind CSS v4, shadcn/ui 테마. 국내 서비스 화면을 AI와 함께 만드세요.

설정값 4개와 선택값 2개로 `theme.css`를 만드는 생성기와 기본 테마를 제공합니다. 브랜드 컬러만 지정해도 되고, 나머지는 기본값을 사용합니다. Tailwind CSS v4와 shadcn/ui 최신 버전을 기준으로 합니다.

## 설치

```bash
pnpm add @iduk-ds/theme
```

## 기본 테마 사용

```css
@import "tailwindcss";
@import "@iduk-ds/theme/theme.css";
```

## 브랜드 테마 만들기

```bash
npx ds-theme --primary '#B1FA63' --brand-dark '#243837' \
  --neutral 0,0 --palette 'orange=#FE7733,violet=#B2A1FF' --out theme.css
```

| 설정값 | 설명 |
|---|---|
| `primary` | 주요 버튼, 켜진 스위치, 진행 막대에 사용하는 브랜드 컬러. 흰 글자에 조금 모자라는 색은 주요 버튼 면만 살짝 진하게 적용 |
| `neutral` | 회색 계열 컬러의 색조 |
| `radius` | 모서리 반경 (기본값 4px) |
| `font` | 글꼴. 굵기는 글꼴에 맞게 자동으로 적용 |
| `palette` (선택) | 칩, 태그, 타일에 사용하는 보조 컬러. 버튼에는 사용하지 않음 |
| `brandDark` (선택) | 본문 텍스트, 밝은 배경 위의 텍스트, 어두운 강조 영역에 사용하는 컬러 |

입력한 컬러의 명도와 채도는 보정하지 않고, 배경과 텍스트의 명도 대비가 4.5:1 이상이 되도록 텍스트 컬러를 선택합니다. 흰 글자에 조금 모자라는 색의 주요 버튼 면만 예외입니다.

## 컴포넌트

컴포넌트는 shadcn CLI 레지스트리로 추가합니다.

```json
{ "registries": { "@iduk-ds": "https://iduk-ds.vercel.app/r/{name}.json" } }
```

```bash
npx shadcn@latest add @iduk-ds/button
```

## 라이선스

MIT © 2026 iduk. 기본 글꼴 Pretendard(SIL Open Font License 1.1)는 이름만 지정되어 있어, 프로젝트에서 직접 불러와야 합니다.
