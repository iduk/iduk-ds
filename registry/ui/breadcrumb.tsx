// @iduk-ds breadcrumb v0.1.0
import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/ds"
import { ChevronRightIcon } from "@/lib/ds-icons"

/*
 * 브레드크럼. 지금 화면이 어디에 있는지 위에서부터 이어 보여 주는 경로다(홈 > 이용권 > 상세). 업무 화면의 제목 위에 둔다.
 * 구성: Breadcrumb(nav, aria-label 필수) > BreadcrumbList > BreadcrumbItem > BreadcrumbLink(이전 단계) · BreadcrumbPage(마지막, 지금 화면).
 *   구분 화살표는 BreadcrumbList 가 항목 사이에 알아서 넣는다. 지금 화면은 누르지 않는 글자이고 aria-current="page"를 갖는다.
 * 줄이 길어지면 아래로 줄바꿈한다(옆으로 숨기지 않는다). 한 항목이 너무 길면 말줄임한다. 단계는 4개 안팎으로 둔다.
 * 링크는 한 글자여도 가로 · 세로 24px 이상 눌린다. 문구를 갖지 않는다.
 */
function Breadcrumb({ className, ...props }: React.ComponentProps<"nav"> & { "aria-label": string }) {
  return <nav data-slot="breadcrumb" className={cn("text-body-sm", className)} {...props} />
}

function BreadcrumbList({ className, children, ...props }: React.ComponentProps<"ol">) {
  const items = React.Children.toArray(children)
  return (
    <ol data-slot="breadcrumb-list" className={cn("flex flex-wrap items-center gap-x-1 gap-y-0.5 text-fg-tertiary", className)} {...props}>
      {items.map((child, i) => (
        <React.Fragment key={React.isValidElement(child) && child.key !== null ? child.key : i}>
          {i > 0 ? (
            <li role="presentation" aria-hidden className="pointer-events-none flex items-center">
              <ChevronRightIcon className="size-4" />
            </li>
          ) : null}
          {child}
        </React.Fragment>
      ))}
    </ol>
  )
}

function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="breadcrumb-item" className={cn("inline-flex min-w-0 items-center", className)} {...props} />
}

function BreadcrumbLink({ className, asChild = false, ...props }: React.ComponentProps<"a"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "a"
  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn(
        // 한 글자 항목(홈)도 가로 · 세로 24px 이상 눌린다. 넓힌 만큼 바깥 여백을 빼서 글자는 제목과 같은 왼쪽 선에서 시작한다
        "-mx-2 inline-block max-w-48 truncate rounded-sm px-2 py-0.5 text-fg-secondary underline-offset-4 hover:text-fg hover:underline",
        className
      )}
      {...props}
    />
  )
}

function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="breadcrumb-page" aria-current="page" className={cn("max-w-48 truncate py-0.5 font-label text-fg", className)} {...props} />
}

export { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage }
