// @iduk-ds split-picker v0.1.3
"use client"

import * as React from "react"
import { Tabs as TabsPrimitive } from "radix-ui"

import { cn } from "@/lib/ds"

/*
 * 두 칸 선택(shadcn 에 없는 컴포넌트). 왼쪽 상위 목록(대분류), 오른쪽 하위 목록(소분류).
 * - 긴 목록 하나를 끝까지 내리지 않게 한다. 좁은 화면은 Dialog mobile="fullscreen" 안에 둔다.
 * - 왼쪽은 세로 탭(위 · 아래 화살표로 이동), 오른쪽은 누름 상태(aria-pressed)를 가진 버튼이다.
 * - allLabel 을 주면 오른쪽 맨 위에 「전체」가 나오고 값은 상위 값이다.
 * - 이름은 데이터와 props 로 받는다. 문구를 갖지 않는다.
 */
type SplitPickerItem = { value: string; label: React.ReactNode }
type SplitPickerGroup = { value: string; label: React.ReactNode; items: SplitPickerItem[] }

type SplitPickerProps = Omit<React.ComponentProps<typeof TabsPrimitive.Root>, "value" | "defaultValue" | "onValueChange" | "orientation"> & {
  groups: SplitPickerGroup[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** 왼쪽 목록의 접근 가능한 이름 */
  groupsLabel: string
  allLabel?: React.ReactNode
}

function SplitPicker({ groups, value, defaultValue, onValueChange, groupsLabel, allLabel, className, ...props }: SplitPickerProps) {
  const [inner, setInner] = React.useState(defaultValue)
  const current = value ?? inner
  const [open, setOpen] = React.useState(
    () => groups.find((g) => g.value === current || g.items.some((i) => i.value === current))?.value ?? groups[0]?.value
  )

  const pick = (next: string) => {
    if (value === undefined) setInner(next)
    onValueChange?.(next)
  }

  const item = (entry: SplitPickerItem) => (
    <li key={entry.value}>
      <button
        type="button"
        aria-pressed={current === entry.value}
        onClick={() => pick(entry.value)}
        className={cn(
          "flex min-h-11 w-full items-center px-4 text-left text-body-sm text-fg",
          "hover:bg-surface-hover active:bg-surface-pressed focus-visible:-outline-offset-2",
          "aria-pressed:bg-selected aria-pressed:font-title aria-pressed:text-on-selected"
        )}
      >
        {entry.label}
      </button>
    </li>
  )

  return (
    <TabsPrimitive.Root
      data-slot="split-picker"
      orientation="vertical"
      value={open}
      onValueChange={setOpen}
      className={cn("flex h-80 w-full overflow-hidden rounded-lg border border-border bg-surface", className)}
      {...props}
    >
      <TabsPrimitive.List aria-label={groupsLabel} className="flex w-2/5 shrink-0 flex-col overflow-y-auto bg-surface-muted">
        {groups.map((group) => (
          <TabsPrimitive.Trigger
            key={group.value}
            value={group.value}
            className={cn(
              "flex min-h-11 w-full shrink-0 items-center px-4 text-left text-body-sm text-fg-secondary",
              "hover:text-fg focus-visible:-outline-offset-2",
              "data-[state=active]:bg-surface data-[state=active]:font-title data-[state=active]:text-fg"
            )}
          >
            {group.label}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
      {groups.map((group) => (
        <TabsPrimitive.Content key={group.value} value={group.value} className="min-w-0 flex-1 overflow-y-auto focus-visible:-outline-offset-2">
          <ul>
            {allLabel ? item({ value: group.value, label: allLabel }) : null}
            {group.items.map(item)}
          </ul>
        </TabsPrimitive.Content>
      ))}
    </TabsPrimitive.Root>
  )
}

export { SplitPicker }
export type { SplitPickerProps, SplitPickerGroup, SplitPickerItem }
