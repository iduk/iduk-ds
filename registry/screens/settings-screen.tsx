"use client"

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { BellIcon, LockKeyholeIcon, MonitorIcon, TicketIcon, UserIcon } from "lucide-react"

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { AppBar, AppBarBack, AppBarLeading, AppBarTitle } from "@/components/ui/app-bar"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { List, ListItem, ListRow, ListRowContent, ListRowDescription, ListRowLeading, ListRowTitle, ListRowTrailing } from "@/components/ui/list-row"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/toast"
import { ChevronRightIcon } from "@/lib/ds-icons"
import { cn } from "@/lib/ds"

/*
 * 설정 화면. 넓은 폭은 「왼쪽 분류 + 오른쪽 내용」, 좁은 폭은 「분류 목록 → 내용」 두 단계로 바뀐다.
 *   <SettingsScreen defaultValues={settings} onChange={(patch) => api.save(patch)} onDeleteAccount={deleteAccount} />
 * - 저장 방식은 컨트롤 종류로 나눈다. 스위치 · 선택은 바꾸는 즉시, 글자를 쓰는 폼은 저장 버튼을 누를 때 onChange 를 부른다.
 *   onChange 가 실패(reject)하면 바꾸기 전 값으로 되돌리고 알린다. 알림(toast)은 앱에 <Toaster /> 가 있어야 보인다.
 * - 테마를 고르면 html 에 light · dark 클래스를 붙인다. 이미 쓰는 테마 도구(next-themes 등)가 있으면 onThemeChange 를 넘긴다.
 * - 쓰지 않는 분류는 SECTIONS 에서 지운다.
 */
type SectionId = "profile" | "alerts" | "display" | "privacy" | "plan"
export type Theme = "light" | "dark" | "system"

const SECTIONS: { id: SectionId; title: string; icon: ReactNode }[] = [
  { id: "profile", title: "프로필", icon: <UserIcon /> },
  { id: "alerts", title: "알림", icon: <BellIcon /> },
  { id: "display", title: "화면", icon: <MonitorIcon /> },
  { id: "privacy", title: "개인정보", icon: <LockKeyholeIcon /> },
  { id: "plan", title: "이용권", icon: <TicketIcon /> },
]
const THEME_LABEL: Record<Theme, string> = { light: "밝게", dark: "어둡게", system: "기기 설정" }
const SIZE_LABEL = ["작게", "보통", "크게"]
const KEEP_LABEL: Record<string, string> = { "3": "3개월", "6": "6개월", "12": "1년" }
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const today = () => new Date().toLocaleDateString("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit" }).replace(/\.\s/g, ".").replace(/\.$/, "")
/** 바꾼 값과 알림 문구를 받는다. 저장에 실패하면 되돌리고 false 를 준다 */
type Save = (patch: Partial<SettingsValues>, message?: string) => Promise<boolean>

/* 바꾸는 즉시 저장하는 스위치 행. 행 전체를 눌러도 바뀐다 */
function SwitchRow({ title, description, checked, onCheckedChange, disabled, nested }: { title: string; description?: string; checked: boolean; onCheckedChange: (v: boolean) => void; disabled?: boolean; nested?: boolean }) {
  const id = useId()
  return (
    <ListItem>
      <ListRow asChild className={cn(nested && "pl-9 @2xl:pl-10", disabled && "text-fg-disabled")}>
        <label htmlFor={id}>
          <ListRowContent>
            <ListRowTitle id={`${id}-t`}>{title}</ListRowTitle>
            {description ? <ListRowDescription id={`${id}-d`} className="whitespace-normal">{description}</ListRowDescription> : null}
          </ListRowContent>
          <ListRowTrailing>
            <Switch id={id} checked={checked} disabled={disabled} onCheckedChange={onCheckedChange} aria-labelledby={`${id}-t`} aria-describedby={description ? `${id}-d` : undefined} />
          </ListRowTrailing>
        </label>
      </ListRow>
    </ListItem>
  )
}

