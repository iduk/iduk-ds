// @iduk-ds timeline v0.1.1
"use client"

import * as React from "react"

import { CheckIcon } from "@/lib/ds-icons"
import { cn } from "@/lib/ds"

/*
 * 진행 내역. 처리 단계를 순서대로 놓은 목록(ol)이다(신청 · 심사 진행, 변경 이력).
 * 방향: orientation="horizontal"은 지금 어디까지 왔는지를 한눈에 보일 때(3~5단계, 짧은 이름만). 처리 상태처럼 화면 위에 둔다.
 *   기본값(vertical)은 단계마다 설명이나 일시가 있을 때, 단계가 많을 때, 이력을 남길 때 쓴다.
 * 단계 표시: 완료 · 진행 중 · 예정을 모양으로 구분한다. 색만으로 구분하지 않는다.
 *   done      진한 원(selected) + 체크(selected-mark). 이어지는 선도 진한색
 *   current   빈 원의 진한 테두리 + 속 점. 글자는 font-title, li 에 aria-current="step"
 *   upcoming  빈 원(옅은 테두리), 글자는 fg-tertiary
 * 진행 중 표시는 브랜드 색이 아니라 진한 selected 다(guide/brand.md 4절). 브랜드 면은 주요 버튼 하나로 남긴다.
 * 스크린 리더: 모양은 읽히지 않으므로 statusLabel(「완료」 · 「진행 중」 · 「예정」)을 필수로 받아 보이지 않는 글자로 둔다.
 * 구성: Timeline(ol) > TimelineItem(li, status + statusLabel) > TimelineTitle · TimelineDescription · TimelineTime. 문구는 넣어 두지 않고 받는다.
 * 목록 이름은 aria-label 로 준다. 단계가 한 개뿐이면 Timeline 이 아니라 Alert 나 Result 를 쓴다.
 */
type TimelineStatus = "done" | "current" | "upcoming"
type TimelineOrientation = "vertical" | "horizontal"

const OrientationContext = React.createContext<TimelineOrientation>("vertical")

function Timeline({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<"ol"> & {
  /** horizontal 은 3~5단계를 가로로 놓는다. 단계 이름만 짧게 쓴다. */
  orientation?: TimelineOrientation
}) {
  return (
    <OrientationContext.Provider value={orientation}>
      <ol
        role="list"
        data-slot="timeline"
        data-orientation={orientation}
        className={cn("flex w-full", orientation === "vertical" && "flex-col", className)}
        {...props}
      />
    </OrientationContext.Provider>
  )
}

function TimelineItem({
  className,
  status,
  statusLabel,
  children,
  ...props
}: Omit<React.ComponentProps<"li">, "aria-current"> & {
  status: TimelineStatus
  /** 보이지 않는 글자로 읽히는 상태 이름(완료 · 진행 중 · 예정). 필수. */
  statusLabel: string
}) {
  const horizontal = React.useContext(OrientationContext) === "horizontal"
  return (
    <li
      data-slot="timeline-item"
      data-status={status}
      aria-current={status === "current" ? "step" : undefined}
      className={cn(
        "group/item relative flex",
        horizontal ? "min-w-0 flex-1 flex-col items-center gap-2 text-center" : "gap-3 pb-6 last:pb-0",
        className
      )}
      {...props}
    >
      <span
        data-slot="timeline-marker"
        aria-hidden="true"
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-full border text-body-sm",
          "group-data-[status=done]/item:border-selected group-data-[status=done]/item:bg-selected group-data-[status=done]/item:text-selected-mark",
          "group-data-[status=current]/item:border-2 group-data-[status=current]/item:border-selected group-data-[status=current]/item:bg-surface",
          "group-data-[status=upcoming]/item:border-border-control group-data-[status=upcoming]/item:bg-surface"
        )}
      >
        {status === "done" && <CheckIcon data-icon-weight="bold" className="size-[1em]" />}
        {status === "current" && <span className="size-2 rounded-full bg-selected" />}
      </span>
      <span
        data-slot="timeline-line"
        aria-hidden="true"
        className={cn(
          "absolute border-border-strong group-last/item:hidden group-data-[status=done]/item:border-selected",
          // 가로 선은 이 단계의 원 오른쪽 끝에서 다음 원 왼쪽 끝까지(원 지름 1.5rem)
          horizontal ? "top-3 left-[calc(50%+0.75rem)] w-[calc(100%-1.5rem)] border-t" : "top-6 bottom-0 left-3 -ml-px border-l"
        )}
      />
      <div className={cn("flex min-w-0 flex-1 flex-col gap-0.5 group-data-[status=upcoming]/item:text-fg-tertiary", horizontal ? "w-full" : "pt-0.5")}>
        <span className="sr-only">{statusLabel}</span>
        {children}
      </div>
    </li>
  )
}

function TimelineTitle({ className, ...props }: React.ComponentProps<"div">) {
  const horizontal = React.useContext(OrientationContext) === "horizontal"
  return (
    <div
      data-slot="timeline-title"
      className={cn(
        horizontal ? "text-caption" : "text-body",
        "font-label text-fg",
        "group-data-[status=current]/item:font-title group-data-[status=upcoming]/item:text-fg-tertiary",
        className
      )}
      {...props}
    />
  )
}

function TimelineDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="timeline-description" className={cn("text-body-sm text-fg-tertiary", className)} {...props} />
}

/** 일시. dateTime 에는 2026-12-24T10:20 형식의 값을 넣는다. */
function TimelineTime({ className, ...props }: React.ComponentProps<"time">) {
  return <time data-slot="timeline-time" className={cn("text-caption tabular-nums text-fg-tertiary", className)} {...props} />
}

export { Timeline, TimelineItem, TimelineTitle, TimelineDescription, TimelineTime }
export type { TimelineStatus }
