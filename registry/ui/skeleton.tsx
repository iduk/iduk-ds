// @iduk-ds skeleton v0.1.0
import * as React from "react"

import { cn } from "@/lib/ds"

/*
 * 스켈레톤. 내용이 들어올 자리를 회색 면(surface-muted)으로 먼저 잡는다. 크기와 모양은 쓰는 쪽이 className 으로 준다.
 * 스크린 리더에는 숨긴다(aria-hidden). 로딩 중임은 감싼 영역에 aria-busy="true" 를 주어 알린다.
 * 움직임을 줄인 환경에서는 깜박이지 않는다. 문구를 갖지 않는다.
 */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("rounded-control bg-surface-muted motion-safe:animate-pulse", className)}
      {...props}
    />
  )
}

export { Skeleton }
