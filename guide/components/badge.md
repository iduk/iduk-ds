# Badge

Registry `badge`(v0.1.2). 구조는 shadcn 최신과 같다. 칩 · 태그 · 상태 표시에 쓴다.

## 설치

```bash
npx shadcn@latest add @iduk-ds/badge
```

## Variant

| Variant | Style | Usage |
|---|---|---|
| `neutral`(기본) | `surface-muted` + `fg` | 분류 · 개수 · 일반 태그 |
| `outline` | `border-strong` 테두리 + `fg` | 면 없이 가볍게 |
| `success` · `warning` · `danger` · `info` | `*-bg` + `*-fg` | 상태. Brand 입력의 영향을 받지 않는다 |
| `palette` | `palette` prop에 등록한 보조색 | 칩 · 태그 · 타일의 색 구분 |

- **Brand Variant는 없다.** 브랜드 색은 주요 버튼 하나에 쓴다([brand.md](../brand.md) 2절). 색으로 구분이 필요하면 `palette`를 쓴다.
- **색만으로 뜻을 전하지 않는다.** 상태 Badge에는 「성공」 같은 글자나 아이콘을 함께 둔다. 글자 12px(`text-caption`) · `font-label`.
- `palette`: 선택 입력 `palette`에 등록한 이름을 `palette="orange"`로 준다. 기본은 연한 면(`subtle`, 글자 `-subtle-fg`), `solid`는 입력색 그대로(글자 `-fg`. `brandDark`가 있으면 그 색). 등록하지 않은 이름은 칠해지지 않는다.

```tsx
<Badge variant="success"><CircleCheckIcon />완료</Badge>
<Badge variant="palette" palette="orange">신규</Badge>
<Badge variant="palette" palette="orange" solid>마감 임박</Badge>
```

- 아이콘은 1.15em(약 14px), 글자와 간격은 `gap-0.5`다. 글자와 아이콘은 배지 높이의 가운데에 온다([rules.md](../rules.md) 8절 「아이콘과 글자 맞춤」).
- `asChild`로 링크를 감싸면 호버 · 눌림 면이 붙고 포커스 링이 나온다.
