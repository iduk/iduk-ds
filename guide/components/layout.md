# 화면 틀: 상단 바 · 푸터 · 사이드 메뉴 · 옆 패널 · 브레드크럼

레지스트리 `app-bar` · `footer` · `side-nav` · `side-panel` · `breadcrumb`(`app-bar` · `side-panel` v0.3.0, `footer` v0.2.0, 나머지 v0.1.0). 화면의 위 · 아래 · 옆을 이루는 컴포넌트다.

## 설치

```bash
npx shadcn@latest add @iduk-ds/app-bar @iduk-ds/footer @iduk-ds/side-nav @iduk-ds/side-panel @iduk-ds/breadcrumb
```

필요한 것만 골라 받는다. 의존 항목(`@iduk-ds/cn` · `@iduk-ds/icons` · `@iduk-ds/button`, `radix-ui`)은 함께 설치된다.

## 어느 것을 쓰나

| 하려는 일 | 쓰는 것 |
|---|---|
| 앱 화면의 뒤로 가기 · 제목, PC 사이트의 로고 · 메뉴 | `app-bar` |
| 하단에 고정하는 합계 · 주요 버튼 | `action-bar`. 상단 바에는 주요 버튼을 두지 않는다 |
| 고객센터 · 약관 · 사업자 정보 | `footer` |
| 업무 화면의 왼쪽 메뉴 | `side-nav` |
| 한 화면 안에서 내용 전환 | `tabs`. 화면을 이동하는 메뉴가 아니다 |
| 넓은 화면에서 상세 · 편집 · 필터를 옆에 연다 | `side-panel` |
| 좁은 화면에서 선택 · 정렬 · 필터 | `bottom-sheet` |
| 결정을 묻는다 | `alert-dialog` |
| 업무 화면에서 지금 위치를 알린다 | `breadcrumb`. 휴대폰에서는 상단 바의 뒤로 가기를 쓴다 |

## 화면 전환 기준

화면(뷰포트) 폭이 아니라 **틀의 폭**(컨테이너 쿼리)으로 바꾼다. PC 안의 휴대폰 미리보기에서도 같은 코드가 맞아야 하기 때문이다.

| 기준 | 무엇이 바뀌나 |
|---|---|
| 42rem(`@2xl`) | 상단 바의 메뉴가 보인다. 푸터의 고객센터는 세 칸, 사업자 정보는 두 열로 놓이고 항상 펼친다 |
| 56rem(`@4xl`) | 사이드 메뉴를 화면 왼쪽에 고정해 둔다. 좁으면 상단 바의 메뉴 버튼으로 옆 패널에 연다 |

`app-bar` · `footer`는 루트가 `@container`다. 그래서 안쪽 `@2xl:`은 상단 바 · 푸터 자신의 폭을 잰다. 사이드 메뉴처럼 **화면 틀 전체의 폭**으로 정해야 하는 것은 틀에 이름 있는 컨테이너(`@container/shell`)를 두고 `@4xl/shell:`로 쓴다. 이름 없이 `@4xl:`을 상단 바 안에 쓰면 사이드 메뉴를 뺀 상단 바의 폭을 잰다.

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

`action-bar`는 화면 끝에 붙고, 그 안의 버튼은 끝에서 1rem 띄운다. 끝까지 채우면 홈 표시줄(아이폰 아래쪽의 가로 막대)과 겹치고, 화면을 쓸어 올리는 동작과 누르는 동작이 섞인다.

| 기기 | 버튼 아래 여백 |
|---|---|
| 홈 표시줄이 없거나 브라우저 도구 막대가 보일 때 | 1rem(좌우 여백과 같다) |
| 홈 표시줄이 화면을 덮을 때(앱 안 웹뷰, 홈 화면에 추가한 웹) | 1rem + 홈 표시줄 높이(아이폰 세로 화면은 34px이라 모두 50px) |

두 가지를 화면 쪽에서 맞춰야 한다. 컴포넌트가 대신할 수 없다.

