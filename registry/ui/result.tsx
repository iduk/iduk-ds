// @iduk-ds result v0.1.1
"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { CheckIcon } from "@/lib/ds-icons"
import { cn } from "@/lib/ds"

/*
 * 결과 화면. 요청을 처리한 뒤 어떻게 됐는지(완료 · 실패 · 주의 · 안내)를 한 화면으로 알린다.
 *   success 가입 · 결제 · 신청 완료    danger 실패(결제 실패 · 오류)    warning 점검 중 · 세션 만료 · 연결 끊김    info 404 · 안내
 * Empty 와의 구분: Empty 는 「보여 줄 것이 없음」(검색 0건 · 목록 없음 · 권한 없음), Result 는 「처리가 끝났음」이다. 둘을 섞지 않는다.
 * ResultActions 에 다음에 할 수 있는 일(홈으로 · 다시 시도)을 반드시 둔다. 주요 버튼은 하나이고 마지막(오른쪽)에 둔다.
 * layout="screen" 은 휴대폰 화면 하나를 통째로 쓰는 결과다. 아이콘과 글은 위쪽, 버튼은 화면 아래에 놓인다. 완료와 실패가 같은 자리에 나온다.
 *   남은 높이를 채우므로 세로 flex 틀(min-h-dvh flex flex-col) 안에 둔다. 기본값 inline 은 카드나 본문 가운데에 놓는 결과다.
 * 상태색은 상태 토큰이고 브랜드 입력의 영향을 받지 않는다. 색만으로 전하지 않는다: 원 안의 기호가 상태마다 다르고(체크 · 느낌표 · i) 제목 글자가 뜻을 말한다.
 * 알림: 아이콘과 글을 담은 ResultHeader 만 읽어 준다(danger 는 role="alert", 나머지는 "status"). 내역과 버튼은 넣지 않는다.
 *   페이지를 새로 열어 처음부터 그려진 화면이나, 제목으로 포커스를 옮기는 화면은 announce={false} 로 끈다. 켜 두면 두 번 읽는다.
 * 제목은 h2 이다. 화면의 제목 단계에 맞춰 asChild 로 바꾼다. 화면 안에서 결과로 바뀌었다면 제목에 포커스를 옮겨 읽어 준다(tabIndex={-1}).
 * 버튼은 나란히 놓인다. 좁은 틀에서는 폭을 나눠 채우고, 글자가 길어 안 들어가면 줄을 바꾼다. 넓은 틀(42rem 부터)에서는 글자 폭만큼만 차지하고 내용 바로 아래에 놓인다(컨테이너 쿼리). 문구는 넣어 두지 않고 children 으로 받는다.
 */
const resultVariants = cva("group/result @container flex w-full min-w-0 flex-1 flex-col items-center text-center text-balance", {
  variants: {
    status: { success: "", danger: "", warning: "", info: "" },
    layout: {
      inline: "justify-center gap-6 p-card py-10",
      screen: "justify-start gap-8 px-page pt-[clamp(2.5rem,12dvh,5rem)] pb-[calc(--spacing(4)+var(--ds-safe-bottom,0px))]",
    },
  },
  defaultVariants: { status: "success", layout: "inline" },
})

const mediaVariants = cva("mb-2 flex size-14 shrink-0 items-center justify-center rounded-full text-[1.75rem] group-data-[layout=screen]/result:mb-3 group-data-[layout=screen]/result:size-16 group-data-[layout=screen]/result:text-[2rem] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1em]", {
  variants: {
    status: {
      success: "bg-success-solid text-success-on-solid",
      danger: "bg-danger-solid text-danger-on-solid",
      warning: "bg-warning-bg text-warning-fg",
      info: "bg-surface-muted text-fg-secondary",
    },
  },
  defaultVariants: { status: "success" },
})

type ResultStatus = NonNullable<VariantProps<typeof resultVariants>["status"]>

const ResultContext = React.createContext<{ status: ResultStatus; announce: boolean }>({ status: "success", announce: true })

/* 원 안에 놓는 느낌표와 i. 아이콘 파일의 것은 자기 틀을 갖고 있어 원과 겹친다. 굵기 · 끝 모양은 theme.css 의 아이콘 규칙(svg.lucide)을 따른다 */
function Glyph({ d }: { d: string }) {
  return (
    <svg className="lucide" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  )
}

