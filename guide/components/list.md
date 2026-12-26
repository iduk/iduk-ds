# List (DropdownMenu · Pagination · ListRow · Accordion · Avatar · Chip)

Registry `dropdown-menu` `pagination` `list-row` `accordion` `avatar` `chip`(`chip` v0.3.0, `dropdown-menu` · `pagination` · `accordion` v0.2.0, `list-row` v0.1.1, `avatar` v0.1.0). 목록 화면을 이루는 부분이다.

## 설치

```bash
npx shadcn@latest add @iduk-ds/dropdown-menu @iduk-ds/pagination
npx shadcn@latest add @iduk-ds/list-row @iduk-ds/accordion @iduk-ds/avatar @iduk-ds/chip
```

## DropdownMenu

- 행 하나의 동작 모음(수정 · 복사 · 삭제)과 정렬 · 필터 고르기에 쓴다. 고르는 값 하나는 `select`, 여러 동작은 메뉴다.
- 항목 높이는 약 36px(`py-2`)이다. 위험한 동작은 `variant="destructive"`로 오류 글자색 + 아이콘을 쓴다. **되돌릴 수 없는 동작은 메뉴에서 바로 실행하지 않고 `alert-dialog`로 한 번 더 묻는다.**
- 선택 표시는 체크(`CheckboxItem`) · 점(`RadioItem`) 모양이다. 색만으로 알리지 않는다.
- 방향키 · `Esc` · 첫 글자 이동은 Radix가 처리한다. 메뉴를 여는 트리거가 아이콘 버튼이면 `aria-label`을 준다.

## Pagination

- 쪽 번호는 링크(`a`)다. 주소가 바뀌어 뒤로 가기 · 공유가 된다. 현재 쪽은 `aria-current="page"`와 회색 면으로 알린다. **브랜드 색을 칠하지 않는다.**
- 이전 · 다음은 아이콘이라 `aria-label`이 필수다(문구를 갖지 않는다). 첫 쪽의 「이전」은 `aria-disabled="true"`와 `tabIndex={-1}`로 비활성 모양을 낸다.
- 쪽이 많으면 `PaginationEllipsis`로 줄인다. 크기는 버튼 `icon`(36px)과 같다.
- 무한 스크롤 목록은 쪽 나누기를 쓰지 않는다. 업무 화면(건수 · 되돌아가기가 중요한 곳)은 쪽 나누기를 쓴다.

## ListRow

- 왼쪽 요소 · 본문 · 오른쪽 요소 3칸이다. 설정 · 계정 · 거래 내역처럼 한 줄씩 읽는 목록에 쓴다. 여러 열을 비교하면 `table`, 그림이 크면 `media-card`([choose.md](choose.md))다.
- 눌리는 행은 행 전체가 링크나 버튼이다. 올림 · 눌림은 면 색만 바뀐다.

## Accordion

- 자주 묻는 질문 · 이용 안내처럼 필요한 사람만 펼쳐 읽는 내용에 쓴다. 가격 · 조건 · 오류는 접어 두지 않는다.
- 머리 한 줄이 모두 누르는 곳이다. 마우스 올림에 밑줄을 쓰지 않는다.

## Avatar

- 사람은 원, 회사 · 서비스는 둥근 사각형(`shape="square"`)이다. 그림이 없으면 이름 첫 글자를 둔다.
- 겹쳐 놓을 때 넘치는 수(`AvatarGroupCount`)는 옆 아바타와 같은 `size`를 준다.

## Chip

- 누르는 필터와 지울 수 있는 조건이다. 누르지 않는 표시는 `badge`다. 선택한 칩은 `selected` 면으로 반전한다.
- 칩이 한 줄에 다 안 들어가면 `ChipRow`로 감싼다. 화면 가장자리까지 넘기려면 화면 여백만큼 `-mx-4 px-4`를 준다. 걸린 조건을 모두 보여야 하는 곳은 넘기지 않고 `flex-wrap`으로 쌓는다.
- `onRemove`를 주면 지우기 버튼이 생긴다. `removeLabel`에 조건 이름을 넣는다(「12개월 조건 지우기」).

## 목록 화면 구성(권장)

```
[총 N건]  [정렬: 최신순 · 금액순]                  [필터 Button] [초기화 Button ghost]
[Table]   빈 결과는 Empty + 다음 행동(필터 초기화)
[Pagination]
```

- 총 건수는 결과 위에 항상 보인다. 필터를 건 상태는 `chip`으로 보이게 하고 한 번에 지울 수 있게 한다.
- 정렬은 글자 줄(`tabs` segment) 또는 `select`로 둔다.

### 좁은 화면(휴대폰)의 필터 · 정렬

- 정렬과 필터를 한 버튼으로 합치지 않는다.
- 정렬은 건수 줄 오른쪽의 글자 버튼이다(`Button variant="ghost" size="sm"` + 아이콘 + 지금 값, 「⇅ 이름순」). 누르면 하단 시트가 올라오고, 고르면 바로 반영하고 닫힌다. 넓은 화면은 `select`를 그대로 둔다.
- 값을 고르는 필터(상태)는 칩 줄 끝의 ▾ 칩이다(「모든 상태 ▾」). `Chip`에 `ChevronDownIcon`을 넣고 `BottomSheetTrigger asChild`로 감싼다. 값을 고르면 칩이 진해지고 고른 값이 보인다. 넓은 화면은 검색창 옆 `select`를 그대로 둔다.
- 껐다 켜는 빠른 조건(역할)은 같은 칩 줄에 `chip`으로 둔다. 칩 줄은 `ChipRow`다. 칩이 많아도 두 줄로 쌓지 않고 옆으로 넘긴다.
- 걸린 조건이 있으면 건수 옆에 「초기화」가 나온다.
- 조건이 많으면 「필터」 칩 하나로 상세 필터 시트를 열고, 아래 「N명 보기」로 한꺼번에 적용한다. 바로 적용과 확인 뒤 적용을 나누는 기준은 [bottom-sheet.md](bottom-sheet.md)에 있다.
- 근거: KRDS 「필터링·정렬」(화면이 좁으면 컨트롤을 축약, 정렬은 목록 오른쪽 위, 1~2개 조건은 즉시 표시). 코드는 사이트 `화면 예시 > 목록 관리`와 `Chip`의 「좁은 화면의 필터와 정렬」이다.
