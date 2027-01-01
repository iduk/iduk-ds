// @iduk-ds select v0.3.2
"use client"

import * as React from "react"
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "@/lib/ds-icons"
import { Select as SelectPrimitive } from "radix-ui"

import { cn } from "@/lib/ds"

/*
 * shadcn select 와 같은 구조. 트리거는 입력(input.tsx)과 같은 높이 · 테두리 · 글자 규칙을 쓴다.
 * 목록의 선택 표시는 회색 체크(fg)다. 브랜드 색은 주요 버튼에만 쓴다.
 */
function Select({ ...props }: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />
}

function SelectGroup({ ...props }: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />
}

function SelectValue({ ...props }: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & { size?: "sm" | "default" }) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        "flex w-fit max-w-full min-w-0 items-center justify-between gap-2 rounded-control border border-border-control bg-surface px-control-pad-md py-2 text-fg whitespace-nowrap outline-none motion-safe:transition-colors",
        "text-body md:pointer-fine:text-body-sm",
        "focus-visible:not-data-press-focus:border-fg focus-visible:not-data-press-focus:ring-1 focus-visible:not-data-press-focus:ring-fg data-[state=open]:border-fg data-[state=open]:ring-1 data-[state=open]:ring-fg",
        "aria-invalid:border-danger-fg aria-invalid:focus-visible:ring-1 aria-invalid:focus-visible:ring-danger-fg",
        "disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-fg-disabled",
        "data-[placeholder]:text-fg-tertiary data-[size=default]:h-control-md data-[size=sm]:h-control-sm",
        // 고른 값이 길면 말줄임한다. 아이콘이 든 값은 아이콘과 글자를 나란히 놓는다
        "*:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:truncate *:data-[slot=select-value]:has-[svg]:flex *:data-[slot=select-value]:has-[svg]:items-center *:data-[slot=select-value]:has-[svg]:gap-2",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-fg-tertiary",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon className="size-4" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  position,
  align = "center",
  container,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content> & {
  /** 그릴 곳(어두운 틀 · 미리보기 안에 띄울 때). 기본은 body. 주면 목록이 트리거 아래에 붙는 popper 로 열린다 */
  container?: HTMLElement | null
}) {
  // item-aligned 는 선택한 값을 트리거 위에 겹쳐 화면(viewport) 좌표로 계산한다.
  // container 가 contain · transform 으로 좌표의 기준이 되면 어긋나서 목록이 틀 밖으로 밀려나므로 popper 로 연다.
  position ??= container ? "popper" : "item-aligned"
  return (
    <SelectPrimitive.Portal container={container}>
      <SelectPrimitive.Content
        data-slot="select-content"
        className={cn(
          "relative z-50 max-h-(--radix-select-content-available-height) min-w-[8rem] origin-(--radix-select-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md border border-border bg-surface text-fg shadow-md",
          "data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
          "motion-safe:data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 motion-safe:data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
          position === "popper" &&
            "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1",
          className
        )}
        position={position}
        align={align}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport
          className={cn(
            "p-1",
            position === "popper" &&
              "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)] scroll-my-1"
          )}
        >
          {children}
        </SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn("px-2 py-1.5 text-caption text-fg-tertiary", className)}
      {...props}
    />
  )
}

/*
 * description(이름 아래 한 줄)과 trailing(오른쪽 가격 · 남은 수량)을 주면 두 줄 항목이 된다. 트리거에는 이름만 보인다.
 * 비교가 핵심이고 항목이 적으면 Select 대신 RadioGroupCard layout="row" 를 쓴다(닫힌 목록은 비교할 수 없다).
 */
function SelectItem({
  className,
  children,
  description,
  trailing,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item> & { description?: React.ReactNode; trailing?: React.ReactNode }) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-body-sm text-fg outline-hidden select-none",
        "focus:bg-surface-hover data-[disabled]:pointer-events-none data-[disabled]:text-fg-disabled",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-fg-tertiary",
        !description && !trailing && "*:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
        className
      )}
      {...props}
    >
      <span data-slot="select-item-indicator" className="absolute right-2 flex size-3.5 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <CheckIcon className="size-4 text-fg" />
        </SelectPrimitive.ItemIndicator>
      </span>
      {description || trailing ? (
        <>
          <span className="flex min-w-0 flex-1 flex-col">
            <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
            {description ? <span data-slot="select-item-description" className="text-caption text-fg-tertiary">{description}</span> : null}
          </span>
          {trailing ? <span data-slot="select-item-trailing" className="shrink-0 pl-3 text-body-sm font-title tabular-nums">{trailing}</span> : null}
        </>
      ) : (
        <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      )}
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("pointer-events-none -mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function SelectScrollUpButton({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
  return (
    <SelectPrimitive.ScrollUpButton
      data-slot="select-scroll-up-button"
      className={cn("flex cursor-default items-center justify-center py-1", className)}
      {...props}
    >
      <ChevronUpIcon className="size-4" />
    </SelectPrimitive.ScrollUpButton>
  )
}

function SelectScrollDownButton({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
  return (
    <SelectPrimitive.ScrollDownButton
      data-slot="select-scroll-down-button"
      className={cn("flex cursor-default items-center justify-center py-1", className)}
      {...props}
    >
      <ChevronDownIcon className="size-4" />
    </SelectPrimitive.ScrollDownButton>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
