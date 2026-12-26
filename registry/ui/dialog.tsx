// @iduk-ds dialog v0.6.0
"use client"

import * as React from "react"
import { XIcon } from "@/lib/ds-icons"
import { Dialog as DialogPrimitive } from "radix-ui"

import { cn } from "@/lib/ds"
import { useScrollEdge } from "@/lib/ds-scroll-edge"
import { Button } from "@/components/ui/button"

/*
 * 모달. 구조는 shadcn dialog 와 같고 색 · 글자 · 크기를 이 시스템 토큰으로 바꿨다.
 * 윤곽: 테두리 없이 면과 그림자로 띄운다. 이미 떠 있어 경계가 분명하므로 제목 아래 선을 긋지 않고 여백으로만 나눈다.
 * 버튼 줄은 폭을 똑같이 나눠 채운다. 버튼은 size="lg" 를 쓴다.
 * mobile="fullscreen" 은 좁은 화면에서 화면을 다 채운다. 이때 버튼 줄은 화면 맨 아래에 붙고, 내용이 길면 내용만 버튼 뒤로 지나간다. 버튼 줄은 마지막 자식으로 둔다.
 * 문구를 갖지 않는다. 닫기 버튼은 closeLabel(접근 가능한 이름)을 주면 나온다. 안 주면 없다.
 * 선택을 요구하는 모달(동의 · 해지 · 삭제 확인)은 alert-dialog 를 쓴다.
 * 제목(DialogTitle)은 필수다. 화면에 보이지 않게 하려면 className="sr-only".
 */
function Dialog({ ...props }: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({ ...props }: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({ ...props }: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({ ...props }: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-overlay",
        "motion-safe:data-[state=closed]:animate-out data-[state=closed]:fade-out-0 motion-safe:data-[state=open]:animate-in data-[state=open]:fade-in-0",
        className
      )}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  closeLabel,
  container,
  mobile = "center",
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  /** 좁은 화면 모양. fullscreen 은 고를 것이 많은 선택(분류 · 날짜)에 쓴다 */
  mobile?: "center" | "fullscreen"
  /** 닫기 버튼의 접근 가능한 이름. 주면 오른쪽 위에 닫기 버튼이 나온다 */
  closeLabel?: string
  /** 모달을 body 대신 넣을 요소(iframe · 어두운 화면 영역 안에 띄울 때) */
  container?: React.ComponentProps<typeof DialogPrimitive.Portal>["container"]
}) {
  return (
    <DialogPortal container={container}>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        data-mobile={mobile}
        className={cn(
          "fixed top-[calc(50%-var(--ds-keyboard,0px)/2)] left-1/2 z-50 grid max-h-[calc(100dvh-var(--ds-keyboard,0px)-max(2rem,2*max(var(--ds-safe-top,0px),var(--ds-safe-bottom,0px))+1rem))] w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-5 overflow-y-auto sm:max-w-lg",
          "rounded-xl bg-surface p-6 text-fg shadow-lg outline-hidden",
          "motion-safe:data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 motion-safe:data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
          mobile === "fullscreen" &&
            "max-sm:top-0 max-sm:left-0 max-sm:h-[calc(100dvh-var(--ds-keyboard,0px))] max-sm:max-h-[calc(100dvh-var(--ds-keyboard,0px))] max-sm:max-w-full max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none max-sm:flex max-sm:flex-col max-sm:*:shrink-0 max-sm:scroll-pb-24 max-sm:pt-[calc(--spacing(6)+var(--ds-safe-top,0px))] max-sm:pb-[calc(--spacing(6)+var(--ds-safe-bottom,0px))] max-sm:*:data-[slot=dialog-close-button]:top-[calc(--spacing(5.5)+var(--ds-safe-top,0px))]",
          className
        )}
        {...props}
      >
        {children}
        {closeLabel ? (
          <DialogPrimitive.Close asChild>
            <Button variant="ghost" size="icon-sm" aria-label={closeLabel} className="absolute top-5.5 right-4" data-slot="dialog-close-button">
              <XIcon />
            </Button>
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="dialog-header" className={cn(
        "flex flex-col gap-1.5",
        "in-[:has(>[data-slot=dialog-close-button])]:*:data-[slot=dialog-title]:pr-8",
        className
      )} {...props} />
}

/*
 * 행동 버튼 줄. 폭을 똑같이 나눈다(왼쪽 취소, 오른쪽 주요 행동). 글자가 길어 한 줄에 안 들어가면 저절로 아래로 쌓인다.
 * 화면을 다 채운 모달에서는 맨 아래에 붙는다. 음수 여백으로 모달의 안쪽 여백을 덮어 내용이 버튼 아래로 비치지 않는다.
 */
function DialogFooter({ className, ref, ...props }: React.ComponentProps<"div">) {
  const edge = useScrollEdge("bottom", ref)
  return (
    <div
      ref={edge.ref}
      data-slot="dialog-footer"
      data-covered={edge.covered || undefined}
      className={cn(
        "flex flex-wrap gap-2 pt-1 *:grow *:basis-24",
        "max-sm:in-data-[mobile=fullscreen]:sticky max-sm:in-data-[mobile=fullscreen]:bottom-[calc(--spacing(-6)-var(--ds-safe-bottom,0px))] max-sm:in-data-[mobile=fullscreen]:z-10 max-sm:in-data-[mobile=fullscreen]:-mx-6 max-sm:in-data-[mobile=fullscreen]:mt-auto max-sm:in-data-[mobile=fullscreen]:-mb-[calc(--spacing(6)+var(--ds-safe-bottom,0px))] max-sm:in-data-[mobile=fullscreen]:border-t max-sm:in-data-[mobile=fullscreen]:border-transparent max-sm:in-data-[mobile=fullscreen]:bg-surface max-sm:in-data-[mobile=fullscreen]:px-6 max-sm:in-data-[mobile=fullscreen]:pt-3 max-sm:in-data-[mobile=fullscreen]:pb-[calc(--spacing(4)+var(--ds-safe-bottom,0px))] max-sm:in-data-[mobile=fullscreen]:data-covered:border-border",
        className
      )}
      {...props}
    />
  )
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title data-slot="dialog-title" className={cn("text-title-3 text-fg", className)} {...props} />
}

function DialogDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description data-slot="dialog-description" className={cn("text-body-sm text-fg-tertiary", className)} {...props} />
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
