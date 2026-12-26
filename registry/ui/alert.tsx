// @iduk-ds alert v0.2.1
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/ds"

/*
 * 알림 상자(화면 안에 계속 남는 안내). Toast 는 사라지므로 오류 · 확인이 필요한 알림은 Alert 로 화면 안에 남긴다.
 *   neutral(기본) · info 회색 면 + 본문색. 안내는 급한 일이 아니므로 색 면을 쓰지 않는다
 *   success · warning · danger 상태색(브랜드 입력의 영향을 받지 않는다)
 * 제목은 늘 본문색이고 상태색은 아이콘과 면이 맡는다.
 * 색만으로 뜻을 전하지 않는다: 상태 Alert 는 아이콘(첫 자식 svg)이나 제목 글자를 함께 둔다.
 * role: danger 는 "alert"(바로 읽힘), 나머지는 "status". 페이지를 열 때부터 있던 안내는 role 을 주지 않아도 된다.
 * 윤곽: 면이 있으므로 테두리를 두지 않는다.
 * 문구를 갖지 않는다.
 */
const alertVariants = cva(
  [
    "relative grid w-full grid-cols-[0_1fr] items-start gap-y-0.5 rounded-lg px-card py-3 text-body-sm has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>svg]:gap-x-3",
    "[&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current [&_[data-slot=alert-title]]:text-fg",
  ].join(" "),
  {
    variants: {
      variant: {
        neutral: "bg-surface-muted text-fg",
        info: "bg-surface-muted text-fg",
        success: "bg-success-bg text-success-fg",
        warning: "bg-warning-bg text-warning-fg",
        danger: "bg-danger-bg text-danger-fg",
      },
    },
    defaultVariants: { variant: "neutral" },
  }
)

function Alert({
  className,
  variant = "neutral",
  role,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      data-variant={variant}
      role={role ?? (variant === "danger" ? "alert" : variant === "neutral" ? undefined : "status")}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-title" className={cn("col-start-2 font-title", className)} {...props} />
}

function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  // 제목과 설명은 상태색이 아니라 본문색(fg)으로 둔다
  return <div data-slot="alert-description" className={cn("col-start-2 text-fg [&_p]:leading-relaxed", className)} {...props} />
}

export { Alert, AlertTitle, AlertDescription, alertVariants }