/* 값을 고르는 행. 현재 값이 오른쪽에 보인다 */
function SelectRow({ title, description, value, onValueChange, options }: { title: string; description?: string; value: string; onValueChange: (v: string) => void; options: [string, string][] }) {
  const id = useId()
  return (
    <ListItem>
      <ListRow className="gap-4">
        <ListRowContent>
          <ListRowTitle id={`${id}-t`}>{title}</ListRowTitle>
          {description ? <ListRowDescription className="whitespace-normal">{description}</ListRowDescription> : null}
        </ListRowContent>
        <ListRowTrailing>
          <Select value={value} onValueChange={onValueChange}>
            <SelectTrigger size="sm" className="w-32" aria-labelledby={`${id}-t`}><SelectValue placeholder={`${title} 선택`} /></SelectTrigger>
            <SelectContent position="popper" align="end">{options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
          </Select>
        </ListRowTrailing>
      </ListRow>
    </ListItem>
  )
}

/* 묶음 제목 + 목록. 묶음마다 한 가지 일만 한다 */
function Group({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("flex flex-col", className)}>
      {title ? <h3 className="px-4 pb-1 text-body-sm font-label text-fg-tertiary @2xl:px-0">{title}</h3> : null}
      <List className="border-y border-border @2xl:rounded-lg @2xl:border [&_li]:last:border-b-0 @2xl:[&_[data-slot=list-row]]:px-5">{children}</List>
    </section>
  )
}

