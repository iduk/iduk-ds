"use client"

import * as React from "react"

import { ActionBar, ActionBarActions } from "@/components/ui/action-bar"
import { Agreement, AgreementAll, AgreementItem } from "@/components/ui/agreement"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AppBar, AppBarBack, AppBarLeading, AppBarTitle } from "@/components/ui/app-bar"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { FormatInput } from "@/components/ui/format-input"
import { Input } from "@/components/ui/input"
import { Price, PriceOriginal, PriceRate, PriceRow, PriceValue } from "@/components/ui/price"
import { ProgressSteps } from "@/components/ui/progress"
import { RadioGroup, RadioGroupCard, RadioGroupCardContent, RadioGroupCardDescription, RadioGroupCardTitle } from "@/components/ui/radio-group"
import { Result, ResultActions, ResultDescription, ResultDetail, ResultDetailLabel, ResultDetails, ResultDetailValue, ResultHeader, ResultMedia, ResultTitle } from "@/components/ui/result"
import { CircleAlertIcon } from "@/lib/ds-icons"
import { cn } from "@/lib/ds"

/*
 * 신청 화면. 고르기 → 신청자 정보 → 약관 동의를 한 단계씩 묻고, 마치면 완료 화면을 보여 준다.
 *   <ApplyScreen options={options} terms={terms} onSubmit={apply} onBack={() => router.back()} onDone={() => router.push("/")} />
 * - onSubmit 이 글자를 돌려주면 그 글자를 오류로 보여 주고 머문다. 결제로 이어 가려면 onSubmit 안에서 결제 화면으로 옮기고 false 를 돌려준다(완료 화면을 건너뛴다).
 * - 하단 버튼은 늘 누를 수 있다. 빠진 것이 있으면 그 자리로 옮기고 무엇을 해야 하는지 알려 준다.
 * - 뒤로 가기는 앞 단계로 간다. 첫 단계에서는 onBack 을 부른다. 입력한 내용은 그대로 남는다.
 */
export type ApplyValues = { option: string; name: string; phone: string; birth: string; agreed: string[] }
type Option = { value: string; title: string; description?: string; price: number; originalPrice?: number }
type Term = { value: string; title: string; required?: boolean; href?: string }

type ApplyScreenProps = {
  title?: string
  options?: Option[]
  terms?: Term[]
  defaultValues?: Partial<ApplyValues>
  /** 보여 줄 단계. 「done」은 완료 화면이다 */
  defaultStep?: 1 | 2 | 3 | "done"
  onSubmit?: (values: ApplyValues) => Promise<string | boolean | void> | string | boolean | void
  onBack?: () => void
  onDone?: () => void
  className?: string
}

