// @iduk-ds toast v0.6.1
"use client"

import * as React from "react"
import { CircleCheckIcon, InfoIcon, OctagonXIcon, TriangleAlertIcon } from "@/lib/ds-icons"
import { Toaster as Sonner, toast, useSonner, type ToasterProps } from "sonner"

import { cn } from "@/lib/ds"

/*
 * 토스트(shadcn sonner 기반). 알림 한 줄을 화면 구석에 잠깐 띄운다.
 * - 면은 상태와 관계없이 진한 브랜드 면(brand-dark) 하나다. 글자는 brand-on-dark 이고 아이콘 모양과 색이 상태를 함께 알린다(색만으로 알리지 않는다).
 * - 문구를 갖지 않는다. 닫기 버튼은 closeButton 을 줄 때 나온다. 이름은 toastOptions.closeButtonAriaLabel 로 준다.
 * - 면이 늘 진하므로 토스트 안만 color-scheme: dark 로 둔다. 그래서 상태 아이콘은 밝은 화면에서도 어두운 화면용 밝은 색을 쓴다. 따로 theme 를 맞출 필요가 없다.
 * - 거절한 안내를 다시 띄우지 않는다(guide/compliance.md 2절 「반복간섭」). 같은 id 로 한 번만 띄우고 「다시 보지 않기」를 존중한다.
 * - 오류 · 확인이 필요한 알림은 토스트로만 알리지 않는다. 자동으로 사라지므로 되돌아볼 수 있는 곳(화면 안 문구)에도 남긴다.
 */
/* 화면 가장자리에서 떨어지는 거리에 안전 영역과 화면 키보드 높이를 더한다(lib/ds.ts · registry.json 의 cn).
 * 그 자리가 버튼 줄이나 입력 중인 칸과 겹치면(--ds-bottom-bar) 그 위로 올라간다. */
const inset = (base: string) => ({
  top: `calc(${base} + var(--ds-safe-top, 0px))`,
  right: `calc(${base} + var(--ds-safe-right, 0px))`,
  bottom: `max(calc(${base} + var(--ds-safe-bottom, 0px) + var(--ds-keyboard, 0px)), var(--ds-bottom-bar, 0px))`,
  left: `calc(${base} + var(--ds-safe-left, 0px))`,
})
const OFFSET = inset("24px")
const MOBILE_OFFSET = inset("16px")

/* 토스트가 덮으면 안 되는 버튼 줄. 직접 만든 고정 바(메시지 입력창 등)는 data-ds-bottom-bar 를 붙인다 */
const BOTTOM_BARS =
  '[data-slot="action-bar"], [data-slot="bottom-sheet-footer"], [data-slot="side-panel-footer"], [data-slot="dialog-footer"], [data-slot="alert-dialog-footer"], [data-ds-bottom-bar]'
/* 열려 있으면 그 뒤 화면은 배경막에 가리므로 안에 있는 것만 본다 */
const MODAL = ["dialog", "alert-dialog", "bottom-sheet", "side-panel"].map((name) => `[data-slot="${name}-content"][data-state="open"]`).join(", ")
const TEXT_FIELD = 'textarea, input:not([type=checkbox], [type=radio], [type=range], [type=button], [type=submit]), [contenteditable]:not([contenteditable="false"])'

/* 토스트를 화면 아래에서 얼마나 띄울지. 원래 자리에서 아무것도 안 덮으면 0 */
function raisedOffset() {
  const root = document.documentElement
  const toaster = document.querySelector<HTMLElement>('[data-sonner-toaster][data-y-position="bottom"]')
  const toast = toaster?.querySelector<HTMLElement>("[data-sonner-toast]")
  if (!toaster || !toast) return 0
  // 올리기 전의 자리를 잰다. 같은 작업 안에서 다시 넣으므로 화면에는 보이지 않는다
  root.style.removeProperty("--ds-bottom-bar")
  const base = parseFloat(getComputedStyle(toaster).bottom) || 0
  const { left, right } = toaster.getBoundingClientRect()
  const height = toast.offsetHeight

  const modals = document.querySelectorAll(MODAL)
  const scope: ParentNode = modals[modals.length - 1] ?? document
  const targets = Array.from(scope.querySelectorAll(BOTTOM_BARS))
  const active = document.activeElement
  if (active?.matches(TEXT_FIELD) && scope.contains(active) && window.matchMedia("(pointer: coarse)").matches) targets.push(active)

  let offset = base
  // 아래쪽 것부터 보며 겹치면 그 위로 올린다
  for (const rect of targets.map((el) => el.getBoundingClientRect()).sort((a, b) => b.top - a.top)) {
    if (!rect.height || rect.right <= left || rect.left >= right) continue
    const bottom = window.innerHeight - offset
    if (rect.top < bottom && rect.bottom > bottom - height) offset = window.innerHeight - rect.top + 8
  }
  // 가로로 돌리고 키보드까지 올라오면 올릴 자리가 모자란다. 화면 위로 넘치지는 않게 한다
  offset = Math.min(offset, Math.max(base, window.innerHeight - height - 4))
  return offset > base ? Math.round(offset) : 0
}