function ProfilePanel({ s, save, dirtyRef, onDelete }: { s: SettingsValues; save: Save; dirtyRef: { current: boolean }; onDelete?: () => void }) {
  const uid = useId()
  const saved0 = s.profile
  const [name, setName] = useState(saved0.name)
  const [email, setEmail] = useState(saved0.email)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [asking, setAsking] = useState(false)
  const [agree, setAgree] = useState(false)
  const [agreeError, setAgreeError] = useState(false)
  const emailRef = useRef<HTMLInputElement>(null)
  const agreeRef = useRef<HTMLButtonElement>(null)
  const dirty = name !== saved0.name || email !== saved0.email
  useEffect(() => { dirtyRef.current = dirty }, [dirty, dirtyRef])

  const submit = async () => {
    if (!EMAIL.test(email)) {
      setError("올바른 이메일 형식이 아니에요. @ 뒤에 도메인을 적어 주세요")
      emailRef.current?.focus()
      return
    }
    setError("")
    setBusy(true)
    await save({ profile: { name, email } })
    setBusy(false)
  }

  return (
    <div className="flex flex-col gap-8">
      <form
        noValidate
        onSubmit={(e) => { e.preventDefault(); void submit() }}
        className="mx-4 flex flex-col gap-5 @2xl:mx-0 @2xl:rounded-lg @2xl:border @2xl:border-border @2xl:p-5"
      >
        <div className="flex items-center gap-3">
          <Avatar size="lg"><AvatarFallback>{name.slice(-2) || "?"}</AvatarFallback></Avatar>
          <div className="min-w-0">
            <p className="truncate text-body font-title">{saved0.name}</p>
            <p className="truncate text-body-sm text-fg-tertiary">{saved0.email}</p>
          </div>
        </div>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor={`${uid}-name`}>이름</FieldLabel>
            <Input id={`${uid}-name`} placeholder="이름을 입력해 주세요" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </Field>
          <Field data-invalid={error ? true : undefined}>
            <FieldLabel htmlFor={`${uid}-email`}>이메일</FieldLabel>
            <Input ref={emailRef} id={`${uid}-email`} type="email" inputMode="email" autoComplete="email" placeholder="예: name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={error ? true : undefined} aria-describedby={error ? `${uid}-email-error` : undefined} />
            {error ? <FieldError id={`${uid}-email-error`}>{error}</FieldError> : null}
          </Field>
        </FieldGroup>
        <div className="flex flex-col items-center gap-3 @2xl:flex-row">
          <Button type="submit" size="lg" loading={busy} className="w-full @2xl:w-auto">저장</Button>
          {dirty && !busy ? <span className="text-body-sm text-fg-secondary" role="status">저장하지 않은 변경이 있어요</span> : null}
        </div>
      </form>

      <Group title="계정">
        <ListItem>
          <ListRow className="gap-4">
            <ListRowContent>
              <ListRowTitle>계정 삭제</ListRowTitle>
              <ListRowDescription className="whitespace-normal">프로필과 활동 기록을 모두 지워요</ListRowDescription>
            </ListRowContent>
            <ListRowTrailing><Button variant="outline" size="sm" onClick={() => { setAgree(false); setAgreeError(false); setAsking(true) }}>삭제</Button></ListRowTrailing>
          </ListRow>
        </ListItem>
      </Group>

      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent className="sm:max-w-[min(28rem,calc(100%-2rem))]">
          <AlertDialogHeader>
            <AlertDialogTitle>계정 삭제</AlertDialogTitle>
            <AlertDialogDescription>계정을 삭제할까요? 프로필, 활동 기록, 이용권이 모두 사라지고 복구할 수 없어요</AlertDialogDescription>
          </AlertDialogHeader>
          <Field data-invalid={agreeError ? true : undefined}>
            <div className="flex items-center gap-2">
              <Checkbox ref={agreeRef} id={`${uid}-agree`} checked={agree} onCheckedChange={(v) => { setAgree(v === true); setAgreeError(false) }} aria-invalid={agreeError ? true : undefined} />
              <Label htmlFor={`${uid}-agree`} className="font-body">위 내용을 확인했어요</Label>
            </div>
            {agreeError ? <FieldError>내용을 확인했다면 체크해 주세요</FieldError> : null}
          </Field>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={(e) => { if (!agree) { e.preventDefault(); setAgreeError(true); agreeRef.current?.focus(); return } onDelete?.() }}>삭제하기</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function AlertsPanel({ s, save }: { s: SettingsValues; save: Save }) {
  const toggle = (key: keyof SettingsValues, label: string) => (v: boolean) => void save({ [key]: v }, `${label} ${v ? "켰어요" : "껐어요"}`)
  return (
    <div className="flex flex-col gap-8">
      <Group title="앱 알림">
        <SwitchRow title="앱 알림 받기" description="끄면 아래 알림도 오지 않아요" checked={s.push} onCheckedChange={toggle("push", "앱 알림을")} />
        <SwitchRow nested title="댓글" checked={s.comment} disabled={!s.push} onCheckedChange={toggle("comment", "댓글 알림을")} />
        <SwitchRow nested title="멘션" checked={s.mention} disabled={!s.push} onCheckedChange={toggle("mention", "멘션 알림을")} />
      </Group>
      <Group title="이메일">
        <SwitchRow title="주간 요약" description="월요일 오전 9시에 보내요" checked={s.digest} onCheckedChange={toggle("digest", "주간 요약을")} />
      </Group>
      <Group title="광고성 정보">
        <SwitchRow
          title="혜택과 이벤트 소식 받기"
          description={s.marketing ? `${s.marketingDate}에 동의했어요` : "받지 않아도 서비스 이용에는 영향이 없어요"}
          checked={s.marketing}
          onCheckedChange={(v) => void save({ marketing: v, marketingDate: v ? today() : "" }, v ? "광고성 정보 수신에 동의했어요" : "수신 동의를 철회했어요")}
        />
      </Group>
    </div>
  )
}

function DisplayPanel({ s, save }: { s: SettingsValues; save: Save }) {
  const [size, setSize] = useState(s.size) // 끄는 동안의 값. 손을 떼면 저장한다
  return (
    <div className="flex flex-col gap-8">
      <Group title="테마">
        <ListItem>
          <ListRow className="flex-col items-stretch gap-3">
            <SegmentedControl fill aria-label="테마" value={s.theme} onValueChange={(v) => void save({ theme: v as Theme })}>
              {(Object.keys(THEME_LABEL) as Theme[]).map((t) => <SegmentedControlItem key={t} value={t}>{THEME_LABEL[t]}</SegmentedControlItem>)}
            </SegmentedControl>
          </ListRow>
        </ListItem>
      </Group>
      <Group title="글자 크기">
        <ListItem>
          <ListRow className="flex-col items-stretch gap-3">
            <div className="flex items-center justify-between text-body-sm"><span className="font-label">{SIZE_LABEL[size]}</span><span className="text-fg-tertiary">{["14px", "16px", "18px"][size]}</span></div>
            <Slider aria-label="글자 크기" min={0} max={2} step={1} value={[size]} onValueChange={([v]) => setSize(v)} onValueCommit={async ([v]) => { if (!(await save({ size: v }))) setSize(s.size) }} thumbLabels={["글자 크기"]} />
            <p className={cn("rounded-md bg-surface-subtle px-3 py-2.5 text-fg", ["text-body-sm", "text-body", "text-body-lg"][size])}>글자는 이 크기로 보여요</p>
          </ListRow>
        </ListItem>
      </Group>
      <Group title="언어">
        <SelectRow title="표시 언어" value={s.lang} onValueChange={(v) => void save({ lang: v })} options={[["ko", "한국어"], ["en", "English"]]} />
      </Group>
    </div>
  )
}

function PrivacyPanel({ s, save, onExport }: { s: SettingsValues; save: Save; onExport?: () => Promise<unknown> | void }) {
  const [busy, setBusy] = useState(false)
  const request = async () => {
    setBusy(true)
    try {
      await onExport?.()
      toast.success("요청했어요")
    } catch {
      toast.error("요청하지 못했어요. 다시 시도해 주세요")
    }
    setBusy(false)
  }
  return (
    <div className="flex flex-col gap-8">
      <Group title="활동 기록">
        <SelectRow title="보관 기간" description="지나면 자동으로 지워요" value={s.keep} onValueChange={(v) => void save({ keep: v })} options={Object.entries(KEEP_LABEL)} />
        <ListItem>
          <ListRow className="gap-4">
            <ListRowContent>
              <ListRowTitle>내 데이터 내려받기</ListRowTitle>
              <ListRowDescription className="whitespace-normal">파일이 준비되면 이메일로 알려요</ListRowDescription>
            </ListRowContent>
            <ListRowTrailing>
              <Button variant="outline" size="sm" loading={busy} onClick={() => void request()}>요청하기</Button>
            </ListRowTrailing>
          </ListRow>
        </ListItem>
      </Group>
      <Group title="로그인한 기기">
        {s.devices.length === 0 ? (
          <ListItem><ListRow><ListRowContent><ListRowDescription>다른 기기는 없어요</ListRowDescription></ListRowContent></ListRow></ListItem>
        ) : null}
        <ListItem>
          <ListRow>
            <ListRowContent><ListRowTitle>이 기기</ListRowTitle></ListRowContent>
            <ListRowTrailing><Badge variant="success">사용 중</Badge></ListRowTrailing>
          </ListRow>
        </ListItem>
        {s.devices.map((d) => (
          <ListItem key={d.id}>
            <ListRow className="gap-4">
              <ListRowContent><ListRowTitle>{d.name}</ListRowTitle><ListRowDescription>{d.seen}</ListRowDescription></ListRowContent>
              <ListRowTrailing>
                <Button variant="outline" size="sm" aria-label={`${d.name} 로그아웃`} onClick={() => void save({ devices: s.devices.filter((x) => x.id !== d.id) }, "로그아웃했어요")}>로그아웃</Button>
              </ListRowTrailing>
            </ListRow>
          </ListItem>
        ))}
      </Group>
    </div>
  )
}

function PlanPanel({ s, save }: { s: SettingsValues; save: Save }) {
  const [asking, setAsking] = useState(false)
  return (
    <div className="flex flex-col gap-8">
      <section className="mx-4 rounded-lg bg-surface-subtle p-5 @2xl:mx-0">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-body-sm text-fg-tertiary">현재 이용권</p>
            <p className="text-title-3 font-title">{s.plan.name}</p>
          </div>
          {s.cancelled ? <Badge variant="warning">해지 예정</Badge> : <Badge variant="success">이용 중</Badge>}
        </div>
      </section>
      <Group title="결제 정보">
        <ListItem><ListRow><ListRowContent><ListRowTitle>결제 금액</ListRowTitle><ListRowDescription>{s.plan.note}</ListRowDescription></ListRowContent><ListRowTrailing>{s.plan.price}</ListRowTrailing></ListRow></ListItem>
        <ListItem><ListRow><ListRowContent><ListRowTitle>{s.cancelled ? "이용 종료일" : "다음 결제일"}</ListRowTitle></ListRowContent><ListRowTrailing>{s.plan.next}</ListRowTrailing></ListRow></ListItem>
      </Group>
      <div className="px-4 @2xl:px-0">
        {s.cancelled
          ? <Button variant="outline" onClick={() => void save({ cancelled: false }, "해지를 취소했어요")}>해지 취소</Button>
          : <Button variant="outline" onClick={() => setAsking(true)}>이용권 해지</Button>}
      </div>
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent className="sm:max-w-[min(28rem,calc(100%-2rem))]">
          <AlertDialogHeader>
            <AlertDialogTitle>이용권 해지</AlertDialogTitle>
            <AlertDialogDescription>이용권을 해지할까요? 다음 결제일부터 요금을 청구하지 않고, {s.plan.next}까지는 그대로 쓸 수 있어요</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>유지하기</AlertDialogCancel>
            <AlertDialogAction onClick={() => void save({ cancelled: true }, "해지를 신청했어요")}>해지하기</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export type SettingsValues = {
  profile: { name: string; email: string }
  push: boolean; comment: boolean; mention: boolean; digest: boolean; marketing: boolean; marketingDate: string
  theme: Theme; size: number; lang: string; keep: string
  plan: { name: string; price: string; note: string; next: string }; cancelled: boolean
  devices: { id: string; name: string; seen: string }[]
}
const SAMPLE: SettingsValues = {
  profile: { name: "홍길동", email: "hong@example.com" },
  push: true, comment: true, mention: true, digest: false, marketing: false, marketingDate: "",
  theme: "system", size: 1, lang: "ko", keep: "6",
  plan: { name: "12개월 이용권", price: "99,000원", note: "한 달에 8,250원", next: "2027.12.22" }, cancelled: false,
  devices: [{ id: "d1", name: "노트북", seen: "마지막 접속 3일 전" }, { id: "d2", name: "태블릿", seen: "마지막 접속 2주 전" }],
}

type SettingsScreenProps = {
  defaultValues?: SettingsValues
  onChange?: (patch: Partial<SettingsValues>) => Promise<unknown> | void
  onThemeChange?: (theme: Theme) => void
  onExport?: () => Promise<unknown> | void
  onDeleteAccount?: () => void
  /** 화면을 나가는 뒤로 가기. 주면 좁은 폭의 분류 목록 위에 나온다 */
  onBack?: () => void
  className?: string
}

/** 테마 토큰은 light-dark() 라서 color-scheme 만 바꾸면 모든 색이 따라온다. 기기 설정은 둘 다 뗀다 */
function applyTheme(theme: Theme) {
  const html = document.documentElement
  html.classList.toggle("dark", theme === "dark")
  html.classList.toggle("light", theme === "light")
}

export function SettingsScreen({ defaultValues = SAMPLE, onChange, onThemeChange = applyTheme, onExport, onDeleteAccount, onBack, className }: SettingsScreenProps) {
  const [s, setS] = useState(defaultValues)
  const save: Save = async (patch, message = "저장했어요") => {
    const before = Object.fromEntries(Object.keys(patch).map((k) => [k, s[k as keyof SettingsValues]])) as Partial<SettingsValues>
    const apply = (p: Partial<SettingsValues>) => {
      setS((prev) => ({ ...prev, ...p }))
      if (p.theme) onThemeChange(p.theme)
    }
    if (!patch.profile) apply(patch) // 글자를 쓰는 폼은 저장이 끝난 뒤에 반영한다
    try {
      await onChange?.(patch)
      if (patch.profile) apply(patch)
      toast.success(message, { id: "settings-saved" })
      return true
    } catch {
      apply(before)
      toast.error("저장하지 못했어요. 다시 시도해 주세요", { id: "settings-saved" })
      return false
    }
  }
  const [section, setSection] = useState<SectionId | null>(null) // null = 좁은 화면의 분류 목록
  const [leaving, setLeaving] = useState<SectionId | "exit" | null | undefined>(undefined) // exit = 화면 나가기
  const dirtyRef = useRef(false)
  const navRef = useRef<HTMLElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const [wide, setWide] = useState(false) // 분류와 내용이 나란히 보이는 폭(@2xl, 42rem)인지
  const titleRef = useRef<HTMLHeadingElement>(null)
  const titleId = useId()
  const lastRef = useRef<SectionId>("profile") // 목록으로 돌아올 때 포커스를 받을 분류
  const active = section ?? "profile"

  const go = (next: SectionId | null) => {
    if (next) lastRef.current = next
    if (active === "profile" && dirtyRef.current && next !== "profile") { setLeaving(next); return }
    setSection(next)
  }
  const exit = () => {
    if (active === "profile" && dirtyRef.current) setLeaving("exit")
    else onBack?.()
  }
  // 좁은 화면에서 내용으로 들어가면 제목으로, 목록으로 돌아오면 방금 누른 분류로 포커스를 옮긴다
  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const check = () => setWide(el.clientWidth >= 42 * parseFloat(getComputedStyle(document.documentElement).fontSize))
    check()
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const mounted = useRef(false)
  useEffect(() => {
    if (!mounted.current) { mounted.current = true; return }
    if (section && !wide) titleRef.current?.focus()
    if (!section) navRef.current?.querySelector<HTMLElement>("[data-last]")?.focus({ preventScroll: true })
  }, [section]) // eslint-disable-line react-hooks/exhaustive-deps

  const summary: Record<SectionId, string> = {
    profile: s.profile.name,
    alerts: s.push ? "켜짐" : "꺼짐",
    display: THEME_LABEL[s.theme],
    privacy: `${KEEP_LABEL[s.keep]} 보관`,
    plan: s.cancelled ? "해지 예정" : "이용 중",
  }
  const current = SECTIONS.find((x) => x.id === active)!

  return (
    <div ref={rootRef} className={cn("@container flex min-h-dvh flex-col bg-bg text-fg", className)}>
      <AppBar className={cn(!onBack && !section && "hidden", !onBack && "@2xl:hidden")}>
        <AppBarLeading>
          {section ? <AppBarBack label="설정 목록" onClick={() => go(null)} className={cn("@2xl:hidden")} /> : null}
          {onBack ? <AppBarBack label="뒤로" onClick={exit} className={cn(section && "hidden @2xl:inline-flex")} /> : null}
        </AppBarLeading>
        <AppBarTitle asChild><p>{section && !wide ? current.title : "설정"}</p></AppBarTitle>
      </AppBar>
      <main className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 content-start @2xl:grid-cols-[15rem_minmax(0,1fr)] @2xl:gap-6 @2xl:px-4">
        <nav ref={navRef} aria-label="설정 분류" className={cn("flex-col @2xl:sticky @2xl:top-14 @2xl:flex @2xl:self-start @2xl:py-3", section ? "hidden" : "flex")}>
          <h1 className={cn("px-4 pt-5 pb-3 text-title-2 font-title @2xl:px-3", onBack && "@max-2xl:sr-only")}>설정</h1>
          <List className="@2xl:gap-0.5">
            {SECTIONS.map((x) => (
              <ListItem key={x.id} className="@2xl:border-b-0">
                <ListRow asChild className="@2xl:min-h-11 @2xl:rounded-md @2xl:px-3 @2xl:aria-[current=page]:bg-surface-muted @2xl:aria-[current=page]:font-title">
                  <button type="button" aria-current={(wide || section !== null) && active === x.id ? "page" : undefined} data-last={lastRef.current === x.id ? "" : undefined} onClick={() => go(x.id)}>
                    <ListRowLeading>{x.icon}</ListRowLeading>
                    <ListRowContent><ListRowTitle className="@2xl:font-[inherit]">{x.title}</ListRowTitle></ListRowContent>
                    <ListRowTrailing className="@2xl:hidden">{summary[x.id]}<ChevronRightIcon /></ListRowTrailing>
                  </button>
                </ListRow>
              </ListItem>
            ))}
          </List>
        </nav>

        <section aria-labelledby={titleId} className={cn("min-w-0 flex-col @2xl:flex", section ? "flex" : "hidden")}>
          <div className="flex w-full max-w-2xl flex-col gap-5 pt-2 pb-10 @2xl:py-8">
            <h2 id={titleId} ref={titleRef} tabIndex={-1} className="px-4 text-title-2 font-title outline-none @max-2xl:sr-only @2xl:px-0">{current.title}</h2>
            {active === "profile" ? <ProfilePanel s={s} save={save} dirtyRef={dirtyRef} onDelete={onDeleteAccount} /> : null}
            {active === "alerts" ? <AlertsPanel s={s} save={save} /> : null}
            {active === "display" ? <DisplayPanel s={s} save={save} /> : null}
            {active === "privacy" ? <PrivacyPanel s={s} save={save} onExport={onExport} /> : null}
            {active === "plan" ? <PlanPanel s={s} save={save} /> : null}
          </div>
        </section>
      </main>

      <AlertDialog open={leaving !== undefined} onOpenChange={(o) => { if (!o) setLeaving(undefined) }}>
        <AlertDialogContent className="sm:max-w-[min(28rem,calc(100%-2rem))]">
          <AlertDialogHeader>
            <AlertDialogTitle>저장하지 않은 변경</AlertDialogTitle>
            <AlertDialogDescription>이 화면을 나가면 수정한 내용이 사라져요</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>계속 수정</AlertDialogCancel>
            <AlertDialogAction onClick={() => { dirtyRef.current = false; if (leaving === "exit") onBack?.(); else setSection(leaving ?? null) }}>나가기</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
