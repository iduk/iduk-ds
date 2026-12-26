// @iduk-ds app-bar v0.3.0
"use client"

import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/ds"
import { ChevronLeftIcon } from "@/lib/ds-icons"
import { useScrollEdge } from "@/lib/ds-scroll-edge"
import { Button } from "@/components/ui/button"

/*
 * 상단 바. 화면 맨 위 한 줄이다. 휴대폰 앱 화면과 PC 사이트 헤더를 같은 컴포넌트로 만든다.
 * 구성: 왼쪽(AppBarLeading: 뒤로 · 닫기 · 메뉴 · 로고) · 가운데(AppBarTitle 또는 AppBarNav) · 오른쪽(AppBarActions).
 *   제목은 가운데에 놓는다. 왼쪽과 오른쪽 칸이 같은 폭으로 나뉘어 버튼 수가 달라도 제목은 가운데에 남는다.
 *   제목이 길면 버튼 자리를 뺀 나머지에서 말줄임한다. 양쪽 칸은 버튼 폭보다 좁아지지 않는다.
 *   PC 사이트 헤더처럼 로고 옆에 메뉴가 이어지면 제목 대신 AppBarNav 를 둔다. 메뉴는 42rem(@2xl)부터 보이고, 그보다 좁으면 메뉴 버튼(AppBarAction)을 보인다.
 * 높이 3.5rem, 아이콘 버튼은 눌리는 면이 3rem이라, 좌우 여백을 0.25rem만 두어 아이콘이 가장자리에서 1rem 남짓 안쪽에 오게 한다. 위에 붙는다(sticky). 그림자는 쓰지 않는다. 상태 표시줄이 화면을 덮는 기기에서는 그 높이만큼 위 여백을 더한다.
 * 아래 경계선은 내용이 상단 바 뒤로 지나갈 때만 보인다. 맨 위에서는 없다. PC 헤더나 사이드 메뉴와 맞닿는 업무 화면처럼 늘 나눠야 하면 divider="always" 를 준다.
 *   바로 뒤 형제를 보고 판단하므로 본문 바로 앞에 둔다.
 * 포커스가 간 칸이 상단 바 뒤에 숨지 않게, 설치할 때 html 에 scroll-padding-top 을 함께 넣는다(registry.json 의 css).
 *   본문이 따로 스크롤되는 상자 안에 두면 그 상자에 className="scroll-pt-16" 을 직접 준다.
 * 전환 기준은 화면이 아니라 틀의 폭이다. 루트가 @container 라서 PC 속 휴대폰 미리보기 틀에서도 같은 코드가 맞는다.
 * 문구를 갖지 않는다. 아이콘만 있는 버튼(AppBarAction · AppBarBack)은 접근 가능한 이름(label)이 필수다.
 * 제목은 h1 이다. 화면 안에 따로 큰 제목이 있으면 asChild 로 p 를 넘긴다.
 */
function AppBar({
  className,
  divider = "scroll",
  ref,
  ...props
}: React.ComponentProps<"header"> & {
  /** 아래 경계선. scroll 은 내용이 뒤로 지나갈 때만, always 는 늘 보인다 */
  divider?: "scroll" | "always"
}) {
  const edge = useScrollEdge("top", ref)
  return (
    <header
      ref={edge.ref}
      data-slot="app-bar"
      data-covered={divider === "always" || edge.covered || undefined}
      className={cn(
        "@container sticky top-0 z-10 grid h-[calc(--spacing(14)+var(--ds-safe-top,0px))] w-full grid-cols-[minmax(max-content,1fr)_minmax(0,auto)_minmax(max-content,1fr)] items-center gap-1 border-b border-transparent bg-bg px-1 pt-[var(--ds-safe-top,0px)] text-fg motion-safe:transition-[border-color] data-covered:border-border in-data-ds-short:static",
        // 가운데에 메뉴가 있으면 로고(왼쪽) 옆에서 이어지게 가운데 칸을 늘린다
        "has-data-[slot=app-bar-nav]:grid-cols-[auto_1fr_auto]",
        className
      )}
      {...props}
    />
  )
}

function AppBarLeading({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="app-bar-leading" className={cn("col-start-1 row-start-1 flex min-w-0 items-center justify-self-start", className)} {...props} />
}

function AppBarTitle({ className, asChild = false, ...props }: React.ComponentProps<"h1"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "h1"
  return <Comp data-slot="app-bar-title" className={cn("col-start-2 row-start-1 min-w-0 truncate text-center text-title-3 text-fg", className)} {...props} />
}

/* PC 헤더의 메뉴. 42rem(@2xl) 아래에서는 숨긴다. 그 폭에서는 메뉴 버튼과 옆 패널(side-panel)을 쓴다 */
function AppBarNav({ className, ...props }: React.ComponentProps<"nav">) {
  return <nav data-slot="app-bar-nav" className={cn("col-start-2 row-start-1 hidden items-center gap-1 justify-self-start @2xl:flex", className)} {...props} />
}

function AppBarNavLink({ className, asChild = false, ...props }: React.ComponentProps<"a"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "a"
  return (
    <Comp
      data-slot="app-bar-nav-link"
      className={cn(
        "inline-flex h-control-lg items-center rounded-control px-3 text-body-sm font-label whitespace-nowrap text-fg-secondary motion-safe:transition-colors",
        "hover:bg-surface-hover hover:text-fg active:bg-surface-pressed aria-[current=page]:font-title aria-[current=page]:text-fg",
        className
      )}
      {...props}
    />
  )
}

function AppBarActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="app-bar-actions" className={cn("col-start-3 row-start-1 flex min-w-0 items-center justify-self-end", className)} {...props} />
}

/* 로고 · 서비스 이름처럼 눌러서 처음 화면으로 가는 글자나 그림. 눌리는 면 안쪽 여백을 가져 아이콘 버튼과 왼쪽 선이 맞는다 */
function AppBarBrand({ className, asChild = false, ...props }: React.ComponentProps<"a"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "a"
  return <Comp data-slot="app-bar-brand" className={cn("inline-flex h-control-xl items-center gap-2 rounded-control px-3 text-title-3 whitespace-nowrap text-fg", className)} {...props} />
}

type AppBarActionProps = Omit<React.ComponentProps<typeof Button>, "aria-label" | "size" | "variant"> & {
  /** 접근 가능한 이름. 아이콘만 있어 필수다 */
  label: string
}

/* 아이콘 버튼. 눌리는 면 3rem(48px). 링크는 asChild 로 a 를 넘긴다. 글자 버튼(완료 · 저장)은 Button variant="ghost" size="sm"을 직접 쓴다 */
function AppBarAction({ label, className, asChild, ...props }: AppBarActionProps) {
  return <Button data-slot="app-bar-action" variant="ghost" size="icon-xl" asChild={asChild} type={asChild ? undefined : "button"} aria-label={label} className={cn("text-fg", className)} {...props} />
}

/* 뒤로 가기. 이름은 「뒤로」처럼 프로젝트에서 정한다 */
function AppBarBack({ label, children, ...props }: AppBarActionProps) {
  return (
    <AppBarAction data-slot="app-bar-back" label={label} {...props}>
      {children ?? <ChevronLeftIcon />}
    </AppBarAction>
  )
}

export { AppBar, AppBarAction, AppBarActions, AppBarBack, AppBarBrand, AppBarLeading, AppBarNav, AppBarNavLink, AppBarTitle }
