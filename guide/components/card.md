# Card

Registry `card`(v0.2.0). 부품 이름은 shadcn 최신과 같다(Card · CardHeader · CardTitle · CardDescription · CardAction · CardContent · CardFooter).

## 설치

```bash
npx shadcn@latest add @iduk-ds/card
```

## 모양

| Variant | 모양 | 쓰는 곳 |
|---|---|---|
| `line`(기본) | 위쪽 2px 선(`fg`)만 긋는다. 좌우 여백과 면이 없다 | 흰 바탕의 요약 · 수치 · 상세 묶음 |
| `box` | 면 `surface` + 테두리 `border` 1px + `rounded-xl` + 안쪽 여백 16px(`p-card`) | 카드 전체를 누르는 메뉴, 회색 바탕(`bg`와 `surface`가 다른 화면) 위 |

- `line`은 좌우 여백이 없어 바로 아래 표 · 폼과 왼쪽 끝이 맞고, 좁은 화면에서 본문 폭이 32px 넓다. 나란히 놓을 때 간격은 24px(`gap-6`)로 둔다. 선이 이어져 보이지 않는다.
- 요소 간격 12px(`gap-stack`). **그림자는 쓰지 않는다.**
- 카드 안에 표를 넣으면 표의 머리 위 선이 1px로 얇아진다(상단선이 두 번 겹치지 않는다).
- 제목 `text-title-3`, 설명 `text-body-sm` + `fg-tertiary`(`surface` 대비 4.7:1 이상).
- `CardAction`은 Header 오른쪽 위, 제목 첫 줄의 가운데에 놓인다(더보기 · 상태 Badge).
- 왼쪽에 놓는 큰 숫자에는 `tabular-nums`를 쓰지 않는다. 「1」 앞에 빈자리가 생겨 제목과 왼쪽 끝이 2px 어긋난다. 자릿수를 맞출 오른쪽 정렬 열에만 쓴다.
- Header · Footer를 나누는 선이 필요하면(`box`) `className="border-b"` · `border-t`를 준다.
- 카드 전체를 누르는 경우 `box`를 쓴다. `div`에 `onClick`만 달지 않는다. 제목 안에 링크(`a`)나 `button`을 두고 `after:absolute after:inset-0`으로 넓힌다. 그래야 키보드와 스크린 리더가 같은 동작을 얻는다.
