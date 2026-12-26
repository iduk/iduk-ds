# Bottom Sheet

레지스트리 `bottom-sheet`(v0.5.0). 화면 아래에서 올라오는 모달이다. `dialog`와 같은 Radix Dialog 위에 있고, 화면에서는 「하단 시트」라 부른다.

## 설치

```bash
npx shadcn@latest add @iduk-ds/bottom-sheet
```

의존 항목 `@iduk-ds/cn` · `@iduk-ds/button` · `@iduk-ds/icons` · `@iduk-ds/scroll-edge`가 함께 설치된다. 열림 · 닫힘 애니메이션 클래스는 `dialog`처럼 `tw-animate-css`를 쓴다. 움직임의 시간은 [rules.md](../rules.md) 8절.

## 어느 것을 쓰나

| 하려는 일 | 좁은 화면 | 넓은 화면 |
|---|---|---|
| 정렬 · 상태처럼 하나를 고른다 | 시트, 바로 적용 | `select` |
| 여러 조건을 함께 고른다(상세 필터) | 시트, 확인 뒤 적용 | 화면에 펼친 필터. 자리가 없으면 같은 시트 |
| 행 하나의 동작 모음 | `dropdown-menu` | `dropdown-menu` |
| 글을 입력한다 · 결정을 묻는다 | `dialog` · `alert-dialog` | 같다 |

## 바로 적용과 확인 뒤 적용

| | 바로 적용 | 확인 뒤 적용 |
|---|---|---|
| 쓰는 곳 | 하나를 고르면 끝나고, 결과가 뒤 목록에서 바로 보이는 것 | 조건이 둘 이상이거나 여러 개를 고르는 것 |
| 고르면 | 적용하고 닫힌다 | 시트 안에서만 바뀐다 |
| 아래 버튼 | 없다 | 「초기화」와 「N명 보기」 |
| 닫으면 | 바뀐 것이 없다 | 고른 것을 버린다. 다시 열면 적용된 조건에서 시작한다 |
| 만드는 법 | `BottomSheetClose asChild` 안에 `BottomSheetOption` | `BottomSheetBody`에 `chip`, `BottomSheetFooter`에 버튼 |

- 하나만 고르는 시트에는 「확인」을 두지 않는다. 잘못 골라도 다시 열어 바꾸면 되므로 한 번 더 누르게 할 이유가 없다.
- 여러 조건을 하나씩 바로 적용하면 고를 때마다 목록이 바뀌고 시트가 닫힌다. 그래서 모아서 적용하고, 버튼에 결과 수를 먼저 보여 준다.

```tsx
<BottomSheet>
  <BottomSheetTrigger asChild><Button variant="ghost" size="sm" aria-label={`정렬: ${sort}`}><ArrowDownUpIcon />{sort}</Button></BottomSheetTrigger>
  <BottomSheetContent closeLabel="닫기">
    <BottomSheetHeader><BottomSheetTitle>정렬</BottomSheetTitle></BottomSheetHeader>
    <BottomSheetBody>
      {SORTS.map((v) => (
        <BottomSheetClose key={v} asChild>
          <BottomSheetOption selected={sort === v} onClick={() => setSort(v)}>{v}</BottomSheetOption>
        </BottomSheetClose>
      ))}
    </BottomSheetBody>
  </BottomSheetContent>
</BottomSheet>
```

## 규칙

- **폭**: 화면 폭 기준이 없다. 아래에 붙고 32rem(512px)까지만 늘어나, PC에서 열면 아래쪽 가운데에 놓인다. 휴대폰 · PC · 미리보기 틀에서 같은 코드를 쓴다.
- **높이**: 내용만큼이고 위로 2rem은 늘 남긴다. 길면 `BottomSheetBody`만 스크롤하고 제목과 버튼은 그대로 있다. 고른 줄이 가려져 있으면 열 때 보이는 자리로 옮긴다.
- **경계**: `dialog`와 같다. `surface` 면과 `shadow-lg`, 배경막 `overlay`, 위쪽만 `rounded-t-xl`.
- **고르는 줄**: 높이 48px이고 줄 전체가 눌린다. 누르는 동안 면 색만 바뀐다. 고른 줄은 라벨 굵기와 오른쪽 체크(`fg`), `aria-current`로 알리고 나머지는 본문 굵기다.
- **움직임**: 0.25초 동안 아래에서 올라오고 같은 시간에 내려간다. 배경막도 함께 짙어지고 옅어진다. 끌다가 놓으면 그 자리에서 이어서 내려가거나 제자리로 돌아온다.
- **닫는 길**: 손잡이를 끌기, 바깥 누르기, Esc. `closeLabel`을 주면 닫기 버튼이 나온다. 스크린 리더와 끌기 어려운 사용자를 위해 닫기 버튼을 두는 것이 기본이다.
- **제목**: `BottomSheetTitle`은 필수다. 보이지 않게 하려면 `className="sr-only"`.
- **버튼 줄**: 폭을 똑같이 나누고 `size="xl"`(48px)을 쓴다. 주요 버튼은 하나다.
- **버튼 줄 위 선**: 시트 본문에 더 볼 내용이 남아 있을 때만 보인다([layout.md](layout.md)의 「경계선」).
- **안전 영역**: 아래 여백에 `--ds-safe-bottom`(`env(safe-area-inset-bottom)`)을 더한다. 페이지의 viewport에 `viewport-fit=cover`가 있어야 값이 들어온다.
- **화면 키보드**: 키보드가 가린 높이만큼 시트가 올라간다.
- `BottomSheetContent container={el}`은 시트를 `body` 대신 그 요소 안에 띄운다. 그 요소에는 `transform: translate(0)`을 준다. `contain: layout`은 쓰지 않는다([rules.md](../rules.md) 7절).
