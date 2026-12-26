// @iduk-ds side-panel v0.3.0
"use client"

import * as React from "react"
import { XIcon } from "@/lib/ds-icons"
import { Dialog as DialogPrimitive } from "radix-ui"

import { cn } from "@/lib/ds"
import { useScrollEdge } from "@/lib/ds-scroll-edge"
import { Button } from "@/components/ui/button"

/*
 * 옆 패널. 화면 오른쪽(또는 왼쪽) 가장자리에서 들어오는 모달이다(Dialog 와 같은 Radix 위에 있다). 좁은 화면에서 하단 시트로 하는 일을 넓은 화면에서 맡는다.
 * 쓰는 곳: 목록을 보던 자리를 떠나지 않고 상세 · 편집 · 필터를 여는 일(오른쪽), 좁은 틀에서 사이드 메뉴를 여는 일(왼쪽, side="left").
 *   넓은 틀(PC)에서는 옆 패널, 좁은 틀(휴대폰)에서는 하단 시트(bottom-sheet)를 쓴다. 한 줄로 끝나는 결정은 모달(dialog)이다.
 * 폭은 24rem(w-96)이고 틀보다 넓어지지 않는다(max-w-full). 높이는 틀 전체다. 다르게 하려면 SidePanelContent 에 className 으로 폭을 준다.
 * 구성: SidePanelHeader(제목) · SidePanelBody(스크롤) · SidePanelFooter(고정 버튼). 닫는 방법은 Esc · 배경막 누르기 · 닫기 버튼이다. closeLabel 을 주면 닫기 버튼이 나온다.
 *   뒤 화면은 가려지고 포커스는 패널 안에 갇힌다(모달이다). 뒤 화면을 계속 만져야 하면 옆 패널이 아니라 화면 안에 펼친 영역을 쓴다.
 * 움직임: 가장자리에서 0.25초 들어오고 같은 시간에 나간다. 배경막도 같은 시간에 짙어지고 옅어진다. 모두 motion-safe 다(guide/rules.md 8절).
 * container 를 주면 body 대신 그 요소 안에 띄운다(미리보기 틀). 그 요소에는 transform: translate(0)을 준다. contain: layout 은 쓰지 않는다(guide/rules.md 7절).
 * 위아래 여백에 기기의 안전 영역(--ds-safe-*)을 더한다. 문구를 갖지 않는다. 제목(SidePanelTitle)은 필수다. 보이지 않게 하려면 className="sr-only".
 */
function SidePanel(props: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="side-panel" {...props} />
}

function SidePanelTrigger(props: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="side-panel-trigger" {...props} />
}

function SidePanelClose(props: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="side-panel-close" {...props} />
}

function SidePanelOverlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="side-panel-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-overlay motion-safe:duration-250",
        "motion-safe:data-[state=closed]:animate-out data-[state=closed]:fade-out-0 motion-safe:data-[state=open]:animate-in data-[state=open]:fade-in-0",
        className
      )}
      {...props}
    />
  )
}

function SidePanelContent({
  className,
  children,
  closeLabel,
  container,
  side = "right",
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  /** 들어오는 가장자리 */
  side?: "right" | "left"
  /** 닫기 버튼의 접근 가능한 이름. 주면 오른쪽 위에 닫기 버튼이 나온다 */
  closeLabel?: string
  /** 패널을 body 대신 넣을 요소(미리보기 틀 · 어두운 화면 영역 안에 띄울 때) */
  container?: React.ComponentProps<typeof DialogPrimitive.Portal>["container"]
}) {
  return (
    <DialogPrimitive.Portal container={container}>
      <SidePanelOverlay />
      <DialogPrimitive.Content
        data-slot="side-panel-content"
        data-side={side}
        className={cn(
          "fixed top-0 bottom-[var(--ds-keyboard,0px)] z-50 flex w-96 max-w-full flex-col pt-[var(--ds-safe-top,0px)] pb-[var(--ds-safe-bottom,0px)]",
          "data-[side=right]:pr-[var(--ds-safe-right,0px)] data-[side=left]:pl-[var(--ds-safe-left,0px)]",
          "bg-surface text-fg shadow-lg outline-hidden motion-safe:duration-250",
          // 가로 화면에서 키보드까지 올라오면 통째로 스크롤한다
          "in-data-ds-short:overflow-y-auto in-data-ds-short:overscroll-contain",
          "data-[side=right]:right-0 data-[side=right]:rounded-l-xl data-[side=left]:left-0 data-[side=left]:rounded-r-xl",
          "motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=open]:animate-in",
          "data-[side=right]:data-[state=open]:slide-in-from-right data-[side=right]:data-[state=closed]:slide-out-to-right",
          "data-[side=left]:data-[state=open]:slide-in-from-left data-[side=left]:data-[state=closed]:slide-out-to-left",
          className
        )}
        {...props}
      >
        {children}
        {closeLabel ? (
          <DialogPrimitive.Close asChild>
            <Button variant="ghost" size="icon-sm" aria-label={closeLabel} className={cn("absolute top-[calc(--spacing(4)+var(--ds-safe-top,0px))] right-3", side === "right" && "right-[calc(--spacing(3)+var(--ds-safe-right,0px))]")} data-slot="side-panel-close-button">
              <XIcon />
            </Button>
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

function SidePanelHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="side-panel-header"
      className={cn(
        "flex shrink-0 flex-col gap-1.5 px-5 pt-5 pb-4",
        "has-[~[data-slot=side-panel-close-button]]:*:data-[slot=side-panel-title]:pr-10",
        className
      )}
      {...props}
    />
  )
}

function SidePanelTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title data-slot="side-panel-title" className={cn("text-title-3 text-fg", className)} {...props} />
}

function SidePanelDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description data-slot="side-panel-description" className={cn("text-body-sm text-fg-tertiary", className)} {...props} />
}

/* 길면 이 영역만 스크롤한다. 끝에서 이어서 뒤 화면이 움직이지 않게 막는다(overscroll-contain) */
function SidePanelBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="side-panel-body" className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 in-data-ds-short:flex-none in-data-ds-short:overflow-visible", className)} {...props} />
}

/* 고정 버튼 줄. 폭을 똑같이 나누고 버튼은 size="lg"(40px)를 쓴다. 위쪽 선은 본문에 더 볼 내용이 남아 있을 때만 보인다 */
function SidePanelFooter({ className, ref, ...props }: React.ComponentProps<"div">) {
  const edge = useScrollEdge("bottom", ref)
  return (
    <div
      ref={edge.ref}
      data-slot="side-panel-footer"
      data-covered={edge.covered || undefined}
      className={cn("flex shrink-0 gap-2 border-t border-transparent px-5 py-4 motion-safe:transition-[border-color] data-covered:border-border *:grow *:basis-0", className)}
      {...props}
    />
  )
}

export {
  SidePanel,
  SidePanelBody,
  SidePanelClose,
  SidePanelContent,
  SidePanelDescription,
  SidePanelFooter,
  SidePanelHeader,
  SidePanelOverlay,
  SidePanelTitle,
  SidePanelTrigger,
}