**1. viewport에 `viewport-fit=cover`를 넣는다.** 없으면 아이폰에서 `env(safe-area-inset-*)`가 0이라 표시줄 높이를 더하지 못한다.

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content" />
```

**2. 화면 틀은 `flex min-h-dvh flex-col`이고 `action-bar`가 마지막 자식이다.** 틀에 높이가 없으면 내용이 짧은 화면에서 버튼이 내용 바로 아래, 화면 중간에 뜬다.

```tsx
<div className="flex min-h-dvh flex-col">
  <AppBar>…</AppBar>
  <main className="px-page py-6">…</main>
  <ActionBar><Button size="xl" className="w-full">다음</Button></ActionBar>
</div>
```

- 높이는 `min-h-screen`(100vh)이 아니라 `min-h-dvh`로 준다. 100vh는 주소창이 보일 때 화면보다 커서 버튼이 가려지거나 불필요한 스크롤이 생긴다.
- 틀과 그 바깥 요소에 `overflow-hidden` · `overflow-x-hidden`을 주지 않는다. 내용이 긴 화면에서 버튼이 붙지 않고 맨 끝까지 내려야 보인다. 가로 넘침은 `overflow-x-clip`으로 막는다.
- 결과 화면(`Result layout="screen"`)도 같은 틀에 둔다. 모달은 `mobile="fullscreen"`이면 `DialogFooter`가 화면 맨 아래에 붙는다.
- 화면 키보드가 올라오면 버튼은 키보드 바로 위에 붙는다. 남는 화면이 좁으면 본문 끝에 둔다.

## 경계선

위아래에 붙는 영역의 선은 **그 뒤에 가려진 내용이 있을 때만** 보인다. 내용이 짧으면 나눌 것이 없으므로 선도 없다.

| 자리 | 선이 보이는 때 |
|---|---|
| `app-bar` 아래 | 내용이 상단 바 뒤로 올라갔을 때 |
| `action-bar` 위 | 아래에 더 볼 내용이 남아 있을 때 |
| `bottom-sheet` · `side-panel`의 아래 버튼 위 | 시트 · 패널 본문이 더 남아 있을 때 |

- PC 헤더와 업무 화면처럼 늘 나눠야 하는 곳은 `<AppBar divider="always">`를 쓴다.
- 하단 버튼은 짧은 화면에서 선이 없고, 내용이 길 때만 그림자나 옅은 선으로 나눈다.
- `scroll-edge` 항목이 스크롤 위치를 재서 붙인다(`data-covered`). 상단 바는 본문 바로 앞, 하단 버튼은 본문 바로 뒤의 형제로 둔다. 스크립트가 실행되기 전에는 선이 없다.
- 바탕은 화면과 같은 `bg`다. 화면 바탕을 다른 색으로 바꿨으면 상단 바와 하단 버튼에도 같은 배경 클래스를 준다.
- `app-bar`와 `action-bar`를 설치하면 페이지 스크롤에 `scroll-padding`이 함께 들어간다. 키보드로 화면이 짧아져도 입력 칸이 고정 영역 뒤에 숨지 않는다. 본문만 따로 스크롤되는 상자를 쓰면 그 상자에 `scroll-pt-16 scroll-pb-30`을 직접 준다.

## 상단 바

- 제목은 **가운데**에 놓는다.
- 가입 · 본인 확인처럼 한 화면에서 하나씩 묻는 흐름은 **상단 바에 제목을 두지 않는다.** 뒤로 가기만 두고 묻는 말을 본문의 큰 제목(`h1`)으로 쓴다. 단계는 바로 아래에 `ProgressSteps` 막대로 둔다.
- 좌우 칸이 같은 폭이라 왼쪽 버튼 하나, 오른쪽 버튼 둘이어도 제목은 가운데에 있다. 제목이 길면 버튼을 뺀 자리에서 말줄임한다. 오른쪽에 아이콘 버튼을 셋 넘게 두지 않는다.
- PC 사이트 헤더는 제목 대신 `AppBarNav`를 둔다. 로고 옆에서 메뉴가 이어진다. 좁은 화면에서는 로고, 메뉴 버튼, 아이콘 버튼 하나 둘만 남기고 로그인 같은 글자 버튼은 메뉴 안에 둔다.
- 높이 3.5rem, 화면 위에 붙고(`sticky top-0`, `z-10`), 그림자는 쓰지 않는다. 경계선은 위의 「경계선」 절을 따른다.
- 뒤로 가기는 `AppBarLeading` 안의 `AppBarBack`, 제목은 `AppBarTitle`, 오른쪽 버튼은 `AppBarActions` 안의 `AppBarAction`이다.
- 아이콘 버튼은 눌리는 면이 48px(`icon-xl`)이다. `AppBarAction` · `AppBarBack`은 `label`이 필수다.

## 푸터

- 순서: 고객센터 입구, 약관 · 정책 링크, 사업자 정보, 통신판매중개 고지 같은 안내 글, 저작권. 옅은 회색 면에 두고, 사업자 정보는 항목 이름과 값을 나란히 놓고, 개인정보 처리방침은 진하게 쓴다.
- **법정 표기**: 항목과 근거 조문, 확인하지 못한 부분은 [compliance.md](../compliance.md) 3절이 정본이다. 컴포넌트는 자리만 만들고 항목 이름과 값, 링크 주소는 프로젝트에서 넘긴다.
  - 넣을 것: 상호, 대표자, 주소, 전화번호, 전자우편주소, 사업자등록번호, 호스팅 제공자, 통신판매업 신고번호, 공정거래위원회 사업자 정보 공개 페이지 링크.
  - 링크 하나로 대신할 수 있는 것은 이용약관뿐이다.
  - 「개인정보 처리방침」은 이 이름 그대로 쓰고 `FooterLink strong`으로 색과 굵기를 달리한다.
- 사업자 정보는 **넓은 화면에서 항상 펼친다.** 접기는 좁은 화면에서만 쓸 수 있다. 처음 상태는 펼침이고, 좁은 화면에서 상호 · 주소 · 연락처까지 접어도 되는지는 조문에 분명하지 않다 `[확인 필요]`.
- **결제 · 가입 · 주문 내역 화면에는 푸터를 두지 않는다.** 홈, 목록, PC 사이트에 둔다. 사업자 정보를 표시해야 하는 자리는 [compliance.md](../compliance.md) 3절을 따른다.

## 사이드 메뉴

- 그룹 제목, 접는 그룹, 지금 항목의 면 표시로 구성하고 바탕은 밝게 둔다.
- 폭 15rem(`w-60`). 옆 패널 안에서는 `className="w-full"`을 준다.
- 넓은 화면에서는 서비스 이름을 상단 바 왼쪽에 두고, 메뉴를 담은 `aside`를 상단 바 아래에 붙인다(`sticky top-14`, 높이는 상단 바를 뺀 만큼). 없으면 본문이 길 때 메뉴가 함께 올라가 사라진다.
- 지금 화면은 옅은 면 + 왼쪽 2px 선 + 라벨 굵기로 표시한다. 진한 면(`selected`)은 쓰지 않는다.
- 이름이 길면 말줄임하지 않고 줄을 바꾼다. 제목이 없는 묶음도 `SideNavGroup` 안에 넣는다.
- 아이콘은 그룹 안 모든 항목에 넣거나 모두 뺀다. 섞으면 글자 시작 위치가 어긋난다.
- 접는 그룹(`collapsible`)은 지금 화면이 들어 있으면 펼쳐 둔다.
- 알림 수는 `SideNavCount`에 `label`(「읽지 않은 알림 3개」)을 함께 넘긴다.

## 옆 패널

- 넓은 화면에서 목록을 두고 상세를 여는 자리에 쓴다.
- Radix Dialog 위에 만든 모달이다. 뒤 화면을 계속 만져야 하면 옆 패널이 아니라 화면 안에 펼친 영역을 쓴다.
- 폭 24rem(`w-96`), 틀보다 넓어지지 않는다. 좁은 화면에서는 하단 시트를 먼저 고려한다. 왼쪽 메뉴 패널은 `w-72`다.
- 닫는 방법은 Esc, 바깥 누르기, 닫기 버튼(`closeLabel`)이다. 끌어서 닫기는 없다.
- 가장자리에서 0.25초 들어오고 같은 시간에 나간다. 「동작 줄이기」를 켜면 움직임 없이 나타난다.
- 제목(`SidePanelTitle`)은 필수다.

## 브레드크럼

- 메뉴가 두 단계 이하면 넣지 않아도 된다.
- 마지막 항목은 `BreadcrumbPage`(누르지 않는 글자, `aria-current="page"`)다. 구분 화살표는 목록이 넣는다.
- 단계가 많으면 다음 줄로 넘기고, 한 항목이 길면 12rem에서 말줄임한다. 4단계 안팎으로 둔다.
