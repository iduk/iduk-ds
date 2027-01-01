# Loading (Spinner · Skeleton · Button loading)

Registry `spinner` `skeleton`(v0.1.0), `button`의 `loading`(v0.2.0).

## 설치

```bash
npx shadcn@latest add @iduk-ds/spinner @iduk-ds/skeleton
```

`button`은 `spinner`에 의존한다(`npx shadcn@latest add @iduk-ds/button`이 함께 설치한다).

## 무엇을 쓰나

| 상황 | 쓰는 것 | 이유 |
|---|---|---|
| 버튼을 눌러 요청을 보내는 중 | `<Button loading>` | 누른 자리에서 바뀌어 시선이 옮겨 가지 않는다 |
| 목록 · 카드 · 표가 처음 채워지는 중 | `Skeleton`으로 자리를 먼저 잡는다 | 내용이 들어올 때 화면이 밀리지 않는다 |
| 작은 영역(행 하나, 인풋 옆)이 갱신되는 중 | `Spinner` | 자리를 잡을 만큼 크지 않다 |
| 화면 전체를 가리는 로딩 | 쓰지 않는다 | 이미 보이는 내용까지 막는다. 필요하면 스켈레톤으로 대체 |

## Button loading

- 눌렀을 때 글자가 숨고 가운데에 스피너가 나온다. **폭이 변하지 않는다**(글자는 투명하게 남겨 자리를 지킨다).
- **중복 제출을 막는다.** 클릭 · Enter · Space 모두 막고 폼 제출도 시작되지 않는다. 마우스 올림 · 눌림 색도 바뀌지 않는다.
- 비활성(회색)으로 바꾸지 않는다. 왜 안 눌리는지 알 수 있게 면 색을 그대로 두고 `aria-busy="true"`로 알린다. 비활성은 지금 할 수 없는 행동에 쓰는 상태이고, 로딩과 다르다.
- 끝나면 `loading`을 끈다. 성공 알림은 Toast, 실패는 Field · Alert로 화면 안에 남긴다.
- `asChild`와 함께 쓰면 스피너는 그리지 않고 `aria-busy` · 클릭 막기만 적용한다.

```tsx
<Button type="submit" size="xl" loading={isSubmitting}>저장</Button>
```

## Spinner

- 1em 크기라 글자 크기를 따라가고 색은 `currentColor`다. 단독으로 쓰면 `label`을 준다(`role="status"`). 장식이면 주지 않는다.
- 움직임을 줄인 환경에서는 돌지 않고 고정된 호로 보인다.

## Skeleton

- 모양과 크기는 `className`으로 준다(`h-4 w-40`, `size-12 rounded-full`). 스크린 리더에는 숨기고, 감싼 영역에 `aria-busy="true"`를 준다.
- 면은 옅은 글자색(`fg` 8%)이라 회색 카드 위에서도 보이고 `motion-safe` 에서만 깜박인다.
- 3초 넘게 걸리면 스켈레톤을 계속 두지 말고 진행 상황이나 다시 시도 안내(Alert)로 바꾼다.