const defaultIcons: Record<ResultStatus, React.ReactNode> = {
  success: <CheckIcon />,
  danger: <Glyph d="M12 4v10M12 19.5h.01" />,
  warning: <Glyph d="M12 4v10M12 19.5h.01" />,
  info: <Glyph d="M12 10v10M12 4.5h.01" />,
}

function Result({
  className,
  status = "success",
  layout = "inline",
  announce = true,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof resultVariants> & {
    /** 결과로 바뀌었을 때 스크린 리더가 제목과 설명을 읽어 준다. 처음부터 그려진 화면은 false */
    announce?: boolean
  }) {
  const current: ResultStatus = status ?? "success"
  return (
    <ResultContext.Provider value={{ status: current, announce }}>
      <div
        data-slot="result"
        data-status={current}
        data-layout={layout ?? "inline"}
        className={cn(resultVariants({ status: current, layout }), className)}
        {...props}
      />
    </ResultContext.Provider>
  )
}

function ResultHeader({ className, ...props }: React.ComponentProps<"div">) {
  const { status, announce } = React.useContext(ResultContext)
  return <div data-slot="result-header" role={announce ? (status === "danger" ? "alert" : "status") : undefined} className={cn("flex max-w-sm min-w-0 flex-col items-center gap-2", className)} {...props} />
}

/** 상태 아이콘 칸. children 이 없으면 상태에 맞는 아이콘을 넣는다. 아이콘은 꾸밈이라 스크린 리더는 읽지 않는다. */
function ResultMedia({ className, children, ...props }: React.ComponentProps<"div">) {
  const { status } = React.useContext(ResultContext)
  return (
    <div data-slot="result-media" aria-hidden="true" className={cn(mediaVariants({ status }), className)} {...props}>
      {children ?? defaultIcons[status]}
    </div>
  )
}

function ResultTitle({ className, asChild = false, ...props }: React.ComponentProps<"h2"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "h2"
  return <Comp data-slot="result-title" className={cn("text-title-3 text-fg group-data-[layout=screen]/result:text-title-2", className)} {...props} />
}

function ResultDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="result-description" className={cn("text-body-sm text-fg-tertiary group-data-[layout=screen]/result:text-body [&>a]:text-brand-fg [&>a]:underline [&>a]:underline-offset-4", className)} {...props} />
}

/** 결제 번호 · 금액 같은 처리 내용. 항목 이름과 값을 한 줄씩 보인다. 줄마다 선을 긋지 않는다. */
function ResultDetails({ className, ...props }: React.ComponentProps<"dl">) {
  return <dl data-slot="result-details" className={cn("flex w-full max-w-sm flex-col gap-3 text-left text-body-sm @max-2xl:group-data-[layout=screen]/result:max-w-none", className)} {...props} />
}

function ResultDetail({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="result-detail" className={cn("flex items-baseline justify-between gap-4", className)} {...props} />
}

function ResultDetailLabel({ className, ...props }: React.ComponentProps<"dt">) {
  return <dt data-slot="result-detail-label" className={cn("shrink-0 text-fg-tertiary", className)} {...props} />
}

function ResultDetailValue({ className, ...props }: React.ComponentProps<"dd">) {
  return <dd data-slot="result-detail-value" className={cn("min-w-0 text-right break-words tabular-nums text-fg", className)} {...props} />
}

/** 다음 행동. 버튼이 나란히 놓인다. 좁으면 폭을 나눠 채우고, 글자가 길면 줄을 바꾼다. layout="screen" 이면 화면 아래에 놓인다. */
function ResultActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="result-actions"
      className={cn("flex w-full max-w-sm flex-wrap justify-center gap-2 @max-2xl:group-data-[layout=screen]/result:mt-auto group-data-[layout=screen]/result:max-w-none [&>*]:grow [&>*]:basis-[calc(50%-0.25rem)] @2xl:mt-0 @2xl:max-w-none @2xl:[&>*]:grow-0 @2xl:[&>*]:basis-auto", className)}
      {...props}
    />
  )
}

export {
  Result,
  ResultHeader,
  ResultMedia,
  ResultTitle,
  ResultDescription,
  ResultDetails,
  ResultDetail,
  ResultDetailLabel,
  ResultDetailValue,
  ResultActions,
  resultVariants,
}
