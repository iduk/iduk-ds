# Layout: App Bar · Footer · Side Nav · Side Panel · Breadcrumb

화면의 위 · 아래 · 옆을 이루는 컴포넌트입니다. 레지스트리 이름은 `app-bar` · `footer` · `side-nav` · `side-panel` · `breadcrumb`입니다(`app-bar` · `side-panel` v0.3.0, `footer` v0.2.0, 나머지 v0.1.0).

## 설치

```bash
npx shadcn@latest add @iduk-ds/app-bar @iduk-ds/footer @iduk-ds/side-nav @iduk-ds/side-panel @iduk-ds/breadcrumb
```

필요한 것만 골라 받습니다. 의존 항목(`@iduk-ds/cn` · `@iduk-ds/icons` · `@iduk-ds/button`, `radix-ui`)은 함께 설치됩니다.

## 컴포넌트 선택

| 용도 | 컴포넌트 |
|---|---|
| 앱 화면의 뒤로 가기 · 제목, PC 사이트의 로고 · 메뉴 | `app-bar` |
| 하단에 고정하는 합계 · 주요 버튼 | `action-bar`. App Bar에 주요 버튼 배치 **금지** |
| 고객센터 · 약관 · 사업자 정보 | `footer` |
| 업무 화면의 왼쪽 메뉴 | `side-nav` |
| 한 화면 안에서 내용 전환 | `tabs`(화면을 이동하는 메뉴가 아님) |
| 넓은 화면에서 상세 · 편집 · 필터를 옆에 열기 | `side-panel` |
| 좁은 화면에서 선택 · 정렬 · 필터 | `bottom-sheet` |
| 결정을 묻는 확인 | `alert-dialog` |
| 업무 화면에서 현재 위치 표시 | `breadcrumb`. 휴대폰에서는 App Bar의 뒤로 가기 사용 |

## 반응형 기준

화면(뷰포트) 폭이 아니라 **컨테이너의 폭**(컨테이너 쿼리)을 기준으로 바꿉니다. PC 안의 휴대폰 미리보기에서도 같은 코드가 맞아야 하기 때문입니다.

| 기준 | 바뀌는 내용 |
|---|---|
| 42rem(`@2xl`) | App Bar의 메뉴 표시. Footer의 고객센터는 3열, 사업자 정보는 2열로 놓이고 항상 펼쳐짐 |
| 56rem(`@4xl`) | Side Nav를 화면 왼쪽에 고정. 좁으면 App Bar의 메뉴 버튼으로 Side Panel에 열기 |

`app-bar` · `footer`는 루트가 `@container`입니다. 그래서 안쪽 `@2xl:`은 App Bar · Footer 자신의 폭을 잽니다. Side Nav처럼 **Layout 전체의 폭**으로 정해야 하는 것은 Layout에 이름 있는 컨테이너(`@container/shell`)를 두고 `@4xl/shell:`로 씁니다. 이름 없이 `@4xl:`을 App Bar 안에 쓰면 Side Nav를 뺀 App Bar의 폭을 잽니다.

```tsx
<div className="@container/shell">
  <AppBar divider="always">
    <AppBarLeading>
      <SidePanel>
        <SidePanelTrigger asChild>
          <AppBarAction label="메뉴 열기" className="@4xl/shell:hidden"><MenuIcon /></AppBarAction>
        </SidePanelTrigger>
        <SidePanelContent side="left" closeLabel="닫기" className="w-72">
          <SidePanelHeader><SidePanelTitle>메뉴</SidePanelTitle></SidePanelHeader>
          <SidePanelBody><SideNav aria-label="주 메뉴" className="w-full">…</SideNav></SidePanelBody>
        </SidePanelContent>
      </SidePanel>
      <AppBarBrand href="/">{brand}</AppBarBrand>
    </AppBarLeading>
  </AppBar>
  <div className="flex">
    <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] shrink-0 self-start overflow-y-auto border-r border-border p-3 @4xl/shell:block"><SideNav aria-label="주 메뉴">…</SideNav></aside>
    <main className="min-w-0 flex-1">…</main>
  </div>
</div>
```

## 하단 버튼과 화면 끝

`action-bar`는 화면 끝에 붙고, 그 안의 버튼은 끝에서 1rem 띄웁니다. 끝까지 채우면 홈 인디케이터(아이폰 아래쪽의 가로 막대)와 겹치고, 화면을 쓸어 올리는 동작과 누르는 동작이 섞입니다.

| 기기 | 버튼 아래 여백 |
|---|---|
| 홈 인디케이터가 없거나 브라우저 툴바가 보일 때 | 1rem(좌우 여백과 같음) |
| 홈 인디케이터가 화면을 덮을 때(인앱 웹뷰, 홈 화면에 추가한 웹) | 1rem + 홈 인디케이터 높이(아이폰 세로 화면은 34px이라 모두 50px) |

