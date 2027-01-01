"use client"

import * as React from "react"
import { EyeIcon, EyeOffIcon } from "lucide-react"

import { AppBar, AppBarBack, AppBarLeading } from "@/components/ui/app-bar"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldError, FieldGroup, FieldLabel, FieldSeparator } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { SocialButton, SocialButtonGroup, type SocialButtonProps } from "@/components/ui/social-button"
import { cn } from "@/lib/ds"

/*
 * 로그인 화면. 이메일과 비밀번호, 로그인 유지, 찾기 · 가입 링크, 간편 로그인을 담는다.
 *   <LoginScreen brand="서비스 이름" onSubmit={signIn} links={{ find: "/find", join: "/join" }} />
 * - onSubmit 이 글자를 돌려주면 그 글자를 오류로 보여 준다. 기다리는 동안 버튼은 로딩 상태다.
 * - 간편 로그인은 socials 를 줄 때만 보인다. 심볼(icon)은 회사가 주는 공식 파일을 넣는다.
 */
type LoginValues = { email: string; password: string; keep: boolean }

type LoginScreenProps = {
  /** 로고나 서비스 이름 */
  brand?: React.ReactNode
  /** 로그인 요청. 실패하면 보여 줄 문구를 돌려준다 */
  onSubmit?: (values: LoginValues) => Promise<string | void> | string | void
  /** 주면 왼쪽 위에 뒤로 가기가 보인다 */
  onBack?: () => void
  links?: { find: string; join: string }
  socials?: { provider: SocialButtonProps["provider"]; label: string; icon: React.ReactNode; onClick?: () => void }[]
  className?: string
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginScreen({ brand = "서비스 이름", onSubmit, onBack, links = { find: "#", join: "#" }, socials, className }: LoginScreenProps) {
  const id = React.useId()
  const [values, setValues] = React.useState<LoginValues>({ email: "", password: "", keep: false })
  const [errors, setErrors] = React.useState<{ email?: string; password?: string; form?: string }>({})
  const [visible, setVisible] = React.useState(false)
  const [pending, setPending] = React.useState(false)
  const email = React.useRef<HTMLInputElement>(null)
  const password = React.useRef<HTMLInputElement>(null)

  const change = (patch: Partial<LoginValues>) => {
    setValues((v) => ({ ...v, ...patch }))
    setErrors((e) => ({ ...e, form: undefined, ...("email" in patch && { email: undefined }), ...("password" in patch && { password: undefined }) }))
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (pending) return
    const next = {
      email: !values.email.trim() ? "이메일을 입력해 주세요" : !EMAIL.test(values.email.trim()) ? "이메일을 name@example.com처럼 입력해 주세요" : undefined,
      password: !values.password ? "비밀번호를 입력해 주세요" : undefined,
    }
    setErrors(next)
    if (next.email) return email.current?.focus()
    if (next.password) return password.current?.focus()
    setPending(true)
    try {
      const failed = await onSubmit?.({ ...values, email: values.email.trim() })
      if (failed) {
        setErrors({ form: failed })
        password.current?.focus()
      }
    } catch {
      setErrors({ form: "로그인하지 못했어요. 잠시 후 다시 시도해 주세요" })
    } finally {
      setPending(false)
    }
  }

  const invalid = (field: "email" | "password") => Boolean(errors[field] || errors.form)
  const describedBy = (field: "email" | "password") => (errors[field] ? `${id}-${field}-error` : errors.form ? `${id}-form-error` : undefined)

  return (
    <div className={cn("@container flex min-h-dvh flex-col bg-bg text-fg", className)}>
      {onBack ? (
        <AppBar>
          <AppBarLeading>
            <AppBarBack label="뒤로" onClick={onBack} />
          </AppBarLeading>
        </AppBar>
      ) : null}
      <main className={cn("mx-auto flex w-full max-w-sm flex-1 flex-col gap-8 px-page pb-10 @2xl:justify-center @2xl:pt-10", onBack ? "pt-6" : "pt-[calc(--spacing(16)+var(--ds-safe-top,0px))]")}>
        <header className="flex flex-col gap-2 @2xl:items-center @2xl:text-center">
          <p className="text-body font-title text-brand-fg">{brand}</p>
          <h1 className="text-title-1">로그인</h1>
        </header>

        <form noValidate onSubmit={submit} className="flex flex-col gap-5">
          <FieldGroup className="gap-5">
            <Field data-invalid={invalid("email") || undefined}>
              <FieldLabel htmlFor={`${id}-email`}>이메일</FieldLabel>
              <Input
                ref={email}
                id={`${id}-email`}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="username"
                autoCapitalize="none"
                placeholder="예: name@example.com"
                className="h-control-xl"
                value={values.email}
                onChange={(e) => change({ email: e.target.value })}
                aria-invalid={invalid("email") || undefined}
                aria-describedby={describedBy("email")}
              />
              {errors.email ? <FieldError id={`${id}-email-error`}>{errors.email}</FieldError> : null}
            </Field>
            <Field data-invalid={invalid("password") || undefined}>
              <FieldLabel htmlFor={`${id}-password`}>비밀번호</FieldLabel>
              <InputGroup className="h-control-xl">
                <InputGroupInput
                  ref={password}
                  id={`${id}-password`}
                  name="password"
                  type={visible ? "text" : "password"}
                  autoComplete="current-password"
                  autoCapitalize="none"
                  placeholder="비밀번호를 입력해 주세요"
                  value={values.password}
                  onChange={(e) => change({ password: e.target.value })}
                  aria-invalid={invalid("password") || undefined}
                  aria-describedby={describedBy("password")}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton size="icon-sm" aria-label={visible ? "비밀번호 숨기기" : "비밀번호 보기"} onClick={() => setVisible((v) => !v)}>
                    {visible ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              {errors.password ? <FieldError id={`${id}-password-error`}>{errors.password}</FieldError> : null}
            </Field>
          </FieldGroup>

          <label className="flex min-h-6 w-fit items-center gap-2 text-body-sm">
            <Checkbox checked={values.keep} onCheckedChange={(v) => change({ keep: v === true })} />
            로그인 유지
          </label>

          {errors.form ? <FieldError id={`${id}-form-error`}>{errors.form}</FieldError> : null}
          <Button type="submit" size="xl" className="w-full" loading={pending}>로그인</Button>

          <nav aria-label="계정 도움" className="flex items-center justify-center text-body-sm text-fg-secondary">
            <a href={links.find} className="inline-flex min-h-11 items-center px-3 hover:text-fg hover:underline hover:underline-offset-4">비밀번호 찾기</a>
            <span aria-hidden="true" className="h-3 w-px bg-border-strong" />
            <a href={links.join} className="inline-flex min-h-11 items-center px-3 font-label text-fg hover:underline hover:underline-offset-4">회원가입</a>
          </nav>
        </form>

        {socials?.length ? (
          <section aria-label="간편 로그인" className="flex flex-col gap-5">
            <FieldSeparator>또는</FieldSeparator>
            <SocialButtonGroup size="xl">
              {socials.map(({ label, ...social }) => <SocialButton key={social.provider} {...social}>{label}</SocialButton>)}
            </SocialButtonGroup>
          </section>
        ) : null}
      </main>
    </div>
  )
}
