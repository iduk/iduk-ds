"use client"

import * as React from "react"

import { ActionBar, ActionBarActions } from "@/components/ui/action-bar"
import { AppBar, AppBarBack, AppBarLeading, AppBarTitle } from "@/components/ui/app-bar"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { FieldError } from "@/components/ui/field"
import { PriceValue } from "@/components/ui/price"
import { RadioGroup, RadioGroupCard, RadioGroupCardContent, RadioGroupCardDescription, RadioGroupCardTitle } from "@/components/ui/radio-group"
import { Result, ResultActions, ResultDescription, ResultDetail, ResultDetailLabel, ResultDetails, ResultDetailValue, ResultHeader, ResultMedia, ResultTitle } from "@/components/ui/result"
import { cn } from "@/lib/ds"

/*
 * 결제 화면. 결제할 내용, 신청자, 결제 수단, 금액, 환불 기준, 동의를 한 화면에서 확인하고 결제한다. 완료와 실패 화면까지 담는다.
 *   <CheckoutScreen order={order} buyer={buyer} methods={methods} onPay={pay} onDone={() => router.push("/")} />
 * - 결제 버튼을 누르기 전에 내용, 금액, 이용 기간, 환불 기준이 모두 보인다. 동의 칸은 미리 체크해 두지 않는다.
 * - onPay 가 성공하면 승인 번호를, 실패하면 { error } 를 돌려준다. 결제사 창을 띄우는 일은 onPay 안에서 한다.
 * - 넓은 폭은 금액과 결제 버튼이 오른쪽에 따라온다. 좁은 폭은 결제 버튼이 화면 아래에 붙는다.
 */
type Order = {
  name: string
  period: string
  /** 할인 전 금액부터 할인까지 차례로. 할인은 음수로 적는다. 합계는 여기서 더한다 */
  lines: { label: string; amount: number }[]
  refunds: string[]
}
type Method = { value: string; title: string; description?: string }
type PayResult = { number?: string; error?: string }

type CheckoutScreenProps = {
  order?: Order
  buyer?: { name: string; phone: string }
  methods?: Method[]
  /** 처음에 골라 둘 결제 수단. 마지막에 쓴 수단을 준다 */
  defaultMethod?: string
  /** 처음에 보여 줄 모습 */
  defaultView?: "form" | "done" | "failed"
  onPay?: (method: string) => Promise<PayResult | void> | PayResult | void
  onEditBuyer?: () => void
  onBack?: () => void
  onDone?: () => void
  onReceipt?: () => void
  className?: string
}

const ORDER: Order = {
  name: "12개월 이용권",
  period: "결제한 날부터 12개월",
  lines: [{ label: "정가", amount: 144000 }, { label: "할인", amount: -45000 }],
  refunds: ["결제하고 7일 안에 이용하지 않았다면 전액 환불해 드려요", "이용을 시작했다면 이용한 기간을 빼고 환불해 드려요", "자동으로 다시 결제되지 않아요"],
}
const BUYER = { name: "홍길동", phone: "010-1234-5678" }
const METHODS: Method[] = [
  { value: "card", title: "신용 · 체크카드" },
  { value: "easy", title: "간편 결제" },
  { value: "bank", title: "계좌이체" },
  { value: "phone", title: "휴대폰 결제", description: "다음 달 통신 요금에 함께 청구돼요" },
]

const won = (n: number) => `${n < 0 ? "-" : ""}${Math.abs(n).toLocaleString("ko-KR")}원`

