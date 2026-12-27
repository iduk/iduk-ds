// @iduk-ds card v0.3.0
import * as React from "react"

import { cn } from "@/lib/ds"

/*
 * 카드. 구성 요소 이름은 shadcn card 와 같고 윤곽이 다르다. 요소 간격 12px(gap-stack), 그림자는 쓰지 않는다.
 *   line(기본) 상단선. 상자로 감싸지 않고 위쪽 2px 선(fg)으로 묶음의 시작을 알린다. 좌우 여백이 없어 표 · 폼과 왼쪽 끝이 맞는다
 *   box        상자. 면 surface + 테두리 border + 안쪽 여백 16px(p-card) + rounded-xl. 카드 전체를 누르거나 회색 바탕 위에 놓을 때 쓴다
 *   muted      옅은 회색 면. 테두리 없이 안쪽 여백 16px. 읽기만 하는 요약이나 꼭 봐야 할 값(만료일, 결제 금액)을 묶어 눈에 띄게 한다
 * 제목은 text-title-3, 설명은 text-body-sm + fg-tertiary. 문구를 갖지 않는다.
 * 카드 전체를 누르는 카드는 링크(a)나 button 을 카드 안의 제목에 두고 after:absolute after:inset-0 으로 넓힌다. div 에 onClick 만 달지 않는다.
 */
function Card({ className, variant = "line", ...props }: React.ComponentProps<"div"> & { variant?: "line" | "box" | "muted" }) {
  return (
    <div
      data-slot="card"
      data-variant={variant}
      className={cn(
        "group/card relative flex flex-col gap-stack text-fg",
        "data-[variant=line]:border-t-2 data-[variant=line]:border-fg data-[variant=line]:pt-3.5",
        "data-[variant=box]:rounded-xl data-[variant=box]:border data-[variant=box]:border-border data-[variant=box]:bg-surface data-[variant=box]:py-card",
        "data-[variant=muted]:rounded-xl data-[variant=muted]:bg-surface-subtle data-[variant=muted]:py-card",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 group-data-[variant=box]/card:px-card group-data-[variant=muted]/card:px-card has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-card",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-title" className={cn("text-title-3 text-fg", className)} {...props} />
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-description" className={cn("text-body-sm text-fg-tertiary", className)} {...props} />
}

/* 제목 줄 오른쪽 요소. 제목 줄 높이(28px)의 가운데에 맞춘다 */
function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-action" className={cn("col-start-2 row-span-2 row-start-1 flex min-h-7 items-center self-start justify-self-end", className)} {...props} />
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("group-data-[variant=box]/card:px-card group-data-[variant=muted]/card:px-card", className)} {...props} />
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-footer" className={cn("flex items-center group-data-[variant=box]/card:px-card group-data-[variant=muted]/card:px-card [.border-t]:pt-card", className)} {...props} />
}

export { Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent }
