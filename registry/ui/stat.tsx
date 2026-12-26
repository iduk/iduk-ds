// @iduk-ds stat v0.1.0
import * as React from "react"

import { cn } from "@/lib/ds"

/*
 * 지표. 이름을 작게 위에, 값을 크게 아래에 둔다. 달라진 정도(StatDelta)와 설명(StatDescription)은 값 아래다.
 *   StatGroup layout="line"(기본)  상자 없이 세로선으로 나눈다. 휴대폰 화면 위쪽의 요약, 좁은 자리
 *   StatGroup layout="card"        지표마다 상자에 담는다. 넓은 업무 화면. 칸 수는 className 의 grid-cols-* 로 정한다
 * - 달라진 정도의 색(tone)은 방향이 아니라 뜻으로 고른다. 응답 시간처럼 줄어야 좋은 값은 줄었을 때 success 다. 좋고 나쁨이 없으면 neutral(기본).
 * - 색만으로 알리지 않는다. 화살표(direction)와 함께 「+12%」처럼 부호를 쓴다. 무엇과 비교했는지는 StatDescription 에 쓴다.
 * - 이름과 값은 dl · dt · dd 로 묶인다. Stat 은 StatGroup 안에 둔다. 문구를 갖지 않는다.
 */
function StatGroup({ className, layout = "line", ...props }: React.ComponentProps<"dl"> & { layout?: "line" | "card" }) {
  return (
    <dl
      data-slot="stat-group"
      data-layout={layout}
      className={cn("group/stat-group", layout === "line" ? "grid auto-cols-fr grid-flow-col divide-x divide-border" : "grid grid-cols-1 gap-3", className)}
      {...props}
    />
  )
}

function Stat({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="stat"
      className={cn(
        "flex min-w-0 flex-col gap-1",
        "group-data-[layout=line]/stat-group:px-4 group-data-[layout=line]/stat-group:first:pl-0 group-data-[layout=line]/stat-group:last:pr-0",
        "group-data-[layout=card]/stat-group:rounded-xl group-data-[layout=card]/stat-group:border group-data-[layout=card]/stat-group:border-border group-data-[layout=card]/stat-group:bg-surface group-data-[layout=card]/stat-group:p-card",
        className
      )}
      {...props}
    />
  )
}

function StatLabel({ className, ...props }: React.ComponentProps<"dt">) {
  return <dt data-slot="stat-label" className={cn("text-body-sm text-fg-secondary", className)} {...props} />
}

function StatValue({ className, ...props }: React.ComponentProps<"dd">) {
  return <dd data-slot="stat-value" className={cn("text-title-3 break-words text-fg tabular-nums sm:text-title-2", className)} {...props} />
}

const TONE = { neutral: "text-fg-secondary", success: "text-success-fg", danger: "text-danger-fg", info: "text-info-fg" }
const ARROW = { up: "M6 2.5 10.5 9.5h-9z", down: "M6 9.5 1.5 2.5h9z" }

function StatDelta({
  className,
  direction,
  tone = "neutral",
  children,
  ...props
}: React.ComponentProps<"dd"> & {
  /** 늘었으면 up, 줄었으면 down. 그대로면 주지 않는다 */
  direction?: "up" | "down"
  /** 좋아졌으면 success, 나빠졌으면 danger */
  tone?: keyof typeof TONE
}) {
  return (
    <dd data-slot="stat-delta" data-tone={tone} className={cn("inline-flex items-center gap-1 text-body-sm font-label tabular-nums", TONE[tone], className)} {...props}>
      {direction ? (
        <svg viewBox="0 0 12 12" fill="currentColor" aria-hidden className="size-[0.7em] shrink-0">
          <path d={ARROW[direction]} />
        </svg>
      ) : null}
      {children}
    </dd>
  )
}

function StatDescription({ className, ...props }: React.ComponentProps<"dd">) {
  return <dd data-slot="stat-description" className={cn("text-caption text-fg-tertiary", className)} {...props} />
}

export { Stat, StatDelta, StatDescription, StatGroup, StatLabel, StatValue }
