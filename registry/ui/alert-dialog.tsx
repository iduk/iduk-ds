// @iduk-ds alert-dialog v0.4.0
"use client"

import * as React from "react"
import { AlertDialog as AlertDialogPrimitive } from "radix-ui"

import { cn } from "@/lib/ds"
import { Button, buttonVariants } from "@/components/ui/button"

/*
 * 선택을 요구하는 모달(동의 · 해지 · 삭제 확인). 바깥을 눌러도 닫히지 않고 반드시 두 행동 중 하나를 고른다.
 * 진행하는 행동(Action)이 이 모달의 CTA 라 기본은 주요 버튼(default)이고, 취소 · 거절(Cancel)은 outline 이다.
 * 다크 패턴 방지(guide/compliance.md 2절 「잘못된 계층구조」): 해지 · 거절 · 취소를 ghost · link 로 약화하지 않는다(Cancel 은 늘 outline 이상).
 * 사업자에게 유리한 쪽(동의 · 결제 · 유지)만 강조하지 않는다. 그런 모달은 Action 에 variant="outline" 을 주어 두 행동을 같은 위계로 둔다.
 * 삭제처럼 되돌릴 수 없는 행동은 Action 에 variant="destructive" 를 준다.
 * 윤곽: 테두리 없이 면과 그림자로 띄우고, 두 행동은 폭을 똑같이 나눈 40px 버튼이다.
 * 문구를 갖지 않는다. 제목(AlertDialogTitle)과 설명(AlertDialogDescription)은 필수다.
 */
function AlertDialog({ ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Root>) {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />
}

function AlertDialogTrigger({ ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Trigger>) {
  return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />
}

function AlertDialogPortal({ ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Portal>) {
  return <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />
}

function AlertDialogOverlay({ className, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Overlay>) {
  return (
    <AlertDialogPrimitive.Overlay
      data-slot="alert-dialog-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-overlay",
        "motion-safe:data-[state=closed]:animate-out data-[state=closed]:fade-out-0 motion-safe:data-[state=open]:animate-in data-[state=open]:fade-in-0",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogContent({
  className,
  container,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Content> & {
  /** 모달을 body 대신 넣을 요소(iframe · 어두운 화면 영역 안에 띄울 때) */
  container?: React.ComponentProps<typeof AlertDialogPrimitive.Portal>["container"]
}) {
  return (
    <AlertDialogPortal container={container}>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Content
        data-slot="alert-dialog-content"
        className={cn(
          "fixed top-[calc(50%-var(--ds-keyboard,0px)/2)] left-1/2 z-50 grid max-h-[calc(100dvh-var(--ds-keyboard,0px)-max(2rem,2*max(var(--ds-safe-top,0px),var(--ds-safe-bottom,0px))+1rem))] w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto sm:max-w-md",
          "rounded-xl bg-surface p-6 text-fg shadow-lg outline-hidden",
          "motion-safe:data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 motion-safe:data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
          className
        )}
        {...props}
      />
    </AlertDialogPortal>
  )
}

function AlertDialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-dialog-header" className={cn("flex flex-col gap-1.5", className)} {...props} />
}

function AlertDialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-dialog-footer" className={cn("flex flex-wrap gap-2 pt-2 *:grow *:basis-24", className)} {...props} />
}

function AlertDialogTitle({ className, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return <AlertDialogPrimitive.Title data-slot="alert-dialog-title" className={cn("text-title-3 text-fg", className)} {...props} />
}

function AlertDialogDescription({ className, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return <AlertDialogPrimitive.Description data-slot="alert-dialog-description" className={cn("text-body-sm text-fg-tertiary", className)} {...props} />
}

/* 진행하는 행동(CTA). 기본은 주요 버튼. 사업자에게 유리한 행동은 variant="outline", 되돌릴 수 없는 행동은 variant="destructive" */
function AlertDialogAction({
  className,
  variant = "default",
  size = "lg",
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Action> & Pick<React.ComponentProps<typeof Button>, "variant" | "size">) {
  return <AlertDialogPrimitive.Action data-slot="alert-dialog-action" className={cn(buttonVariants({ variant, size }), className)} {...props} />
}

/* 취소 · 거절. 위계를 낮추지 않는다(기본 outline). */
function AlertDialogCancel({
  className,
  variant = "outline",
  size = "lg",
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Cancel> & Pick<React.ComponentProps<typeof Button>, "variant" | "size">) {
  return <AlertDialogPrimitive.Cancel data-slot="alert-dialog-cancel" className={cn(buttonVariants({ variant, size }), className)} {...props} />
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
}
