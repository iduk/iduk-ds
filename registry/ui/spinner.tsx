// @iduk-ds spinner v0.1.0
import * as React from "react"

import { cn } from "@/lib/ds"

/*
 * 스피너. 글자 크기를 따라가는 1em 짜리 회전 표시(버튼 · 목록 안에서 쓴다). 색은 currentColor 라 놓인 글자색을 따른다.
 * 문구를 갖지 않는다. 뜻을 알려야 하면 label(접근 가능한 이름)을 준다. 주지 않으면 장식으로 숨긴다.
 * 움직임을 줄인 환경(prefers-reduced-motion)에서는 돌지 않고 고정된 호로 보인다.
 * 화면 전체 · 큰 영역의 로딩은 스피너 대신 Skeleton 으로 자리를 먼저 잡는다(guide/components/loading.md).
 */
function Spinner({
  className,
  label,
  ...props
}: Omit<React.ComponentProps<"svg">, "children"> & {
  /** 접근 가능한 이름. 주면 role="status" 로 알린다 */
  label?: string
}) {
  return (
    <svg
      data-slot="spinner"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      role={label ? "status" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("size-[1em] shrink-0 motion-safe:animate-spin", className)}
      {...props}
    >
      <circle cx="12" cy="12" r="9" className="opacity-25" />
      <path d="M21 12a9 9 0 0 0-9-9" />
    </svg>
  )
}

export { Spinner }