function Section({ title, action, children, className }: { title: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  const id = React.useId()
  return (
    <section aria-labelledby={id} className={cn("flex flex-col gap-3", className)}>
      <div className="flex min-h-8 items-center justify-between gap-3">
        <h2 id={id} className="text-title-3">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="shrink-0 text-fg-tertiary">{label}</dt>
      <dd className="min-w-0 text-right text-fg tabular-nums">{children}</dd>
    </div>
  )
}

export function CheckoutScreen({ order = ORDER, buyer = BUYER, methods = METHODS, defaultMethod, defaultView = "form", onPay, onEditBuyer, onBack, onDone, onReceipt, className }: CheckoutScreenProps) {
  const id = React.useId()
  const [view, setView] = React.useState(defaultView)
  const [method, setMethod] = React.useState(defaultMethod ?? "")
  const [agreed, setAgreed] = React.useState(false)
  const [errors, setErrors] = React.useState<{ method?: string; agreed?: string }>({})
  const [pending, setPending] = React.useState(false)
  const [number, setNumber] = React.useState("")
  const [reason, setReason] = React.useState("")
  const [unsure, setUnsure] = React.useState(false) // 응답을 받지 못해 결제됐는지 모르는 상태
  const heading = React.useRef<HTMLHeadingElement>(null)
  const root = React.useRef<HTMLDivElement>(null)
  const methodList = React.useRef<HTMLDivElement>(null)
  const agree = React.useRef<HTMLButtonElement>(null)
  const total = order.lines.reduce((sum, l) => sum + l.amount, 0)

  // 결과로 바뀌면 맨 위에서 시작하고 제목을 읽어 준다
  const show = (next: typeof view) => {
    setView(next)
    requestAnimationFrame(() => {
      root.current?.scrollIntoView({ block: "start" })
      heading.current?.focus({ preventScroll: true })
    })
  }

  const pay = async (event: React.FormEvent) => {
    event.preventDefault()
    if (pending) return
    const next = { method: method ? undefined : "결제 수단을 골라 주세요", agreed: agreed ? undefined : "결제 내용을 확인하고 동의해 주세요" }
    setErrors(next)
    if (next.method) return methodList.current?.querySelector<HTMLElement>('[role="radio"]')?.focus()
    if (next.agreed) return agree.current?.focus()
    setPending(true)
    try {
      const result = await onPay?.(method)
      setUnsure(false)
      if (result?.error) {
        setReason(result.error)
        show("failed")
      } else {
        setNumber(result?.number ?? "")
        show("done")
      }
    } catch {
      // 결제는 됐는데 응답만 끊겼을 수 있다. 빠져나가지 않았다고 말하지 않는다
      setUnsure(true)
      show("failed")
    } finally {
      setPending(false)
    }
  }

  if (view !== "form") {
    const done = view === "done"
    return (
      <div ref={root} className={cn("@container flex min-h-dvh flex-col bg-bg text-fg", className)}>
        <Result layout="screen" status={done ? "success" : unsure ? "warning" : "danger"} announce={false}>
          <ResultHeader>
            <ResultMedia />
            <ResultTitle asChild><h1 ref={heading} tabIndex={-1} className="outline-none">{done ? "결제를 마쳤어요" : unsure ? "결제 결과를 확인하지 못했어요" : "결제하지 못했어요"}</h1></ResultTitle>
            <ResultDescription>{done ? "지금부터 바로 이용할 수 있어요" : unsure ? "결제됐을 수도 있어요. 다시 결제하기 전에 결제 내역을 먼저 확인해 주세요" : reason || "금액은 빠져나가지 않았어요. 결제 수단을 확인하고 다시 시도해 주세요"}</ResultDescription>
          </ResultHeader>
          {done ? (
            <ResultDetails>
              <ResultDetail><ResultDetailLabel>이용권</ResultDetailLabel><ResultDetailValue>{order.name}</ResultDetailValue></ResultDetail>
              <ResultDetail><ResultDetailLabel>결제 금액</ResultDetailLabel><ResultDetailValue>{won(total)}</ResultDetailValue></ResultDetail>
              {method ? <ResultDetail><ResultDetailLabel>결제 수단</ResultDetailLabel><ResultDetailValue>{methods.find((m) => m.value === method)?.title}</ResultDetailValue></ResultDetail> : null}
              {number ? <ResultDetail><ResultDetailLabel>결제 번호</ResultDetailLabel><ResultDetailValue>{number}</ResultDetailValue></ResultDetail> : null}
            </ResultDetails>
          ) : null}
          <ResultActions>
            {done ? (
              <>
                {onReceipt ? <Button variant="outline" size="xl" onClick={onReceipt}>영수증 보기</Button> : null}
                <Button size="xl" onClick={onDone}>홈으로</Button>
              </>
            ) : (
              <Button size="xl" variant={unsure ? "outline" : "default"} onClick={() => show("form")}>{unsure ? "결제 화면으로 돌아가기" : "다시 결제하기"}</Button>
            )}
          </ResultActions>
        </Result>
      </div>
    )
  }

  const payButton = <Button type="submit" size="xl" className="flex-1 tabular-nums" loading={pending}>{won(total)} 결제하기</Button>

  return (
    <div ref={root} className={cn("@container flex min-h-dvh flex-col bg-bg text-fg", className)}>
      <AppBar>
        {onBack ? (
          <AppBarLeading>
            <AppBarBack label="뒤로" onClick={onBack} />
          </AppBarLeading>
        ) : null}
        <AppBarTitle ref={heading} tabIndex={-1} className="outline-none">결제</AppBarTitle>
      </AppBar>

      <form noValidate onSubmit={pay} className="flex flex-1 flex-col">
        <main className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-9 px-page pt-3 pb-8 @2xl:grid-cols-[minmax(0,1fr)_20rem] @2xl:gap-x-12 @2xl:px-8 @2xl:pt-6 @2xl:pb-16">
          <div className="flex min-w-0 flex-col gap-9">
            <Section title="신청 내용">
              <div className="flex flex-col gap-1 rounded-xl bg-surface-subtle p-card">
                <p className="text-body font-title">{order.name}</p>
                <p className="text-body-sm text-fg-secondary">{order.period}</p>
              </div>
            </Section>

            <Section title="신청자" action={onEditBuyer ? <Button variant="outline" size="sm" onClick={onEditBuyer} type="button">변경</Button> : null}>
              <dl className="flex flex-col gap-2.5 text-body-sm">
                <Row label="이름">{buyer.name}</Row>
                <Row label="휴대폰 번호">{buyer.phone}</Row>
              </dl>
            </Section>

            <Section title="결제 수단">
              <RadioGroup
                ref={methodList}
                aria-label="결제 수단"
                value={method}
                onValueChange={(v) => {
                  if (pending) return // 결제하는 동안 바꾸면 완료 화면의 결제 수단이 달라진다
                  setMethod(v)
                  setErrors((e) => ({ ...e, method: undefined }))
                }}
                className="gap-2"
              >
                {methods.map((m) => (
                  <RadioGroupCard key={m.value} value={m.value} layout="row" aria-describedby={errors.method ? `${id}-method-error` : undefined}>
                    <RadioGroupCardContent>
                      <RadioGroupCardTitle>{m.title}</RadioGroupCardTitle>
                      {m.description ? <RadioGroupCardDescription>{m.description}</RadioGroupCardDescription> : null}
                    </RadioGroupCardContent>
                  </RadioGroupCard>
                ))}
              </RadioGroup>
              {errors.method ? <FieldError id={`${id}-method-error`}>{errors.method}</FieldError> : null}
            </Section>
          </div>

          <div className="flex min-w-0 flex-col gap-9 @2xl:sticky @2xl:top-20 @2xl:gap-6 @2xl:self-start">
            <Section title="결제 금액">
              <dl className="flex flex-col gap-2.5 text-body-sm">
                {order.lines.map((l) => <Row key={l.label} label={l.label}>{won(l.amount)}</Row>)}
                <div className="mt-1.5 flex items-baseline justify-between gap-4 border-t border-border pt-4">
                  <dt className="text-body font-title">총 결제 금액</dt>
                  <dd className="tabular-nums"><PriceValue size="lg" unit="원">{total.toLocaleString("ko-KR")}</PriceValue></dd>
                </div>
              </dl>
            </Section>

            <Section title="환불 기준">
              <ul className="flex list-disc flex-col gap-1.5 pl-5 text-body-sm text-fg-secondary marker:text-fg-tertiary">
                {order.refunds.map((text) => <li key={text}>{text}</li>)}
              </ul>
            </Section>

            <div className="flex flex-col gap-2">
              <label className="flex min-h-14 items-center gap-3 rounded-lg bg-surface-subtle px-3.5 py-3 text-body-sm font-label">
                <Checkbox
                  ref={agree}
                  checked={agreed}
                  onCheckedChange={(v) => {
                    setAgreed(v === true)
                    setErrors((e) => ({ ...e, agreed: undefined }))
                  }}
                  aria-required
                  aria-invalid={errors.agreed ? true : undefined}
                  aria-describedby={errors.agreed ? `${id}-agreed-error` : undefined}
                />
                결제 내용과 환불 기준을 확인했고 결제에 동의해요
              </label>
              {errors.agreed ? <FieldError id={`${id}-agreed-error`}>{errors.agreed}</FieldError> : null}
            </div>

            <div className="hidden @2xl:flex">{payButton}</div>
          </div>
        </main>

        <ActionBar className="@2xl:hidden">
          <ActionBarActions>{payButton}</ActionBarActions>
        </ActionBar>
      </form>
    </div>
  )
}
