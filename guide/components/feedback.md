# Feedback (Alert · Empty · Tooltip)

Registry `alert`(v0.2.1) · `empty`(v0.1.2) · `tooltip`(v0.2.0). 구조는 shadcn 최신과 같다.

## 설치

```bash
npx shadcn@latest add @iduk-ds/alert @iduk-ds/empty @iduk-ds/tooltip
```

## Alert (화면 안에 남는 안내)

| Variant | 쓰는 곳 |
|---|---|
| `neutral`(기본) | 일반 안내, 점검 공지 |
| `info` | 일반 안내와 같은 회색 면. 화면이 열린 뒤 나타나 읽어 줘야 하는 안내(`role="status"`) |
| `success` · `warning` · `danger` | 상태색 면. Brand 입력의 영향을 받지 않는다 |

- Toast는 사라지므로 **오류 · 결제 · 동의 결과는 Alert로 화면 안에 남긴다**([toast.md](toast.md)).
- 색만으로 뜻을 전하지 않는다. 첫 자식 `svg` 아이콘이나 `AlertTitle` 글자를 함께 둔다.
- `role`은 `danger`가 `alert`(바로 읽힘), 나머지 상태는 `status`다. 페이지를 열 때부터 있는 안내는 `role`을 지워도 된다.
- 면이 있으므로 테두리를 두지 않는다([rules.md](../rules.md) 7절).
- **색 면은 결과나 주의를 알릴 때만 쓴다.** 안내까지 색 면이면 읽을 순서가 흐려지고, 파란 면이 주요 버튼보다 먼저 보인다.
- 제목과 설명은 `fg`, 아이콘만 상태색(`*-fg`)이다. 넓은 면에 색 글자까지 올리면 무거워 보인다.

```tsx
<Alert variant="danger">
  <OctagonXIcon />
  <AlertTitle>{title}</AlertTitle>
  <AlertDescription>{description}</AlertDescription>
</Alert>
```

## Empty (빈 화면)

검색 0건, 목록 없음, 권한 없음처럼 보여 줄 것이 없을 때 쓴다. 완료 · 실패 · 오류 화면은 `result`를 쓴다([progress.md](progress.md)).

- **막다른 길로 두지 않는다.** `EmptyContent`에 다음 행동(버튼 · 링크)을 반드시 둔다.
- 구성: `EmptyMedia`(아이콘, 선택) · `EmptyTitle` · `EmptyDescription` · `EmptyContent`. 문구를 갖지 않는다.
- 설명에 넣은 링크는 브랜드 글자색 + 밑줄이다(색만으로 구분하지 않는다).
- 원인을 알려 준다. 「결과가 없어요」만 쓰지 않고 무엇을 바꾸면 되는지(필터 초기화, 다른 검색어)를 같이 준다.

## Tooltip

- 마우스를 올리거나 키보드 포커스가 닿을 때 짧은 이름 · 보충 설명을 띄운다(지연 300ms). 터치 화면에는 올리는 동작이 없어 `touch` 로 연다.
  - `touch="tap"`: 짧게 누르면 열고, 다시 누르거나 바깥을 누르면 닫는다(저절로 닫히지 않는다). **「ⓘ」 처럼 설명을 보여 주는 것이 하는 일의 전부인 버튼**에 쓴다. 눈에 보이는 버튼을 누르는 방식이라 알아채기 쉽다. 이 버튼의 다른 동작은 막힌다.
  - `touch="long-press"`(기본): 0.5초 길게 누르면 열린다. 짧게 누르기는 버튼의 원래 동작이다. 길게 누르기는 화면에 보이지 않아 알아채기 어렵다. 아이콘 버튼의 이름이나 잘린 글자처럼 **없어도 되는 설명**에만 쓴다.
  - 길게 누르기 방식은 터치 화면에서 트리거의 글자 선택을 막는다(복사 메뉴 · 돋보기가 툴팁을 덮지 않게).
- **꼭 읽어야 하는 내용(오류 · 조건 · 금액)을 툴팁에만 두지 않는다.** 화면 안 문구나 `popover`를 쓴다.
- **새 기능 · 바꿀 수 있는 곳을 알리는 말풍선은 `popover`** 로 그 자리에 한 번만 띄운다. 닫기 버튼을 두고, 닫으면 다시 띄우지 않는다. 제목 앞 아이콘은 `PopoverTitle` 안에 넣으면 첫 줄에 맞는다.
- 아이콘만 있는 버튼은 `aria-label`을 따로 준다. 툴팁은 같은 이름을 눈으로 보이게 할 뿐이다.
- 말줄임으로 잘린 긴 글자의 전체를 보여 줄 때 쓴다. 최대 너비 20rem에서 줄바꿈한다.
- 앱 최상위에 `TooltipProvider`를 둘 필요는 없다(`Tooltip`이 안에 감싼다). 지연 시간을 한 번에 바꾸려면 `TooltipProvider`로 감싼다.
