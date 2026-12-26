// @iduk-ds input v0.1.3
import * as React from "react"

import { cn } from "@/lib/ds"

/*
 * 입력 글자는 모바일 16px(body), md 이상 14px(body-sm). iOS Safari 는 16px 미만 입력칸에 포커스가 가면 화면을 확대한다.
 * 테두리 border-control(바탕 대비 3:1), 포커스 fg 색 2px 테두리, 오류 danger-fg 테두리,
 * 읽기 전용 surface-subtle, 비활성 surface-muted · border.
 * 빈 칸에는 힌트(placeholder)를 기본으로 둔다. 항목별 문구는 guide/components/form.md 「입력 힌트」. 라벨을 대신하지 않는다.
 */
const inputBase = [
  "w-full min-w-0 rounded-control border border-border-control bg-surface text-fg outline-none motion-safe:transition-colors",
  "text-body md:pointer-fine:text-body-sm placeholder:text-fg-tertiary",
  "selection:bg-brand-primary selection:text-brand-on-primary",
  "focus-visible:border-fg focus-visible:ring-1 focus-visible:ring-fg",
  "aria-invalid:border-danger-fg aria-invalid:focus-visible:ring-danger-fg",
  "read-only:not-disabled:bg-surface-subtle",
  "disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-fg-disabled disabled:placeholder:text-fg-disabled",
].join(" ")

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        inputBase,
        "h-control-md px-control-pad-md py-1",
        "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-body-sm file:font-label file:text-fg",
        className
      )}
      {...props}
    />
  )
}

export { Input, inputBase }
