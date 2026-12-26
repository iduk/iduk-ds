// @iduk-ds media-card v0.2.0
import * as React from "react"

import { cn } from "@/lib/ds"

/*
 * 목록 카드(shadcn 에 없는 컴포넌트). 그림 · 분류 · 이름 · 정보 · 가격을 정해진 순서로 놓는다.
 *   horizontal(기본)  왼쪽 그림, 오른쪽에 분류 → 이름 → 부가 정보 · 평점 → 가격. 한 줄에 하나씩 읽는 목록
 *   vertical          위에 정사각형 그림, 아래에 분류 → 이름 → 가격 → 평점 → 배지. 두세 줄 격자나 옆으로 넘기는 줄
 * - 읽는 순서를 고정한다. 가격은 MediaCardAside 에 둔다(가로형은 오른쪽 아래, 세로형은 이름 바로 아래 왼쪽).
 * - 그림 위에 얹는 것은 두 자리다. MediaCardBadge 는 왼쪽 위(할인 · 순위), MediaCardAction 은 오른쪽 아래(찜 · 담기 버튼).
 * - 카드 전체를 누르게 하려면 MediaCardTitle 안에 링크를 두고 after:absolute after:inset-0 으로 넓힌다. div 에 onClick 만 달지 않는다.
 *   MediaCardAction 의 버튼은 그 링크 위에 따로 눌린다. 링크 안에 버튼을 넣지 않는다.
 *   올렸을 때 · 눌렀을 때는 색만 바뀐다(가로형은 카드 면, 세로형은 그림). 문구를 갖지 않는다.
 */
function MediaCard({ className, orientation = "horizontal", ...props }: React.ComponentProps<"article"> & { orientation?: "horizontal" | "vertical" }) {
  return (
    <article
      data-slot="media-card"
      data-orientation={orientation}
      className={cn(
        "group/media-card relative flex w-full rounded-lg motion-safe:transition-colors",
        orientation === "vertical"
          ? "min-w-0 flex-col gap-2"
          : "gap-3 [@media(hover:hover)]:has-[a:hover]:bg-surface-hover has-[a:active]:bg-surface-pressed",
        "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring",
        className
      )}
      {...props}
    />
  )
}

function MediaCardMedia({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="media-card-media"
      className={cn(
        "relative aspect-square w-24 shrink-0 self-start overflow-hidden rounded-lg bg-surface-muted sm:w-32 [&>img]:size-full [&>img]:object-cover",
        // 세로형은 카드 폭을 채운다. 비율은 className(aspect-*)으로 바꾼다
        "group-data-[orientation=vertical]/media-card:w-full",
        // 세로형은 카드 면 대신 그림 위에 옅은 막을 얹어 올림 · 눌림을 보인다
        "group-data-[orientation=vertical]/media-card:after:pointer-events-none group-data-[orientation=vertical]/media-card:after:absolute group-data-[orientation=vertical]/media-card:after:inset-0 group-data-[orientation=vertical]/media-card:after:bg-overlay group-data-[orientation=vertical]/media-card:after:opacity-0 motion-safe:after:transition-opacity",
        "[@media(hover:hover)]:group-has-[h3>a:hover]/media-card:after:opacity-10! group-has-[h3>a:active]/media-card:after:opacity-25!",
        className
      )}
      {...props}
    />
  )
}

/* 그림 왼쪽 위. 배지를 둔다. 누르지 않는 표시다 */
function MediaCardBadge({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="media-card-badge" className={cn("pointer-events-none absolute top-2 left-2 flex flex-wrap gap-1", className)} {...props} />
}

/* 그림 오른쪽 아래. 찜 · 담기처럼 카드 이동과 따로 눌리는 버튼 하나를 둔다 */
function MediaCardAction({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="media-card-action" className={cn("absolute right-2 bottom-2 z-1", className)} {...props} />
}

function MediaCardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="media-card-content" className={cn("flex min-w-0 flex-1 flex-col gap-0.5", className)} {...props} />
}

function MediaCardEyebrow({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="media-card-eyebrow" className={cn("text-caption text-fg-tertiary", className)} {...props} />
}

function MediaCardTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return <h3 data-slot="media-card-title" className={cn("line-clamp-2 text-body font-title text-fg group-data-[orientation=vertical]/media-card:text-body-sm group-data-[orientation=vertical]/media-card:font-body [&>a]:outline-none [&>a]:after:absolute [&>a]:after:inset-0", className)} {...props} />
}

function MediaCardMeta({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="media-card-meta" className={cn("text-caption text-fg-secondary", className)} {...props} />
}

function MediaCardAside({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="media-card-aside" className={cn("mt-auto flex justify-end pt-2 group-data-[orientation=vertical]/media-card:mt-0 group-data-[orientation=vertical]/media-card:justify-start group-data-[orientation=vertical]/media-card:pt-0.5", className)} {...props} />
}

export { MediaCard, MediaCardMedia, MediaCardBadge, MediaCardAction, MediaCardContent, MediaCardEyebrow, MediaCardTitle, MediaCardMeta, MediaCardAside }
