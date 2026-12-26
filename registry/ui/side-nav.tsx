// @iduk-ds side-nav v0.1.0
"use client"

import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/ds"
import { ChevronDownIcon } from "@/lib/ds-icons"

/*
 * 사이드 메뉴. 업무 화면 왼쪽에 세로로 놓는 메뉴다. 폭 15rem(w-60).
 * 구성: SideNav(nav, aria-label 필수) > SideNavGroup(제목 + 목록) > SideNavItem(링크). 항목 끝에는 알림 수(SideNavCount)를 둘 수 있다.
 *   그룹은 collapsible 이면 제목을 눌러 접고 편다(button + aria-expanded). 현재 화면이 든 그룹은 defaultOpen 으로 펼쳐 둔다.
 *   현재 화면은 current 로 알린다(aria-current="page"). 면(surface-muted) + 왼쪽 선 + 굵은 글자로 표시해 색만으로 알리지 않는다.
 *   지금 화면 표시에는 진한 면(selected)을 쓰지 않는다. 메뉴는 값을 고르는 것이 아니라 위치를 알리는 것이고, 진한 면은 화면을 무겁게 만든다.
 * 좁은 틀(56rem, @4xl 아래)에서는 화면에 고정해 두지 않고 옆 패널(side-panel) 안에 같은 메뉴를 넣어 상단 바의 메뉴 버튼으로 연다.
 *   패널 안에서는 폭을 채우도록 className="w-full" 을 준다.
 * 아이콘은 항목 안 children 에 놓는다(20px). 문구를 갖지 않는다.
 */
function SideNav({ className, ...props }: React.ComponentProps<"nav"> & { "aria-label": string }) {
  return <nav data-slot="side-nav" className={cn("flex w-60 max-w-full flex-col gap-4 text-fg", className)} {...props} />
}

const GROUP_LABEL = "px-3 text-caption font-label text-fg-tertiary"

function SideNavGroup({
  label,
  collapsible = false,
  defaultOpen = true,
  className,
  children,
}: {
  /** 그룹 제목. 없으면 제목 없이 목록만 그린다 */
  label?: React.ReactNode
  /** 제목을 눌러 접고 편다 */
  collapsible?: boolean
  /** 접을 수 있는 그룹의 처음 상태. 현재 화면이 든 그룹은 펼친다 */
  defaultOpen?: boolean
  className?: string
  children: React.ReactNode
}) {
  const id = React.useId()
  const [open, setOpen] = React.useState(defaultOpen)
  const canCollapse = collapsible && Boolean(label)
  return (
    <div data-slot="side-nav-group" className={cn("flex flex-col gap-1", className)}>
      {canCollapse ? (
        <button
          type="button"
          id={`${id}-label`}
          aria-expanded={open}
          aria-controls={`${id}-list`}
          onClick={() => setOpen((v) => !v)}
          className={cn(GROUP_LABEL, "flex min-h-8 items-center justify-between gap-2 rounded-control text-left hover:text-fg pointer-coarse:min-h-11")}
        >
          {label}
          <ChevronDownIcon aria-hidden className={cn("size-4 shrink-0 motion-safe:transition-transform", open && "rotate-180")} />
        </button>
      ) : label ? (
        <p id={`${id}-label`} className={cn(GROUP_LABEL, "flex min-h-8 items-center")}>
          {label}
        </p>
      ) : null}
      <ul id={`${id}-list`} aria-labelledby={label ? `${id}-label` : undefined} hidden={canCollapse && !open} className="flex flex-col gap-0.5 [&[hidden]]:hidden">
        {children}
      </ul>
    </div>
  )
}

/* 메뉴 한 줄(li). 제목이 없어도 SideNavGroup 안에 넣는다. 기본은 a 이고 라우터의 Link 는 asChild 로 넘긴다. 눌리는 높이는 40px, 터치 화면은 44px 부터이고 이름이 길면 줄을 바꾼다 */
function SideNavItem({
  current = false,
  asChild = false,
  className,
  ...props
}: React.ComponentProps<"a"> & { asChild?: boolean; /** 지금 보고 있는 화면 */ current?: boolean }) {
  const Comp = asChild ? Slot.Root : "a"
  return (
    <li data-slot="side-nav-item">
      <Comp
        aria-current={current ? "page" : undefined}
        className={cn(
          "group/side-item relative flex min-h-control-lg items-center gap-2.5 rounded-control px-3 py-2 text-body-sm text-fg-secondary motion-safe:transition-colors pointer-coarse:min-h-11",
          "hover:bg-surface-hover hover:text-fg active:bg-surface-pressed",
          "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5 [&_svg]:text-fg-tertiary",
          "aria-[current=page]:bg-surface-muted aria-[current=page]:font-label aria-[current=page]:text-fg aria-[current=page]:[&_svg]:text-fg",
          "aria-[current=page]:before:absolute aria-[current=page]:before:inset-y-2 aria-[current=page]:before:left-0 aria-[current=page]:before:w-0.5 aria-[current=page]:before:rounded-full aria-[current=page]:before:bg-selected",
          className
        )}
        {...props}
      />
    </li>
  )
}

/* 항목 오른쪽 알림 수. 숫자는 보이게만 두고 스크린 리더에는 label(「읽지 않은 알림 3개」)을 읽힌다 */
function SideNavCount({ label, className, children, ...props }: Omit<React.ComponentProps<"span">, "children"> & { label: string; children: React.ReactNode }) {
  return (
    <span
      data-slot="side-nav-count"
      className={cn("ml-auto inline-flex min-w-5 shrink-0 items-center justify-center rounded-full bg-surface-muted px-1.5 text-caption font-label text-fg tabular-nums group-aria-[current=page]/side-item:bg-surface", className)}
      {...props}
    >
      <span aria-hidden>{children}</span>
      <span className="sr-only">{label}</span>
    </span>
  )
}

export { SideNav, SideNavCount, SideNavGroup, SideNavItem }
