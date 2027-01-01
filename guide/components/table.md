# Table

Registry `table`(v0.4.0). 구조는 shadcn 최신과 같다(Table · TableHeader · TableBody · TableFooter · TableRow · TableHead · TableCell · TableCaption). 정렬은 머리 칸의 모양과 `aria-sort`까지만 맡고, 행을 다시 늘어놓는 일과 페이지 · 선택은 갖지 않는다(필요하면 TanStack Table 등을 위에 얹는다).

## 설치

```bash
npx shadcn@latest add @iduk-ds/table
```

## Density

| 요소 | 값 | 토큰 |
|---|---|---|
| 머리 행 | 36px | `h-row-head` |
| 본문 행 | 40px(내용이 많으면 늘어난다) | `h-row` |
| 셀 좌우 여백 | 12px | `px-cell` |
| 셀 위아래 여백 | 8px(머리는 6px) | `py-2` |
| 글자 | 14px | `text-body-sm` |

- **경계**: 상자로 감싸지 않고 좌우를 연다. 머리 위 2px · 머리 아래 1px · 합계(`TableFooter`) 위 1px을 `fg`로 긋고 행 구분은 `border` 1px이다. 진한 선은 「여기서 표가 시작한다 · 여기까지 더했다」만 알린다. 행 사이에 진한 선을 쓰지 않는다.
- 바깥 상단선과 겹치지 않게 카드 안에서는 머리 위 선이 1px이다.
- 머리: `fg` + `font-label`, 면 없음. 행이 많으면 `Table`에 `stickyHeader`를 줘 머리를 위에 남긴다. 푸터: `font-label`.
- Hover `surface-hover`, 선택(`data-state="selected"`) `surface-muted`. 선택은 색만으로 알리지 않는다. 선택 열에 Checkbox를 둔다.
- 표는 가로 스크롤 상자(`table-container`)로 감싼다. 칸은 기본이 줄바꿈 없음이라 열이 찌그러지지 않고, 모자란 폭은 스크롤이 받는다.
- 표 설명은 `TableCaption`(설명과 같은 `fg-tertiary`). 스크린 리더가 표 이름으로 읽는다. 머리 칸은 `th`라서 열 · 행 머리로 읽힌다.

## 상황별 규칙

칸 안의 내용이 달라져도 행의 세로 가운데가 맞는다. 아래 표대로만 쓰면 칸마다 정렬을 따로 맞추지 않는다.

| 상황 | 쓰는 법 |
|---|---|
| 한 줄 글 | 그대로 쓴다. 줄을 바꾸지 않고 열 폭은 내용이 정한다 |
| 긴 글(메모 · 설명) | 그 열의 `TableCell`에만 `wrap`을 준다. 폭 12~20rem 안에서 줄을 바꾼다. 세 줄을 넘는 글은 표 밖(상세)으로 옮긴다 |
| 두 줄(이름 + 보조 정보) | 칸 안을 `div` 둘로 쪼갠다. 보조 줄은 `text-caption text-fg-tertiary` |
| 컨트롤 하나(체크박스 · 스위치 · 라디오 · 버튼 · 배지 · 아바타 · 수량 조절) | 칸 바로 아래에 둔다. 세로 가운데는 표가 맞춘다 |
| 요소 둘 이상(아바타 + 이름, 아이콘 + 글) | `flex items-center gap-2`로 한 번 감싼다 |
| 숫자 | 머리 칸과 본문 칸 모두 `numeric`. 단위는 머리에 한 번만 쓴다(`금액(원)`) |
| 빈 값 | 비워 두지 않고 `–`를 `text-fg-tertiary`로 쓴다. 스크린리더용 글(`sr-only`)을 함께 둔다 |
| 행 끝 동작 | 아이콘 버튼(`icon-sm`) 하나. 둘 이상이면 `DropdownMenu` 하나로 묶는다 |
| 열이 많다 | 휴대폰은 `ListRow` 목록으로 바꾼다. 값을 나란히 비교해야 하는 표만 첫 열에 `pin="start"`를 주고 옆으로 스크롤한다 |

- `wrap` · `numeric` · `pin`은 머리 칸(`TableHead`)과 본문 칸(`TableCell`)에 같은 값을 준다. 한쪽만 주면 머리와 값이 어긋난다.
- `pin`은 칸 배경을 `surface`로 채우고 안쪽 가장자리에 1px 선을 긋는다. 행 hover · 선택 색은 따라간다. 표가 `surface`가 아닌 바탕 위에 있으면 `className`으로 `bg-*`를 준다. 고정 열이 둘이면 두 번째에 `left-*` 값을 준다.
- 칸 안의 글을 한 줄로 자르려면 안쪽에 `block max-w-64 truncate`를 주고 전체 글을 `title`로도 준다. 잘린 글은 휴대폰에서 읽을 수 없으니 중요한 내용에는 쓰지 않는다.

## 정렬

- 정렬할 수 있는 열의 `TableHead`에만 `sort`와 `onSort`를 준다. 나머지 열에는 표시가 없다.
- 정렬하지 않은 열은 `sort="none"`(위아래 화살표), 정렬한 열은 `"ascending"` · `"descending"`(화살표 하나)이다. 한 번에 한 열만 정렬한다.
- 처음 눌렀을 때 날짜 · 금액은 큰 값부터(`descending`), 이름은 가나다순(`ascending`)이 자연스럽다. 다시 누르면 반대로 바뀐다. 정렬을 푸는 세 번째 단계는 두지 않는다.
- 휴대폰의 목록은 머리 칸이 없으므로 건수 줄 오른쪽의 정렬 버튼과 하단 시트를 쓴다([list.md](list.md) 「좁은 화면(휴대폰)의 필터 · 정렬」).
