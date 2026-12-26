// @iduk-ds summary-button v0.1.2
import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/ds"

/*
 * 조건 요약 버튼(shadcn 에 없는 컴포넌트). 빈 입력칸 대신 지금 값을 보여 주고, 누르면 선택 창(Popover · Dialog)을 연다.
 * - 값은 처음부터 기본값으로 채운다. 아무것도 안 정해도 결과를 볼 수 있다.
 * - label 은 화면에 안 보이는 이름이다(「날짜」). 스크린 리더는 「날짜 12.22~23」으로 읽는다.
 * - Popover 를 열면 data-state="open" 테두리가 진해진다. PopoverTrigger asChild 로 감싸 쓴다.
 * - 여러 개는 SummaryGroup 으로 둔다. 좁은 화면(sm 미만)은 위아래로 쌓고, 그 이상은 나란히 둔다. 문구를 갖지 않는다.
 */
function SummaryGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="summary-group" className={cn("grid w-full grid-flow-row gap-2 sm:auto-cols-fr sm:grid-flow-col", className)} {...props} />
}

function SummaryButton({
  className,
  asChild = false,
  label,
  icon,
  children,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean; label?: string; icon?: React.ReactNode }) {
  const Comp = asChild ? Slot.Root : "button"
  return (
    <Comp
      type={asChild ? undefined : "button"}
      data-slot="summary-button"
      className={cn(
        "inline-flex h-control-xl min-w-0 items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-surface px-control-pad-md text-body-sm font-title text-fg motion-safe:transition-colors",
        "hover:bg-surface-hover active:bg-surface-pressed",
        "data-[state=open]:border-selected data-[state=open]:ring-1 data-[state=open]:ring-selected data-[state=open]:ring-inset",
        "disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-fg-disabled",
        "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
        className
      )}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {icon}
          {label ? <span className="sr-only">{label}</span> : null}
          <span className="truncate">{children}</span>
        </>
      )}
    </Comp>
  )
}

export { SummaryGroup, SummaryButton }
