// @iduk-ds chip v0.4.1
"use client"

import * as React from "react"
import { XIcon } from "@/lib/ds-icons"

import { cn } from "@/lib/ds"
import { ScrollRow } from "@/components/ui/scroll-row"

/*
 * 칩. 필터 · 빠른 선택 · 입력한 값 한 덩어리를 알약 모양으로 보여 준다(Badge 는 누르지 않는 표시이고, 칩은 누르는 것).
 * - 기본 = 옅은 회색 면(surface-muted) + fg, 선택 = 메인색 면(brand-primary) + brand-on-primary 글자.
 * - 선택 여부는 selected(aria-pressed). onRemove 를 주면 오른쪽에 지우기(×)가 붙는다(removeLabel 이 접근 가능한 이름).
 * - 높이 32px(sm 28px), 글자 14px · font-label. 문구를 갖지 않는다.
 * - 글자가 줄 폭보다 길면 끝을 말줄임한다.
 * - 칩이 한 줄에 다 안 들어가면 ChipRow 로 감싼다. 줄바꿈하지 않고 옆으로 넘긴다(scroll-row). 칩은 줄어들지 않는다.
 */
type ChipProps = Omit<React.ComponentProps<"button">, "onClick"> & {
  selected?: boolean
  size?: "sm" | "md"
  onClick?: React.MouseEventHandler<HTMLButtonElement>
  onRemove?: () => void
  /** 지우기 버튼의 접근 가능한 이름. onRemove 와 함께 준다 */
  removeLabel?: string
}

const FACE = "bg-surface-muted text-fg hover:bg-surface-hover active:bg-surface-pressed aria-pressed:bg-brand-primary aria-pressed:text-brand-on-primary aria-pressed:hover:bg-brand-primary aria-pressed:active:bg-brand-primary"

/* 글자만 있으면 한 덩어리로 묶는다. 자리가 모자랄 때 끝을 말줄임하려면 글자를 감싼 요소가 있어야 한다 */
function label(children: React.ReactNode) {
  const parts = React.Children.toArray(children)
  return parts.length > 0 && parts.every((part) => typeof part === "string" || typeof part === "number") ? <span className="truncate">{children}</span> : children
}

function Chip({ className, selected, size = "md", onRemove, removeLabel, children, ...props }: ChipProps) {
  const height = size === "sm" ? "h-7 text-caption" : "h-8 text-body-sm"
  if (onRemove) {
    return (
      <span
        data-slot="chip"
        data-selected={selected || undefined}
        className={cn("inline-flex max-w-full shrink-0 items-center rounded-full font-label whitespace-nowrap", height, selected ? "bg-brand-primary text-brand-on-primary" : "bg-surface-muted text-fg", className)}
      >
        <span className="inline-flex min-w-0 items-center gap-1 pl-3 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.15em]">{label(children)}</span>
        <button
          type="button"
          aria-label={removeLabel}
          onClick={onRemove}
          className="relative ml-1 mr-1 inline-flex size-5 shrink-0 items-center justify-center rounded-full hover:bg-current/10 focus-visible:outline-offset-1 pointer-coarse:after:absolute pointer-coarse:after:-inset-3"
        >
          <XIcon aria-hidden className="size-3.5" />
        </button>
      </span>
    )
  }
  return (
    <button
      type="button"
      data-slot="chip"
      data-selected={selected || undefined}
      aria-pressed={selected}
      className={cn(
        "inline-flex max-w-full shrink-0 items-center justify-center gap-1 rounded-full px-3 font-label whitespace-nowrap motion-safe:transition-colors",
        "disabled:pointer-events-none disabled:text-fg-disabled",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.15em]",
        height,
        FACE,
        className
      )}
      {...props}
    >
      {label(children)}
    </button>
  )
}

/*
 * 칩 줄. 옆으로 넘기는 한 줄이다. 더 있는 쪽 끝이 흐려지고, 고른 칩이 가려져 있으면 보이는 자리로 옮긴다.
 * 키보드 표시(바깥 4px)가 줄 경계에서 잘리지 않게 사방 4px 여유를 둔다. 화면 가장자리까지 밀려면 -mx-4 px-4 처럼 화면 여백만큼 준다.
 * 묶음 이름은 role="group" aria-label 로 준다.
 */
function ChipRow({ className, ...props }: React.ComponentProps<"div">) {
  return <ScrollRow data-slot="chip-row" className={cn("-mx-1 -my-1 items-center gap-2 px-1 py-1", className)} {...props} />
}

export { Chip, ChipRow }
