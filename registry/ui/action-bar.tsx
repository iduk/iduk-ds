// @iduk-ds action-bar v0.4.0
"use client"

import * as React from "react"

import { cn } from "@/lib/ds"
import { useScrollEdge } from "@/lib/ds-scroll-edge"

/*
 * 화면 아래 고정 영역(shadcn 에 없는 컴포넌트). 합계 + 보조 아이콘 버튼 + 주요 버튼 하나.
 * - 긴 화면을 내려도 총액과 다음 행동이 같이 보인다.
 * - Layout은 className="flex min-h-dvh flex-col" 이고 이 줄이 마지막 자식이다. 이 Layout이 있어야 내용이 짧은 화면에서도 버튼이 맨 아래에 놓인다(mt-auto).
 *   Layout에 높이가 없으면 짧은 화면에서 버튼이 내용 바로 아래, 화면 중간에 뜬다. Layout이나 바깥 요소에 overflow-hidden · overflow-x-hidden 을 주면 긴 화면에서 붙지 않는다(가로 넘침은 overflow-x-clip 으로 막는다).
 * - 주요 버튼은 하나이고 남은 폭을 채운다(Button size="xl" className="flex-1"). 보조는 variant="outline" size="icon-xl".
 * - 위쪽 선은 내용이 버튼 뒤로 지나갈 때만 보인다. 내용이 짧거나 끝까지 내리면 사라진다. 바로 앞 형제를 보고 판단하므로 본문 바로 다음에 둔다.
 * - 입력칸에 포커스가 갈 때 칸이 이 줄 뒤에 숨지 않게, 설치할 때 html 에 scroll-padding-bottom 을 함께 넣는다(registry.json 의 css).
 *   본문이 따로 스크롤되는 상자 안에 두면 그 상자에 className="scroll-pb-30" 을 직접 준다.
 * - 화면 키보드가 올라오면 키보드 바로 위에 붙는다(--ds-keyboard, lib/ds.ts). 붙이면 입력 중인 칸이 가려질 때(남은 높이가 낮은 가로 화면, 더 스크롤할 곳이 없는 짧은 화면)는 붙이지 않고 본문 끝에 둔다.
 * - 버튼은 화면 끝에서 1rem 띄운다(좌우 여백과 같다). 홈 표시줄이 있는 기기는 그 높이를 더한다. 페이지 viewport 에 viewport-fit=cover 가 있어야 높이가 들어온다.
 */
function ActionBar({ className, sticky = true, ref, ...props }: React.ComponentProps<"div"> & { sticky?: boolean }) {
  const edge = useScrollEdge("bottom", ref)
  return (
    <div
      ref={edge.ref}
      data-slot="action-bar"
      data-covered={edge.covered || undefined}
      className={cn(
        "flex w-full flex-col gap-3 border-t border-transparent bg-bg motion-safe:transition-[border-color] data-covered:border-border px-4 pt-3 pb-[calc(--spacing(4)+var(--ds-safe-bottom,0px))]",
        sticky && "sticky bottom-[var(--ds-keyboard,0px)] z-10 mt-auto in-data-ds-unpin:static",
        className
      )}
      {...props}
    />
  )
}

/* 합계 줄. 값이 바뀌면 읽어 준다 */
function ActionBarSummary({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="action-bar-summary" aria-live="polite" className={cn("flex items-baseline justify-between gap-3", className)} {...props} />
}

function ActionBarLabel({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="action-bar-label" className={cn("text-body-sm text-fg-secondary", className)} {...props} />
}

function ActionBarValue({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="action-bar-value" className={cn("ml-auto shrink-0 whitespace-nowrap text-title-2 text-fg tabular-nums", className)} {...props} />
}

function ActionBarActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="action-bar-actions" className={cn("flex items-center gap-2", className)} {...props} />
}

export { ActionBar, ActionBarSummary, ActionBarLabel, ActionBarValue, ActionBarActions }