아래 두 가지는 화면 쪽에서 맞춰야 합니다. 컴포넌트가 대신할 수 없습니다.

**1. viewport에 `viewport-fit=cover` 추가**

없으면 아이폰에서 `env(safe-area-inset-*)`가 0이라 홈 인디케이터 높이를 더하지 못합니다.

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content" />
```

**2. Layout은 `flex min-h-dvh flex-col`, `action-bar`는 마지막 자식으로 배치**

Layout에 높이가 없으면 내용이 짧은 화면에서 버튼이 내용 바로 아래, 화면 중간에 뜹니다.

```tsx
<div className="flex min-h-dvh flex-col">
  <AppBar>…</AppBar>
  <main className="px-page py-6">…</main>
  <ActionBar><Button size="xl" className="w-full">다음</Button></ActionBar>
</div>
```

- 높이는 `min-h-screen`(100vh)이 아닌 `min-h-dvh`로 지정(100vh는 주소창이 보일 때 화면보다 커서 버튼이 가려지거나 불필요한 스크롤이 생김)
- Layout과 그 바깥 요소에 `overflow-hidden` · `overflow-x-hidden` 사용 **금지**(내용이 긴 화면에서 버튼이 붙지 않고 맨 끝까지 내려야 보임)
- 가로 넘침은 `overflow-x-clip`으로 방지
- 결과 화면(`Result layout="screen"`)도 같은 Layout에 배치
- 모달은 `mobile="fullscreen"`이면 `DialogFooter`가 화면 맨 아래에 붙음
- 화면 키보드가 올라왔을 때의 버튼 위치
  1. 기본: 키보드 바로 위에 붙음
  2. 남는 화면이 좁은 경우: 본문 끝에 놓임

## 경계선

위아래에 붙는 영역의 선은 **그 뒤에 가려진 내용이 있을 때만** 보입니다. 내용이 짧으면 나눌 것이 없으므로 선도 없습니다.

| 위치 | 선이 보이는 조건 |
|---|---|
| `app-bar` 아래 | 내용이 App Bar 뒤로 올라갔을 때 |
| `action-bar` 위 | 아래에 더 볼 내용이 남아 있을 때 |
| `bottom-sheet` · `side-panel`의 아래 버튼 위 | Bottom Sheet · Side Panel 본문이 더 남아 있을 때 |

- PC 헤더와 업무 화면처럼 항상 나눠야 하는 곳은 `<AppBar divider="always">` 사용
- 하단 버튼은 짧은 화면에서 선이 없고, 내용이 길 때만 그림자나 옅은 선으로 구분
- `scroll-edge` 항목이 스크롤 위치를 재서 `data-covered`를 붙임
  - App Bar는 본문 바로 앞, 하단 버튼은 본문 바로 뒤의 형제로 배치
  - 스크립트가 실행되기 전에는 선 없음
- App Bar와 하단 버튼의 배경은 화면과 같은 `bg`
  - 화면 배경을 다른 색으로 바꿨으면 App Bar와 하단 버튼에도 같은 배경 클래스 지정
- `app-bar`와 `action-bar`를 설치하면 페이지 스크롤에 `scroll-padding`도 함께 적용(키보드로 화면이 짧아져도 입력 칸이 고정 영역 뒤에 숨지 않음)
  - 본문만 따로 스크롤되는 컨테이너를 쓰면 그 컨테이너에 `scroll-pt-16 scroll-pb-30` 직접 지정

## App Bar

- 제목은 **가운데**에 배치
- 가입 · 본인 확인처럼 한 화면에서 하나씩 묻는 흐름은 **App Bar에 제목 배치 금지**
  - 뒤로 가기만 두고, 묻는 말은 본문의 큰 제목(`h1`)으로 표시
  - 단계는 바로 아래에 `ProgressSteps`로 배치
- 좌우 칸의 폭이 같아 왼쪽 버튼 하나, 오른쪽 버튼 둘이어도 제목은 가운데 유지
- 제목이 길면 버튼을 뺀 자리에서 말줄임
- 오른쪽에 아이콘 버튼을 셋 넘게 배치 **금지**
- PC 사이트 헤더는 제목 대신 `AppBarNav` 배치(로고 옆에서 메뉴가 이어짐)
  - 좁은 화면에서는 로고, 메뉴 버튼, 아이콘 버튼 하나 둘만 남기고, 로그인 같은 텍스트 버튼은 메뉴 안에 배치
- 높이 3.5rem, 화면 위에 고정(`sticky top-0`, `z-10`), 그림자 없음
- 경계선은 위의 「경계선」 절 기준
- 뒤로 가기는 `AppBarLeading` 안의 `AppBarBack`, 제목은 `AppBarTitle`, 오른쪽 버튼은 `AppBarActions` 안의 `AppBarAction` 사용
- 아이콘 버튼의 터치 영역은 48px(`AppBarAction`)
- `AppBarAction` · `AppBarBack`은 `label` **필수**

## Footer

- 순서: 고객센터 입구, 약관 · 정책 링크, 사업자 정보, 통신판매중개 고지 같은 안내 글, 저작권
- 옅은 회색 면에 두고, 사업자 정보는 항목 이름과 값을 나란히 놓고, 개인정보 처리방침은 진하게 표시
- **법정 표기**: 항목과 근거 조문, 확인하지 못한 부분은 [compliance.md](../compliance.md) 3절이 정본
  - 컴포넌트는 자리만 만들고, 항목 이름과 값, 링크 주소는 프로젝트에서 전달
  - 넣을 것: 상호, 대표자, 주소, 전화번호, 전자우편주소, 사업자등록번호, 호스팅 제공자, 통신판매업 신고번호, 공정거래위원회 사업자 정보 공개 페이지 링크
  - 링크 하나로 대신할 수 있는 것은 이용약관뿐
  - 「개인정보 처리방침」은 이 이름 그대로 쓰고 `FooterLink strong`으로 색과 굵기 구분
- 사업자 정보는 **넓은 화면에서 항상 펼침**
  - 접기는 좁은 화면에서만 **가능**
  - 처음 상태는 펼침
  - 좁은 화면에서 상호 · 주소 · 연락처까지 접어도 되는지는 조문에 분명하지 않음 `[확인 필요]`
- **인트로 · 로그인 · 결제 · 가입 · 주문 내역 화면에는 Footer 배치 금지**
- Footer는 홈, 목록, PC 사이트에 배치
  - 앱에서는 홈 맨 아래와 설정 · 마이에서 사업자 정보와 약관을 볼 수 있게 함
- 사업자 정보를 표시해야 하는 자리는 [compliance.md](../compliance.md) 3절 기준

## Side Nav

- 그룹 제목, 접는 그룹, 현재 항목의 면 표시로 구성하고 밝은 배경 사용
- 폭 15rem(`w-60`), Side Panel 안에서는 `className="w-full"` 지정
- 넓은 화면에서는 서비스 이름을 App Bar 왼쪽에 두고, 메뉴를 담은 `aside`를 App Bar 아래에 고정(`sticky top-14`, 높이는 App Bar를 뺀 만큼)
- 고정하지 않으면 본문이 길 때 메뉴가 함께 올라가 사라짐
- 현재 화면은 옅은 면 + 왼쪽 2px 선 + 라벨 굵기로 표시
- 이름이 길면 말줄임하지 않고 줄바꿈
- 제목이 없는 묶음도 `SideNavGroup` 안에 배치
- 아이콘은 그룹 안 모든 항목에 넣거나 모두 제외(섞으면 글자 시작 위치가 어긋남)
- 접는 그룹(`collapsible`)은 현재 화면이 들어 있으면 펼쳐 두기
- 알림 수는 `SideNavCount`에 `label`(「읽지 않은 알림 3개」)을 함께 전달

## Side Panel

- 넓은 화면에서 목록을 두고 상세를 여는 자리에 사용
- Radix Dialog 위에 만든 모달
- 뒤 화면을 계속 조작해야 하면 Side Panel이 아니라 화면 안에 펼친 영역 사용
- 폭 24rem(`w-96`), 패널이 열리는 영역보다 넓어지지 않음
- 좁은 화면에서는 Bottom Sheet 우선 고려
- 왼쪽 메뉴로 쓰는 Side Panel의 폭은 `w-72`
- 닫는 방법: Esc, 바깥 누르기, 닫기 버튼(`closeLabel`)
- 드래그해서 닫는 기능 없음
- 가장자리에서 0.25초 동안 들어오고 같은 시간에 나감
- 「동작 줄이기」를 켜면 움직임 없이 표시
- 제목(`SidePanelTitle`) **필수**

## Breadcrumb

- 메뉴가 두 단계 이하면 생략 **가능**
- 마지막 항목은 `BreadcrumbPage`(누르지 않는 글자, `aria-current="page"`) 사용
- 구분 화살표는 `BreadcrumbList`가 자동으로 추가함
- 단계가 많으면 다음 줄로 넘기고, 한 항목이 길면 12rem에서 말줄임
- 4단계 안팎으로 구성
