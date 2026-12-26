# Content (캐러셀 · 별점과 후기 · 알림 배지 · 지표 · 첨부)

Registry `carousel` `rating` `count-badge` `stat` `attachment`(v0.1.0). 세로형 카드는 [choose.md](choose.md)의 `media-card`, 표 정렬은 [table.md](table.md)에 있다.

## 설치

```bash
npx shadcn@latest add @iduk-ds/carousel @iduk-ds/rating @iduk-ds/count-badge
npx shadcn@latest add @iduk-ds/stat @iduk-ds/attachment
```

## Carousel

- 부품 이름은 shadcn `carousel`과 같다. 넘기는 일은 브라우저 스크롤(scroll-snap)이 하므로 Embla를 설치하지 않는다. shadcn의 `opts` · `plugins` · `setApi`는 없다. 지금 몇 번째인지는 `onIndexChange`나 `useCarousel`로 받는다.
- **자동으로 넘기지 않는다.** 꼭 알아야 하는 내용은 첫 장이나 캐러셀 밖에 둔다.
- 몇 번째인지는 한 가지로만 알린다.

| 상황 | 표시 | 한 장 폭 |
|---|---|---|
| 배너 · 사진 | `CarouselCounter`(「1 / 5」, 그림 위 오른쪽 아래) | `basis-full` |
| 장수가 적은 소식 · 안내(8장 이하) | `CarouselDots`(점, 그림 아래) | `basis-[88%]`(다음 장이 조금 보인다) |
| 카드 여러 장 | 없음. 다음 카드가 잘려 보인다 | `basis-[40%]` 안팎 |

- 앞뒤 버튼은 마우스용이라 터치 화면에서는 숨긴다. 더 넘길 장이 없는 쪽은 보이지 않는다.
- 화면 가장자리까지 넘기려면 `CarouselContent`에 화면 여백만큼 `-mx-4 px-4 scroll-px-4`를 준다. 바깥 상자에는 `overflow-hidden`을 둔다.
- 카드 · 사진 줄은 앞뒤 버튼 없이도 `carousel`을 쓴다. `scroll-row`는 탭 · 칩처럼 글자를 넘기는 줄이고, 끝이 흐려져 사진이 바랜 것처럼 보인다.

## Rating

- 목록 · 카드는 별 하나와 숫자(`layout="single"`), 후기 한 건은 별 다섯 개, 후기 화면 위쪽은 `RatingSummary`다.
- 별 색은 `fg`다. 브랜드 색을 쓰지 않는다. 노란 별이 필요하면 테마의 `palette`에 등록하고 그 이름을 `palette`에 넣는다. `RatingSummary`에 주면 막대까지 따라간다.
- 후기가 0개면 평균을 보이지 않는다. 「아직 후기가 없어요」처럼 글로 알린다.
- 숫자를 함께 둔다. 숫자를 감추면(`showValue={false}`) `label`에라도 점수를 쓴다.
- `RatingInput`은 1점 단위다. 점수를 미리 골라 두지 않는다. 고른 점수의 뜻을 아래에 글로 보여 준다(「좋아요」).
- **후기를 처음 보여 주는 화면에는 후기 운영 기준으로 가는 링크를 둔다**([compliance.md](../compliance.md) 5절).
- 후기 한 건은 `avatar` · `rating` · `carousel`(사진) · `button`(도움돼요 · 신고)을 사이트의 「후기 한 건」 예시처럼 조립한다. 순서는 쓴 사람, 별점과 날짜, 사진, 글, 고른 옵션, 도움돼요다.

## CountBadge

- 아이콘에 얹을 때만 `CountBadgeAnchor`로 감싼다. 아이콘의 오른쪽 위 모서리에 걸치고, 자릿수가 늘면 양쪽으로 길어진다.
- 개수를 알아야 하면 숫자, 있는지만 알면 되면 `dot`이다. 0이면 그리지 않는다. 99를 넘으면 「99+」다(`max`).
- 색은 `danger-solid`이고 바꾸지 않는다. 상태 · 분류를 글자로 보이는 표시는 `badge`, 사이드 메뉴의 회색 숫자는 `SideNavCount`다.
- 버튼 이름(`aria-label`)에 개수까지 쓴다(「알림, 읽지 않은 알림 3개」). 버튼 밖에 놓으면 `label`을 준다.

## Stat

- 순서는 이름, 값, 달라진 정도, 설명이다. 이름은 작게 위에, 값은 크게 아래에 둔다.
- 휴대폰 화면 위쪽의 요약은 세로선(`layout="line"`, 두세 개), 넓은 업무 화면은 카드(`layout="card"`)다.
- **색은 방향이 아니라 뜻으로 고른다.** 답변 시간은 줄어야 좋으므로 줄었을 때 `success`다. 좋고 나쁨이 없으면 `neutral`이다. 시세처럼 오르면 빨강, 내리면 파랑으로 읽는 값은 `danger` · `info`를 쓴다.
- `+` · `-` 부호와 비교한 기간을 함께 쓴다.

## Attachment

- 버튼에 지금 개수와 최대 개수를 쓴다(「사진 첨부 (1/10)」). 개수를 다 채워도 비활성으로 두지 않는다. 누르면 `onReject`가 `count`를 준다.
- 형식 · 크기 · 개수에 맞지 않는 것은 `onReject`로 이유와 함께 온다. 화면은 무엇이 안 됐고 어떻게 하면 되는지를 `FieldError`로 알린다.
- 올리지 못한 것은 목록에서 빼지 않고 그 자리에 남긴다. 사진은 눌러서, 파일은 오른쪽 버튼으로 다시 올린다.
- 파일을 올리고 기억하는 일은 프로젝트가 한다. `URL.createObjectURL`로 만든 미리보기 주소는 지울 때와 화면을 떠날 때 `URL.revokeObjectURL`로 놓아준다.
- `capture`를 주면 휴대폰에 바로 촬영하도록 요청한다. 이미 찍은 사진을 고를 수 없게 되는 기기가 있으니 신분증처럼 그 자리에서 찍어야 할 때만 쓴다.
- 서버에서도 형식과 크기를 다시 확인한다. 브라우저의 확인은 안내용이다.

## AI를 더한다면

후기가 많으면 요약 한 문단을 `RatingSummary` 아래에 둘 수 있다. 요약에 쓴 후기 수와 기준일을 밝히고, 낮은 점수의 내용도 빼지 않는다. 사진 첨부는 흐린 사진 · 잘린 영수증을 올리기 전에 알려 주는 데 쓰고, 판단이 틀릴 수 있으니 그대로 올리는 길을 남긴다.
