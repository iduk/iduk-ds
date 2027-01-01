// @iduk-ds list-row v0.1.2
import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/ds"

/*
 * 목록 행. 설정 · 거래 내역 · 결제 수단처럼 「왼쪽 요소 · 본문 · 오른쪽 요소」 3칸으로 나뉘는 한 줄.
 * - 높이는 최소 56px, 좌우 여백 16px. 행 사이는 옅은 구분선이고 마지막 행에는 없다. 카드로 감싸지 않아도 목록으로 읽힌다.
 * - 눌리는 행(asChild 로 a · button)은 마우스 올림 · 눌림에서 면 색(surface-hover · pressed)만 바뀐다. 크기는 바뀌지 않는다.
 * - ListRowContent 의 첫 줄은 제목(font-label), 둘째 줄은 설명(fg-tertiary). 오른쪽 값은 숫자 폭을 맞춘다(tabular-nums).
 * - 오른쪽 값이 길면 줄의 3/5 까지만 차지하고 띄어쓰기에서 줄을 바꾼다. 이름이 값에 밀려 사라지지 않는다. 금액은 줄을 바꾸지 않는다.
 * - 로딩 중에는 Skeleton 을 같은 칸 구조로 놓는다. 문구를 갖지 않는다.
 */
function List({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="list" className={cn("flex w-full flex-col", className)} {...props} />
}

function ListItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="list-item" className={cn("border-b border-border last:border-b-0", className)} {...props} />
}

function ListRow({ className, asChild = false, ...props }: React.ComponentProps<"div"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "div"
  return (
    <Comp
      data-slot="list-row"
      className={cn(
        "flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left text-fg motion-safe:transition-colors",
        "[a&,button&]:cursor-pointer [a&,button&]:hover:bg-surface-hover [a&,button&]:active:bg-surface-pressed [a&,button&]:focus-visible:outline-offset-[-2px]",
        "[button&]:disabled:pointer-events-none [button&]:disabled:text-fg-disabled",
        className
      )}
      {...props}
    />
  )
}

function ListRowLeading({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="list-row-leading" className={cn("flex shrink-0 items-center text-fg-secondary [&_svg:not([class*='size-'])]:size-5", className)} {...props} />
}

function ListRowContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="list-row-content" className={cn("flex min-w-0 flex-1 flex-col gap-0.5", className)} {...props} />
}

function ListRowTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="list-row-title" className={cn("truncate text-body font-label text-fg", className)} {...props} />
}

function ListRowDescription({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="list-row-description" className={cn("truncate text-body-sm text-fg-tertiary", className)} {...props} />
}

function ListRowTrailing({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="list-row-trailing" className={cn("flex max-w-3/5 shrink-0 items-center justify-end gap-2 text-right text-body-sm text-fg-secondary tabular-nums has-[button,[role=button],input]:max-w-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5 [&_svg]:text-fg-tertiary", className)} {...props} />
}

export { List, ListItem, ListRow, ListRowLeading, ListRowContent, ListRowTitle, ListRowDescription, ListRowTrailing }
