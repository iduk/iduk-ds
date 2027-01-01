// @iduk-ds price v0.2.0
import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/ds"

/*
 * 가격 표시(shadcn 에 없는 컴포넌트). 읽는 순서를 고정한다: 할인율 · 정가 → 최종가 → 조건(적립 · 단위당 가격).
 * - 최종가가 가장 크고 굵다. 할인율은 price-discount 색, 정가는 옅은 취소선.
 * - 취소선은 스크린 리더에 읽히지 않는다. PriceOriginal 의 label 에 「정가」를 준다.
 * - 큰 금액은 PriceValue 에 unit="원" 을 주면 단위가 작아져 숫자가 먼저 읽힌다. size="sm" 에서는 숫자와 같은 크기다.
 * - 숫자는 고정폭이다. 통화 · 자릿수 표기는 프로젝트가 만들어 children 으로 준다(Intl.NumberFormat).
 * - 버튼 안(RadioGroupCard)에서는 div 를 쓸 수 없다. Price · PriceRow 에 asChild 를 주고 span 으로 감싼다.
 * - 총액이 다른 화면에서 달라지지 않게 처음 보이는 값에 필수 비용을 넣는다(guide/compliance.md 「순차공개 가격책정」).
 */
function Price({ className, align = "end", asChild = false, ...props }: React.ComponentProps<"div"> & { align?: "start" | "end"; asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "div"
  return (
    <Comp
      data-slot="price"
      data-align={align}
      className={cn("group/price flex flex-col gap-0.5 tabular-nums", align === "end" ? "items-end text-right" : "items-start text-left", className)}
      {...props}
    />
  )
}

/* 할인율과 정가를 한 줄에. 자리가 좁으면 금액 단위로 줄을 바꾸고, 숫자와 「원」은 떨어지지 않는다 */
function PriceRow({ className, asChild = false, ...props }: React.ComponentProps<"div"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "div"
  return <Comp data-slot="price-row" className={cn("flex flex-wrap items-baseline gap-x-1.5 text-body-sm group-data-[align=end]/price:justify-end", className)} {...props} />
}

function PriceRate({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="price-rate" className={cn("font-title whitespace-nowrap text-price-discount", className)} {...props} />
}

function PriceOriginal({ className, label, children, ...props }: React.ComponentProps<"span"> & { label?: string }) {
  return (
    <span data-slot="price-original" className={cn("whitespace-nowrap text-fg-tertiary", className)} {...props}>
      {label ? <span className="sr-only">{label} </span> : null}
      <s>{children}</s>
    </span>
  )
}

function PriceValue({ className, size = "md", unit, children, ...props }: React.ComponentProps<"span"> & { size?: "sm" | "md" | "lg"; /** 숫자 뒤의 단위(「원」). 숫자보다 작게 보인다 */ unit?: React.ReactNode }) {
  return (
    <span
      data-slot="price-value"
      className={cn("font-title whitespace-nowrap text-fg", size === "sm" ? "text-body-sm" : size === "lg" ? "text-title-2" : "text-title-3", className)}
      {...props}
    >
      {children}
      {unit ? <span data-slot="price-unit" className={cn(size !== "sm" && "ml-px text-[0.75em] font-label")}>{unit}</span> : null}
    </span>
  )
}

function PriceNote({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="price-note" className={cn("text-caption text-fg-tertiary", className)} {...props} />
}

export { Price, PriceRow, PriceRate, PriceOriginal, PriceValue, PriceNote }
