// @iduk-ds table v0.4.0
"use client"

import * as React from "react"

import { cn } from "@/lib/ds"
import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon } from "@/lib/ds-icons"

/*
 * 표. 구조는 shadcn table 과 같다(Table 은 가로 스크롤 상자로 감싼다).
 * 밀도: 머리 행 36px(h-row-head), 본문 행 40px(h-row), 셀 좌우 12px(px-cell), 글자 text-body-sm.
 * 윤곽: 상자로 감싸지 않는다. 머리 위 2px 선(fg)과 머리 아래 1px 선(fg)으로 표의 시작을, 합계 위 1px 선(fg)으로 계산이 끝난 곳을 알린다.
 * 바깥에 이미 상단선이 있으면 겹치지 않게 한다: 카드 안은 머리 위 선이 1px 이다. 숫자 칸(tabular-nums)은 줄을 바꾸지 않는다.
 * 머리 글자는 fg, 행 구분은 border, hover 는 surface-hover, 선택(data-state="selected")은 surface-muted.
 * 정렬: 머리 칸에 sort 와 onSort 를 주면 칸 이름이 버튼이 된다. 정렬할 수 있는 칸에만 위아래 화살표가 보이고, 지금 정렬한 칸은 화살표 하나만 남는다.
 *   지금 방향은 aria-sort 로 알린다. 행을 다시 늘어놓는 일은 프로젝트가 한다.
 * 숫자 열은 오른쪽 정렬(text-right)로 두고 자릿수를 맞춘다(tabular-nums). 문구를 갖지 않는다. 표 설명은 TableCaption.
 */
function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div data-slot="table-container" className="relative w-full overflow-x-auto">
      <table data-slot="table" className={cn("w-full caption-bottom text-body-sm text-fg", className)} {...props} />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn("border-t-2 border-fg in-data-[slot=card]:border-t [&_tr]:h-row-head [&_tr]:border-fg [&_tr]:hover:bg-transparent", className)} {...props} />
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={cn("[&:has(+tfoot)_tr:last-child]:border-0", className)} {...props} />
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return <tfoot data-slot="table-footer" className={cn("border-t border-fg font-label [&_tr]:hover:bg-transparent", className)} {...props} />
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn("group/row h-row border-b border-border motion-safe:transition-colors hover:bg-surface-hover data-[state=selected]:bg-surface-muted", className)}
      {...props}
    />
  )
}

type CellOptions = {
  /** 숫자 열. 오른쪽 정렬 + tabular-nums. 머리 칸에도 같이 준다. */
  numeric?: boolean
  /** 긴 글 열. 이 칸만 줄을 바꾼다(폭 12~20rem). 나머지 칸은 줄을 바꾸지 않는다. */
  wrap?: boolean
  /** 옆으로 스크롤해도 제자리에 둔다. 열이 여럿이면 `left-*` · `right-*` 로 자리를 준다. */
  pin?: "start" | "end"
}

// 칸 바로 아래의 컨트롤은 글줄 기준선이 아니라 가운데에 맞춘다. 두 개 이상 놓을 때는 flex items-center 로 한 번 감싼다.
// (Tailwind 가 클래스를 찾으려면 문자열 전체가 한 줄로 있어야 한다)
const CONTROL_MIDDLE = "[&>:is(button,[role=checkbox],[role=switch],[role=radio],[data-slot=button],[data-slot=badge],[data-slot=avatar],[data-slot=stepper],img,svg)]:align-middle"

// 열 규칙 3가지(숫자 · 긴 글 · 고정)를 머리와 본문 칸이 같이 쓴다. 칸마다 다르면 머리와 본문이 어긋난다.
function cellOptions({ numeric, wrap, pin }: CellOptions) {
  return cn(
    numeric && "text-right tabular-nums",
    wrap && "min-w-48 max-w-80 whitespace-normal",
    pin && "sticky z-1 bg-surface group-hover/row:bg-surface-hover group-data-[state=selected]/row:bg-surface-muted",
    pin === "start" && "left-0 shadow-[inset_-1px_0_0_var(--color-border)]",
    pin === "end" && "right-0 shadow-[inset_1px_0_0_var(--color-border)]"
  )
}

type TableSort = "none" | "ascending" | "descending"

const SORT_ICON = { none: ChevronsUpDownIcon, ascending: ArrowUpIcon, descending: ArrowDownIcon }

function TableHead({
  className,
  numeric,
  wrap,
  pin,
  sort,
  onSort,
  children,
  ...props
}: React.ComponentProps<"th"> &
  CellOptions &
  (
    | { /** 지금 정렬 방향. 정렬할 수 있는 칸에만 준다. 정렬하지 않은 칸은 "none" */ sort: TableSort; /** 머리 칸을 눌렀을 때 */ onSort: () => void }
    | { sort?: undefined; onSort?: undefined }
  )) {
  const SortIcon = sort ? SORT_ICON[sort] : null
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-row-head px-cell py-1.5 text-left align-middle font-label whitespace-nowrap text-fg [&:has([role=checkbox])]:pr-0",
        CONTROL_MIDDLE,
        cellOptions({ numeric, wrap, pin }),
        pin && "group-hover/row:bg-surface",
        className
      )}
      {...props}
      // 정렬한 칸에만 방향을 알린다
      {...(sort ? { "aria-sort": sort === "none" ? undefined : sort } : {})}
    >
      {SortIcon ? (
        <button
          type="button"
          data-slot="table-sort"
          onClick={onSort}
          className={cn(
            "relative -mx-1.5 inline-flex min-h-6 items-center gap-1 rounded-control px-1.5 text-left motion-safe:transition-colors hover:bg-surface-hover active:bg-surface-pressed",
            "pointer-coarse:after:absolute pointer-coarse:after:-inset-y-2 pointer-coarse:after:inset-x-0"
          )}
        >
          {children}
          <SortIcon aria-hidden className={cn("size-[1.15em] shrink-0", sort === "none" ? "text-icon-subtle" : "text-fg")} />
        </button>
      ) : (
        children
      )}
    </th>
  )
}

function TableCell({ className, numeric, wrap, pin, ...props }: React.ComponentProps<"td"> & CellOptions) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "px-cell py-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0",
        CONTROL_MIDDLE,
        cellOptions({ numeric, wrap, pin }),
        className
      )}
      {...props}
    />
  )
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return <caption data-slot="table-caption" className={cn("mt-3 text-body-sm text-fg-tertiary", className)} {...props} />
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption, type TableSort }
