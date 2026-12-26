// @iduk-ds pagination v0.2.0
import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "@/lib/ds-icons"

import { cn } from "@/lib/ds"
import { buttonVariants, type Button } from "@/components/ui/button"

/*
 * 페이지 나누기(shadcn pagination). 목록 화면 아래에서 쪽을 옮긴다. 쪽 번호는 링크(a)다. 주소가 바뀌어 뒤로 가기 · 공유가 된다.
 * - 현재 쪽은 aria-current="page" 와 면(회색)으로 알린다. 브랜드 색을 칠하지 않는다(브랜드는 주요 버튼 하나).
 * - 이전 · 다음은 아이콘이다. 문구를 갖지 않으므로 aria-label 을 반드시 준다(PaginationPrevious · PaginationNext 의 필수 속성).
 * - 눌리는 크기는 버튼 icon(36px)과 같다. 쪽 번호가 많으면 Ellipsis 로 줄인다.
 */
function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return <nav data-slot="pagination" className={cn("mx-auto flex w-full justify-center", className)} {...props} />
}

function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="pagination-content" className={cn("flex flex-row items-center gap-1", className)} {...props} />
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

type PaginationLinkProps = {
  isActive?: boolean
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a">

function PaginationLink({ className, isActive, size = "icon", ...props }: PaginationLinkProps) {
  return (
    <a
      aria-current={isActive ? "page" : undefined}
      data-slot="pagination-link"
      data-active={isActive}
      className={cn(
        buttonVariants({ variant: isActive ? "secondary" : "ghost", size }),
        isActive && "font-title text-fg",
        className
      )}
      {...props}
    />
  )
}

function PaginationPrevious({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof PaginationLink>, "aria-label"> & { "aria-label": string }) {
  return (
    <PaginationLink data-slot="pagination-previous" size="icon" className={className} {...props}>
      {children ?? <ChevronLeftIcon />}
    </PaginationLink>
  )
}

function PaginationNext({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof PaginationLink>, "aria-label"> & { "aria-label": string }) {
  return (
    <PaginationLink data-slot="pagination-next" size="icon" className={className} {...props}>
      {children ?? <ChevronRightIcon />}
    </PaginationLink>
  )
}

function PaginationEllipsis({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span aria-hidden data-slot="pagination-ellipsis" className={cn("flex size-control-md items-center justify-center text-fg-tertiary", className)} {...props}>
      <MoreHorizontalIcon className="size-4" />
    </span>
  )
}

export { Pagination, PaginationContent, PaginationLink, PaginationItem, PaginationPrevious, PaginationNext, PaginationEllipsis }