const OPTIONS: Option[] = [
  { value: "year", title: "12개월", description: "한 달에 8,250원", price: 99000, originalPrice: 144000 },
  { value: "half", title: "6개월", description: "한 달에 10,000원", price: 60000, originalPrice: 72000 },
  { value: "month", title: "1개월", description: "한 달씩 이용해요", price: 12000 },
]
const TERMS: Term[] = [
  { value: "service", title: "이용약관", required: true, href: "#" },
  { value: "privacy", title: "개인정보 수집 · 이용", required: true, href: "#" },
  { value: "marketing", title: "광고성 정보 수신", href: "#" },
]
const TITLES = ["이용권을 골라 주세요", "신청하는 분의 정보를 알려 주세요", "약관에 동의해 주세요"]
const TOTAL = TITLES.length

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`
const phoneText = (v: string) => v.replace(/^(\d{3})(\d{3,4})(\d{4})$/, "$1-$2-$3")

/** 있는 날짜이고 오늘보다 앞이면 만 나이, 아니면 null */
function ageOf(birth: string) {
  const [y, m, d] = [Number(birth.slice(0, 4)), Number(birth.slice(4, 6)), Number(birth.slice(6, 8))]
  const date = new Date(y, m - 1, d)
  const now = new Date()
  if (birth.length !== 8 || y < 1900 || date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d || date > now) return null
  return now.getFullYear() - y - (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d) ? 1 : 0)
}

type Errors = Partial<Record<keyof ApplyValues | "form", string>>

export function ApplyScreen({ title = "이용권 신청", options = OPTIONS, terms = TERMS, defaultValues, defaultStep = 1, onSubmit, onBack, onDone, className }: ApplyScreenProps) {
  const id = React.useId()
  const [step, setStep] = React.useState(defaultStep)
  const [values, setValues] = React.useState<ApplyValues>({ option: "", name: "", phone: "", birth: "", agreed: [], ...defaultValues })
  const [errors, setErrors] = React.useState<Errors>({})
  const [pending, setPending] = React.useState(false)
  const heading = React.useRef<HTMLHeadingElement>(null)
  const form = React.useRef<HTMLFormElement>(null)
  const root = React.useRef<HTMLDivElement>(null)
  const option = options.find((o) => o.value === values.option)

  // 단계가 바뀌면 맨 위에서 시작하고 제목을 읽어 준다
  const first = React.useRef(true)
  React.useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    root.current?.scrollIntoView({ block: "start" })
    heading.current?.focus({ preventScroll: true })
  }, [step])

  // 버튼을 눌러 오류가 나왔을 때만 첫 번째로 잘못된 칸으로 옮긴다. 고치는 중에는 옮기지 않는다
  const jump = React.useRef(false)
  React.useEffect(() => {
    if (jump.current) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    jump.current = false
  }, [errors])

  const change = (patch: Partial<ApplyValues>) => {
    if (pending) return // 보내는 동안 고치면 보낸 내용과 화면이 달라진다
    setValues((v) => ({ ...v, ...patch }))
    setErrors((e) => (Object.keys(patch).some((k) => e[k as keyof ApplyValues]) || e.form ? { ...e, form: undefined, ...Object.fromEntries(Object.keys(patch).map((k) => [k, undefined])) } : e))
  }

  const check = (): Errors => {
    if (step === 1) return { option: option ? undefined : "이용권을 하나 골라 주세요" }
    if (step === 2) {
      const age = ageOf(values.birth)
      return {
        name: values.name.trim() ? undefined : "이름을 입력해 주세요",
        birth: !values.birth ? "생년월일을 입력해 주세요" : age === null ? "생년월일 8자리를 다시 확인해 주세요" : age < 14 ? "만 14세 미만은 보호자의 동의가 필요해요. 고객센터로 문의해 주세요" : undefined,
        phone: !values.phone ? "휴대폰 번호를 입력해 주세요" : /^01\d{8,9}$/.test(values.phone) ? undefined : "휴대폰 번호를 다시 확인해 주세요",
      }
    }
    return { agreed: terms.every((t) => !t.required || values.agreed.includes(t.value)) ? undefined : "필수 약관에 동의해 주세요" }
  }

  const next = async (event: React.FormEvent) => {
    event.preventDefault()
    if (pending || step === "done") return
    const found = check()
    setErrors(found)
    jump.current = Object.values(found).some(Boolean)
    if (jump.current) return
    if (step < TOTAL) return setStep((step + 1) as 2 | 3)
    setPending(true)
    try {
      const failed = await onSubmit?.({ ...values, name: values.name.trim() })
      if (typeof failed === "string" && failed) setErrors({ form: failed })
      else if (failed !== false) setStep("done")
    } catch {
      setErrors({ form: "신청하지 못했어요. 잠시 후 다시 시도해 주세요" })
    } finally {
      setPending(false)
    }
  }
  const back = () => {
    if (pending) return
    setErrors({})
    if (step === 1 || step === "done") onBack?.()
    else setStep((step - 1) as 1 | 2)
  }

  if (step === "done") {
    return (
      <div ref={root} className={cn("@container flex min-h-dvh flex-col bg-bg text-fg", className)}>
        <Result layout="screen" announce={false}>
          <ResultHeader>
            <ResultMedia />
            <ResultTitle asChild><h1 ref={heading} tabIndex={-1} className="outline-none">신청을 마쳤어요</h1></ResultTitle>
            <ResultDescription>확인되면 문자로 알려 드려요</ResultDescription>
          </ResultHeader>
          <ResultDetails>
            {option ? <ResultDetail><ResultDetailLabel>이용권</ResultDetailLabel><ResultDetailValue>{option.title}</ResultDetailValue></ResultDetail> : null}
            {values.name ? <ResultDetail><ResultDetailLabel>신청자</ResultDetailLabel><ResultDetailValue>{values.name}</ResultDetailValue></ResultDetail> : null}
            {values.phone ? <ResultDetail><ResultDetailLabel>휴대폰 번호</ResultDetailLabel><ResultDetailValue>{phoneText(values.phone)}</ResultDetailValue></ResultDetail> : null}
          </ResultDetails>
          <ResultActions><Button size="xl" onClick={onDone}>확인</Button></ResultActions>
        </Result>
      </div>
    )
  }

  const invalid = (key: keyof ApplyValues) => (errors[key] ? { "aria-invalid": true, "aria-describedby": `${id}-${key}-error` } : {})

  return (
    <div ref={root} className={cn("@container flex min-h-dvh flex-col bg-bg text-fg", className)}>
      <AppBar>
        {step > 1 || onBack ? (
          <AppBarLeading>
            <AppBarBack label={step > 1 ? "이전 단계" : "뒤로"} onClick={back} />
          </AppBarLeading>
        ) : null}
        <AppBarTitle asChild><p>{title}</p></AppBarTitle>
      </AppBar>

      <form ref={form} noValidate onSubmit={next} className="mx-auto flex w-full max-w-lg flex-1 flex-col">
        <main className="flex flex-col gap-7 px-page pt-2 pb-8 @2xl:pt-6">
          <ProgressSteps aria-label="신청 단계" current={step} total={TOTAL} />
          <h1 ref={heading} tabIndex={-1} className="text-title-1 text-balance outline-none">{TITLES[step - 1]}</h1>

          {step === 1 ? (
            <div className="flex flex-col gap-2">
              <RadioGroup aria-label="이용권" value={values.option} onValueChange={(v) => change({ option: v })}>
                {options.map((o, i) => (
                  <RadioGroupCard key={o.value} value={o.value} layout="row" aria-describedby={errors.option ? `${id}-option-error` : undefined} aria-invalid={(errors.option && i === 0) || undefined}>
                    <RadioGroupCardContent>
                      <RadioGroupCardTitle>{o.title}</RadioGroupCardTitle>
                      {o.description ? <RadioGroupCardDescription>{o.description}</RadioGroupCardDescription> : null}
                    </RadioGroupCardContent>
                    <Price asChild>
                      <span>
                        {o.originalPrice ? <PriceOriginal label="정가" className="text-caption">{won(o.originalPrice)}</PriceOriginal> : null}
                        <PriceRow asChild className="text-body">
                          <span>
                            {o.originalPrice ? <PriceRate>{Math.round((1 - o.price / o.originalPrice) * 100)}%</PriceRate> : null}
                            <PriceValue className="text-body">{won(o.price)}</PriceValue>
                          </span>
                        </PriceRow>
                      </span>
                    </Price>
                  </RadioGroupCard>
                ))}
              </RadioGroup>
              {errors.option ? <FieldError id={`${id}-option-error`}>{errors.option}</FieldError> : null}
            </div>
          ) : null}

          {step === 2 ? (
            <FieldGroup className="gap-6">
              <Field data-invalid={errors.name ? true : undefined}>
                <FieldLabel htmlFor={`${id}-name`}>이름</FieldLabel>
                <Input id={`${id}-name`} name="name" autoComplete="name" placeholder="예: 홍길동" className="h-control-xl" value={values.name} onChange={(e) => change({ name: e.target.value })} {...invalid("name")} />
                {errors.name ? <FieldError id={`${id}-name-error`}>{errors.name}</FieldError> : null}
              </Field>
              <Field data-invalid={errors.birth ? true : undefined}>
                <FieldLabel htmlFor={`${id}-birth`}>생년월일</FieldLabel>
                <FormatInput id={`${id}-birth`} name="birth" size="xl" format="0000.00.00" autoComplete="bday" placeholder="예: 19900101" value={values.birth} onValueChange={(v) => change({ birth: v })} {...invalid("birth")} />
                {errors.birth ? <FieldError id={`${id}-birth-error`}>{errors.birth}</FieldError> : null}
              </Field>
              <Field data-invalid={errors.phone ? true : undefined}>
                <FieldLabel htmlFor={`${id}-phone`}>휴대폰 번호</FieldLabel>
                <FormatInput id={`${id}-phone`} name="phone" size="xl" format="000-0000-0000" autoComplete="tel-national" placeholder="숫자만 입력해 주세요" value={values.phone} onValueChange={(v) => change({ phone: v })} {...invalid("phone")} />
                {errors.phone ? <FieldError id={`${id}-phone-error`}>{errors.phone}</FieldError> : <FieldDescription>신청 결과를 문자로 알려 드려요</FieldDescription>}
              </Field>
            </FieldGroup>
          ) : null}

          {step === 3 ? (
            <div className="flex flex-col gap-2">
              <Agreement aria-label="약관 동의" values={terms.map((t) => t.value)} value={values.agreed} onValueChange={(agreed) => change({ agreed })}>
                <AgreementAll>전체 동의 (선택 포함)</AgreementAll>
                {terms.map((t) => {
                  const missing = Boolean(errors.agreed && t.required && !values.agreed.includes(t.value))
                  return (
                    <AgreementItem
                      key={t.value}
                      value={t.value}
                      required={t.required}
                      tag={t.required ? "(필수)" : "(선택)"}
                      action={t.href ? <a href={t.href} aria-label={`${t.title} 보기`} className="text-fg-tertiary underline underline-offset-4">보기</a> : undefined}
                      aria-invalid={missing || undefined}
                      aria-describedby={missing ? `${id}-agreed-error` : undefined}
                    >
                      {t.title}
                    </AgreementItem>
                  )
                })}
              </Agreement>
              {errors.agreed ? <FieldError id={`${id}-agreed-error`}>{errors.agreed}</FieldError> : null}
            </div>
          ) : null}

          {errors.form ? (
            <Alert variant="danger">
              <CircleAlertIcon />
              <AlertDescription>{errors.form}</AlertDescription>
            </Alert>
          ) : null}
        </main>

        <ActionBar className="@2xl:static @2xl:mt-0">
          <ActionBarActions>
            <Button type="submit" size="xl" className="flex-1" loading={pending}>{step === TOTAL ? "신청하기" : "다음"}</Button>
          </ActionBarActions>
        </ActionBar>
      </form>
    </div>
  )
}
