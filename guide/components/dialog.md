# Dialog · Alert Dialog

레지스트리 `dialog`(v0.6.0) · `alert-dialog`(v0.4.0). 구조와 props는 shadcn 최신(Radix)과 같고 색 · 글자 · 크기를 이 시스템 토큰으로 바꿨다. 화면에서는 「모달」이라 부른다.

## 설치

```bash
npx shadcn@latest add @iduk-ds/dialog @iduk-ds/alert-dialog
```

의존 항목 `@iduk-ds/cn` · `@iduk-ds/button`이 함께 설치된다(`dialog`는 `icons` · `scroll-edge`도). 열림 · 닫힘 애니메이션 클래스는 shadcn처럼 `tw-animate-css`를 쓴다. 움직임의 시간은 [rules.md](../rules.md) 8절.

## 어느 것을 쓰나

| Component | 쓰는 곳 | 닫는 법 |
|---|---|---|
| `dialog` | 입력 · 상세 · 안내처럼 화면 위에 잠깐 뜨는 내용 | Esc, 바깥 클릭, 닫기 버튼 |
| `alert-dialog` | 동의 · 해지 · 삭제처럼 반드시 하나를 골라야 하는 결정 | 두 행동 중 하나(바깥 클릭으로 닫히지 않는다) |

## Dialog

```tsx
<Dialog>
  <DialogTrigger asChild><Button variant="outline">열기</Button></DialogTrigger>
  <DialogContent closeLabel="닫기">
    <DialogHeader>
      <DialogTitle>제목</DialogTitle>
      <DialogDescription>설명</DialogDescription>
    </DialogHeader>
    …
    <DialogFooter>
      <DialogClose asChild><Button variant="outline" size="lg">취소</Button></DialogClose>
      <Button size="lg">저장</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

- **경계**: 테두리 없이 `surface` 면과 그림자로 띄운다. 이미 떠 있어 경계가 분명하므로 제목 아래에 선을 긋지 않는다. 제목 · 내용 · 버튼 줄은 여백(20px · 24px)으로 나눈다.
- `shadow-lg`, 배경막 `overlay`, 반경 `rounded-xl`(카드와 같다), 안쪽 24px, 요소 간격 20px(`alert-dialog`는 16px). 최대 폭 `sm:max-w-lg`(`alert-dialog`는 `sm:max-w-md`), 좁은 화면은 양옆 16px을 남긴다.
- 제목 `text-title-3`, 설명 `text-body-sm` + `fg-tertiary`(`surface` 대비 4.7:1 이상).
- 닫기 버튼은 `closeLabel`(접근 가능한 이름)을 줄 때만 오른쪽 위에 나온다. 안 주면 닫기 버튼이 없다. Esc와 `DialogClose`는 항상 동작한다.
- `DialogTitle`은 필수다(스크린 리더가 모달 이름으로 읽는다). 눈에 보이지 않게 하려면 `className="sr-only"`.
- `DialogFooter`는 버튼 폭을 똑같이 나눠 채운다. 왼쪽이 취소, 오른쪽이 주요 행동이고 좁은 화면에서도 같은 자리다. 글자가 길어 한 줄에 안 들어가면 저절로 아래로 쌓인다. 버튼은 `size="lg"`(40px)를 쓰고 주요 버튼은 하나만 둔다.
- 폭이 넓은 모달(`max-w-3xl` 이상)는 버튼이 지나치게 길어진다. `DialogFooter className="justify-end *:flex-none"`으로 글자 폭에 맞춘다.
- 내용이 길면 `DialogContent` 안에서 스크롤한다(`max-h-[calc(100dvh-2rem)]`).
- `mobile="fullscreen"`은 좁은 화면에서 화면을 다 채운다. 이때 `DialogFooter`는 화면 맨 아래에 붙으므로 `DialogContent`의 마지막 자식으로 둔다. 버튼은 `size="xl"`을 쓴다.
- `DialogContent container={el}`은 모달을 `body` 대신 그 요소 안에 띄운다(iframe · 미리보기 · 어두운 화면 영역). 그 요소의 크기에 맞춰 띄우려면 `transform: translate(0)`을 준다. `contain: layout`은 쓰지 않는다([rules.md](../rules.md) 7절).
- 포커스 이동은 [rules.md](../rules.md) 6절을 따른다. 열자마자 쓰게 할 칸에는 `autoFocus`를 준다.

## Alert Dialog

두 버튼은 폭이 같고 40px이다(기본 `size="lg"`).

```tsx
<AlertDialog>
  <AlertDialogTrigger asChild><Button variant="outline">해지</Button></AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>제목</AlertDialogTitle>
      <AlertDialogDescription>되돌릴 수 있는지, 무엇이 바뀌는지 쓴다</AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>유지</AlertDialogCancel>
      <AlertDialogAction>해지</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

- **진행하는 행동이 CTA다.** `AlertDialogAction`의 기본은 주요 버튼(`default`)이고 `AlertDialogCancel`은 `outline`이다. 해지 · 거절 · 취소를 Ghost · Link로 약화하지 않는다(Cancel은 늘 `outline` 이상)([compliance.md](../compliance.md) 2절 「잘못된 계층구조」, [brand.md](../brand.md) 4절).
- 사업자에게 유리한 쪽(동의 · 결제 · 구독 유지)만 눈에 띄게 하지 않는다. 그런 모달은 Action에 `variant="outline"`을 주어 두 행동을 같은 위계로 둔다.
- 되돌릴 수 없는 삭제처럼 한쪽이 위험한 경우에는 Action에 `variant="destructive"`를 준다. 이때도 Cancel은 `outline`으로 남겨 선택지가 보인다.
- 같은 모달을 거절한 뒤 다시 띄우지 않는다(「반복간섭」). 「다시 보지 않기」를 존중한다.
- 포커스는 Cancel로 먼저 간다(Radix). 실수로 Enter를 눌러도 위험한 쪽이 실행되지 않는다.
- 제목과 설명은 필수다. 설명에는 결과(되돌릴 수 있는지, 비용이 드는지)를 쉬운 말로 숨기지 않고 쓴다.

### 코드로 열 때

폼을 검증한 뒤처럼 `AlertDialogTrigger` 없이 `open`으로 열면, 닫았을 때 포커스가 돌아갈 곳이 없다. `onCloseAutoFocus`에서 정해 준다. `dialog`도 같다.

```tsx
function PayButton() {
  const [open, setOpen] = React.useState(false)
  const opener = React.useRef<HTMLButtonElement>(null)

  return (
    <>
      <Button ref={opener} type="button" size="xl" onClick={() => setOpen(true)}>결제하기</Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent
          onCloseAutoFocus={(e) => {
            e.preventDefault()
            opener.current?.focus()
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>결제 확인</AlertDialogTitle>
            <AlertDialogDescription>12개월 이용권 99,000원을 결제할까요?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction variant="outline" onClick={pay}>결제하기</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
```
