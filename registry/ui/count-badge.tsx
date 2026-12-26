// @iduk-ds count-badge v0.1.0
import * as React from "react"

import { cn } from "@/lib/ds"

/*
 * 알림 배지. 읽지 않은 것이 있다는 점, 또는 몇 개인지 알리는 숫자(Badge 는 상태 · 분류를 글자로 보여 주는 표시다).
 * - 아이콘에 얹을 때는 CountBadgeAnchor 로 아이콘을 감싸고 그 안에 둔다. 아이콘의 오른쪽 위 모서리에 걸친다.
 *   목록의 줄 끝이나 메뉴 이름 옆에는 감싸지 않고 그대로 둔다.
 * - 한 자리는 원, 두 자리부터 알약으로 길어진다. max(기본 99)를 넘으면 「99+」. count 가 0 이면 그리지 않는다.
 * - 색은 danger-solid 이고 브랜드 입력이 바꾸지 않는다.
 * - 이름: 버튼 안에 얹으면 버튼의 aria-label 에 개수까지 쓴다(「알림, 읽지 않은 알림 3개」). 목록처럼 따로 놓이면 label 을 준다.
 *   점(dot)은 label 이 없으면 스크린 리더에 읽히지 않는다. 문구를 갖지 않는다.
 */
type CountBadgeProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** 스크린 리더가 숫자 대신 읽을 문장. 버튼 안에 얹고 버튼 이름에 개수를 썼으면 주지 않는다 */
  label?: string
} & (
    | { /** 개수. 0 이하면 그리지 않는다 */ count: number; /** 이 수를 넘으면 「99+」처럼 줄인다 */ max?: number; dot?: false }
    | { /** 개수 없이 점만 */ dot: true; count?: undefined; max?: undefined }
  )

function CountBadge({ className, label, count, max = 99, dot, ...props }: CountBadgeProps) {
  if (!dot && !(Number(count) > 0)) return null
  return (
    <span
      data-slot="count-badge"
      data-dot={dot ? "" : undefined}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-danger-solid",
        dot ? "size-2" : "h-4.5 min-w-4.5 px-1 text-[0.6875rem] leading-none font-label whitespace-nowrap text-danger-on-solid tabular-nums",
        // 얹은 자리: 배지의 가운데를 아이콘 모서리에 맞춘다. 자릿수가 늘면 양쪽으로 길어져 화면 끝에서 잘리지 않는다
        "in-data-[slot=count-badge-anchor]:pointer-events-none in-data-[slot=count-badge-anchor]:absolute",
        dot
          ? "in-data-[slot=count-badge-anchor]:-top-0.5 in-data-[slot=count-badge-anchor]:left-full in-data-[slot=count-badge-anchor]:-translate-x-1/2"
          : "in-data-[slot=count-badge-anchor]:-top-2 in-data-[slot=count-badge-anchor]:left-[calc(100%+0.125rem)] in-data-[slot=count-badge-anchor]:-translate-x-1/2",
        className
      )}
      {...props}
    >
      {dot ? null : <span aria-hidden={label ? true : undefined}>{Number(count) > max ? `${max}+` : count}</span>}
      {label ? <span className="sr-only">{label}</span> : null}
    </span>
  )
}

/* 배지를 얹을 아이콘 · 아바타를 감싼다. 자리의 크기는 바뀌지 않는다 */
function CountBadgeAnchor({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="count-badge-anchor" className={cn("relative inline-flex shrink-0", className)} {...props} />
}

export { CountBadge, CountBadgeAnchor }
