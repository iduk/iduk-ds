# Tabs

Registry `tabs`(v0.3.0). 구조는 shadcn 최신(Radix)과 같다. 휴대폰 하단 탭 이동(TabNav)은 아직 없다.

## 설치

```bash
npx shadcn@latest add @iduk-ds/tabs
```

## Variant

| Variant | 모양 | 선택 표시 | 쓰는 곳 |
|---|---|---|---|
| `line`(기본) | 아래 구분선 위에 탭 나열 | 2px 인디케이터 `brand-selected` + 글자 `fg` | 페이지 · 섹션 안 내용 전환 |
| `segment` | `surface-muted` 알약 묶음 | 흰 면(`surface`) + 글자 `fg` + 그림자 | 보기 방식 전환(목록 · 지도), 짧은 선택 |

```tsx
<Tabs defaultValue="overview">
  <TabsList>
    <TabsTrigger value="overview">개요</TabsTrigger>
    <TabsTrigger value="settings">설정</TabsTrigger>
  </TabsList>
  <TabsContent value="overview">…</TabsContent>
</Tabs>

<TabsList variant="segment">…</TabsList>
```

- Trigger 높이는 `control-md`(36px), 글자는 `font-label` + `text-body-sm`. 선택 안 함은 `fg-secondary`, 선택은 `fg`. 비활성은 `fg-disabled`.
- **선택은 색만으로 알리지 않는다.** 인디케이터(모양)과 글자 색이 함께 바뀌고 `aria-selected`가 같이 바뀐다. 인디케이터는 메인색(`brand-selected`)이다.
- 건수는 `TabsCount`로 라벨 옆에 둔다(「후기 24」). 들어가 보기 전에 볼 것이 있는지 안다.
- 상세 화면처럼 길면 `Tabs`에 `followScroll`을 준다. 내용이 모두 이어지고 탭 줄이 위에 붙어, 내려 읽으면 탭이 따라 바뀐다. 한 번에 한 탭만 보이는 화면은 `TabsList`에 `sticky top-0 bg-bg`를 준다.
- 가로 탭이 줄보다 길면 잘리지 않고 옆으로 넘어간다. 따로 줄 것은 없다. 더 있는 쪽 끝이 흐려지고, 고른 탭이 가려져 있으면 보이는 자리로 옮긴다. 스크롤 막대가 없어 PC에서는 트랙패드 · Shift+휠 · 방향키로 넘긴다. 세로 탭은 넘기지 않는다.
- 방향키로 탭을 옮기고 Home · End로 처음 · 끝에 간다(Radix). `orientation="vertical"`도 된다.
- 라벨은 한두 단어로, 탭 수는 5개 안팎으로 둔다. 넘길 수 있다고 탭을 늘리지 않는다.