/* 토스트가 떠 있는 동안만 자리를 잰다. 그사이 시트가 열리거나 닫혀도 따라간다 */
function useBottomBar() {
  const { toasts } = useSonner()
  React.useEffect(() => {
    const root = document.documentElement
    // 목록이 비어도 값이 남아 있으면 토스트가 화면에서 없어질 때까지 더 본 뒤 지운다
    if (!toasts.length && !root.style.getPropertyValue("--ds-bottom-bar")) return
    let empty = 0
    let timer = 0
    const update = () => {
      empty = document.querySelector("[data-sonner-toast]") ? 0 : empty + 1
      // 자동으로 사라진 토스트는 목록에 남을 수 있다. 화면에서 없어지면 그만 잰다
      const done = empty > 10
      const offset = done ? 0 : raisedOffset()
      if (offset) root.style.setProperty("--ds-bottom-bar", `${offset}px`)
      else root.style.removeProperty("--ds-bottom-bar")
      if (done) window.clearInterval(timer)
    }
    timer = window.setInterval(update, 150)
    update()
    return () => window.clearInterval(timer)
  }, [toasts])
}

function Toaster({ className, toastOptions, duration = 6000, ...props }: ToasterProps) {
  useBottomBar()
  return (
    <Sonner
      data-slot="toaster"
      className={cn("toaster group", className)}
      duration={duration}
      offset={OFFSET}
      mobileOffset={MOBILE_OFFSET}
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
      }}
      style={
        {
          // 라이브러리가 시스템 글꼴을 거는 것을 테마 글꼴로 되돌린다
          fontFamily: "var(--font-sans)",
          "--normal-bg": "var(--color-brand-dark)",
          "--normal-text": "var(--color-brand-on-dark)",
          "--normal-border": "color-mix(in oklab, var(--color-brand-on-dark) 14%, transparent)",
          "--border-radius": "var(--radius-lg)",
        } as React.CSSProperties
      }
      toastOptions={{
        ...toastOptions,
        classNames: {
          toast: [
            // 라이브러리 기본(0.4초)은 닫힐 때 0.2초에 지워져 움직임이 중간에 끊긴다. 같은 0.2초로 맞춘다
            "motion-safe:!duration-200",
            "dark !items-start !gap-2 !font-body !text-body-sm !shadow-md has-[[data-close-button]]:!pr-11",
            // 아이콘은 제목 첫 줄(20px) 가운데에 맞춘다. 설명이 있어도 내려가지 않는다
            "[&_[data-icon]]:!mx-0 [&_[data-icon]]:!mt-0.5",
            // 상태(data-type)는 아이콘이 아니라 토스트 자신에 붙는다
            "data-[type=success]:[&_[data-icon]]:!text-success-fg",
            "data-[type=warning]:[&_[data-icon]]:!text-warning-fg",
            "data-[type=error]:[&_[data-icon]]:!text-danger-fg",
            "data-[type=info]:[&_[data-icon]]:!text-info-fg",
          ].join(" "),
          title: "!font-title !leading-[inherit]",
          description: "!text-brand-on-dark/80 !leading-[inherit]",
          // 닫기 버튼은 모서리 밖이 아니라 안쪽 오른쪽, 제목 첫 줄 높이에 둔다
          closeButton:
            "!top-3.5 !right-3 !left-auto !size-6 !transform-none !rounded-control !border-0 !bg-transparent !text-brand-on-dark/80 hover:!bg-brand-on-dark/15 hover:!text-brand-on-dark focus-visible:!shadow-none focus-visible:!outline-2 focus-visible:!outline-solid focus-visible:!outline-brand-on-dark",
          actionButton: "!-my-0.5 !rounded-control !bg-brand-on-dark/15 !font-label !text-brand-on-dark hover:!bg-brand-on-dark/25 focus-visible:!shadow-none focus-visible:!outline-2 focus-visible:!outline-solid focus-visible:!outline-brand-on-dark",
          cancelButton: "!-my-0.5 !rounded-control !bg-transparent !font-label !text-brand-on-dark/80 hover:!bg-brand-on-dark/15 focus-visible:!shadow-none focus-visible:!outline-2 focus-visible:!outline-solid focus-visible:!outline-brand-on-dark",
          ...toastOptions?.classNames,
        },
      }}
      {...props}
    />
  )
}

export { Toaster, toast }
