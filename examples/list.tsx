import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react"
import { ArrowDownUpIcon, SearchXIcon, UserPlusIcon } from "lucide-react"
import { ChevronDownIcon, MoreHorizontalIcon, TriangleAlertIcon } from "@/lib/ds-icons"

import { ActionBar, ActionBarActions, ActionBarLabel, ActionBarSummary, ActionBarValue } from "@/components/ui/action-bar"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { BottomSheet, BottomSheetBody, BottomSheetClose, BottomSheetContent, BottomSheetHeader, BottomSheetOption, BottomSheetTitle, BottomSheetTrigger } from "@/components/ui/bottom-sheet"
import { Chip, ChipRow } from "@/components/ui/chip"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { List, ListItem, ListRow, ListRowContent, ListRowDescription, ListRowLeading, ListRowTitle, ListRowTrailing } from "@/components/ui/list-row"
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination"
import { SearchField } from "@/components/ui/search-field"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/ds"

/*
 * 목록 관리 화면 예시(멤버). 검색, 거르기, 정렬, 여러 개를 골라 한 번에 처리, 페이지 이동을 한 화면에 모은다.
 * 넓은 화면은 표, 좁은 화면은 목록(ListRow)이다. 같은 데이터와 같은 동작을 두 모양으로 그린다.
 * 폭은 화면이 아니라 이 상자의 폭(container query)으로 정하므로 어느 틀 안에 넣어도 같은 코드가 맞는다.
 * 상태: 정상, 불러오는 중, 결과 없음, 오류. 「결과 없음」은 실제로 걸러서 0건이 된 경우라 「필터 초기화」가 그대로 동작한다.
 * 선택은 페이지를 넘겨도 유지하고, 검색어나 필터를 바꾸면 비운다(보이지 않는 항목에 일괄 처리가 가지 않게).
 */

type Role = "관리자" | "멤버"
type MemberStatus = "이용 중" | "초대 대기" | "정지"
type Member = { id: string; name?: string; email: string; role: Role; status: MemberStatus; seenDays: number | null }
type Forced = "ready" | "loading" | "error"
type View = "ready" | "loading" | "empty" | "error"
type SortKey = "name" | "seen"
const SORT_LABEL: Record<SortKey, string> = { name: "이름순", seen: "최근 접속순" }

const VIEW_LABEL: Record<View, string> = { ready: "정상", loading: "불러오는 중", empty: "결과 없음", error: "오류" }
const NO_MATCH = "해외"
const PAGE_SIZE = 8
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const PEOPLE: [string, string][] = [
  ["김하늘", "haneul.kim"], ["이도윤", "doyun.lee"], ["최지우", "jiwoo.choi"], ["박서준", "seojun.park"], ["정민서", "minseo.jung"], ["강하준", "hajun.kang"],
  ["조서연", "seoyeon.jo"], ["윤예준", "yejun.yoon"], ["장지호", "jiho.jang"], ["임수아", "sua.lim"], ["한도현", "dohyun.han"], ["오지안", "jian.oh"],
  ["서유진", "yujin.seo"], ["신현우", "hyunwoo.shin"], ["권나은", "naeun.kwon"], ["황시우", "siwoo.hwang"], ["안채원", "chaewon.ahn"], ["송지훈", "jihoon.song"],
  ["류하은", "haeun.ryu"], ["전주원", "juwon.jeon"], ["홍다인", "dain.hong"], ["문건우", "geonwoo.moon"], ["양소율", "soyul.yang"], ["배준영", "junyoung.bae"],
]
const ADMINS = new Set([0, 3, 9, 15])
const PENDING = new Set([5, 11, 17, 22]) // 초대 대기: 아직 이름이 없고 접속한 적도 없다
const SUSPENDED = new Set([8, 19])
const SEEN = [0, 1, 3, 0, 14, 0, 2, 1, 40, 0, 6, 0, 0, 5, 21, 1, 2, 0, 9, 75, 0, 4, 0, 2]
const INITIAL: Member[] = PEOPLE.map(([name, id], i) => ({
  id: `m${i}`,
  name: PENDING.has(i) ? undefined : name,
  email: `${id}@example.com`,
  role: ADMINS.has(i) ? "관리자" : "멤버",
  status: PENDING.has(i) ? "초대 대기" : SUSPENDED.has(i) ? "정지" : "이용 중",
  seenDays: PENDING.has(i) ? null : SEEN[i],
}))

const seen = (d: number | null) => (d === null ? null : d === 0 ? "오늘" : d === 1 ? "어제" : d < 7 ? `${d}일 전` : d < 30 ? `${Math.floor(d / 7)}주 전` : `${Math.floor(d / 30)}개월 전`)
const label = (m: Member) => m.name ?? m.email
const byName = (a: Member, b: Member) => label(a).localeCompare(label(b), "ko")
const STATUS_BADGE: Record<MemberStatus, "success" | "warning" | "danger"> = { "이용 중": "success", "초대 대기": "warning", 정지: "danger" }

/* 미리보기 전용 띠: 화면 상태를 바꿔 본다. 실제 화면에는 필요 없다 */
function StateStrip({ value, onChange }: { value: View; onChange: (v: View) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border bg-surface-subtle px-4 py-2">
      <span className="text-caption text-fg-tertiary">화면 상태</span>
      <SegmentedControl size="sm" aria-label="화면 상태 바꿔 보기" value={value} onValueChange={(v) => onChange(v as View)} className="max-w-full">
        {(Object.keys(VIEW_LABEL) as View[]).map((s) => <SegmentedControlItem key={s} value={s} className="px-2.5">{VIEW_LABEL[s]}</SegmentedControlItem>)}
      </SegmentedControl>
    </div>
  )
}

function ResultMessage({ icon, title, description, action }: { icon: React.ReactNode; title: string; description: string; action: React.ReactNode }) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>{action}</EmptyContent>
    </Empty>
  )
}

export function ListScreen({ className }: { className?: string }) {
  const uid = useId()
  const [members, setMembers] = useState(INITIAL)
  const [forced, setForced] = useState<Forced>("ready")
  const [query, setQuery] = useState("")
  const [role, setRole] = useState<"전체" | Role>("전체")
  const [state, setState] = useState("전체")
  const [sort, setSort] = useState<SortKey>("name")
  const [page, setPage] = useState(1)
  const [picked, setPicked] = useState<Set<string>>(new Set())
  const [removing, setRemoving] = useState<Member[]>([]) // 모달이 닫히는 동안에도 문구가 남도록 대상을 따로 들고 있는다
  const [asking, setAsking] = useState(false)
  const [inviting, setInviting] = useState(false)
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRole, setInviteRole] = useState<Role>("멤버")
  const [inviteError, setInviteError] = useState("")
  const inviteRef = useRef<HTMLInputElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const [frame, setFrame] = useState<HTMLElement>() // 창 · 목록을 이 상자 안에 그린다. 처음 그린 뒤에 정해지므로 상태로 둔다
  const opener = useRef("") // 모달을 연 버튼. 닫으면 포커스를 돌려주고, 버튼이 사라졌으면 제목으로 옮긴다
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [wide, setWide] = useState(false) // 표로 보이는 폭(@2xl, 42rem)인지
  useEffect(() => () => clearTimeout(timer.current), [])
  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    setFrame(el)
    const check = () => setWide(el.clientWidth >= 42 * parseFloat(getComputedStyle(document.documentElement).fontSize))
    check()
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = members.filter((m) => (role === "전체" || m.role === role) && (state === "전체" || m.status === state) && (!q || `${m.name ?? ""} ${m.email}`.toLowerCase().includes(q)))
    return list.sort((a, b) => (sort === "name" ? byName(a, b) : (a.seenDays ?? 9999) - (b.seenDays ?? 9999)))
  }, [members, query, role, state, sort])
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pageCount)
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
  const view: View = forced !== "ready" ? forced : filtered.length === 0 ? "empty" : "ready"
  const cancelling = removing.length === 1 && removing[0].status === "초대 대기"
  const filtering = query.trim() !== "" || role !== "전체" || state !== "전체"
  const pickedRows = rows.filter((m) => picked.has(m.id))
  const allOnPage = rows.length > 0 && pickedRows.length === rows.length

  // 누른 버튼이 사라지면 포커스를 제목에 둔다
  const focusTitle = () => document.getElementById(`${uid}-title`)?.focus({ preventScroll: true })
  const focusBack = (e: Event) => {
    e.preventDefault()
    const from = document.getElementById(`${uid}-${opener.current}`)
    if (from) from.focus({ preventScroll: true })
    else focusTitle()
  }
  const change = (fn: () => void) => { fn(); setPage(1); setPicked(new Set()) }
  const toTop = () => scrollRef.current?.scrollTo({ top: 0 })
  const goPage = (n: number) => { setPage(n); toTop() }
  const reset = () => change(() => { setQuery(""); setRole("전체"); setState("전체") })
  const retry = () => { setForced("loading"); focusTitle(); timer.current = setTimeout(() => setForced("ready"), 900) }
  const choose = (v: View) => {
    clearTimeout(timer.current)
    toTop()
    if (v === "empty") { change(() => { setForced("ready"); setQuery(NO_MATCH); setRole("전체"); setState("전체") }); return }
    if (filtered.length === 0) reset()
    setForced(v)
  }
  const toggle = (id: string, on: boolean) => setPicked((p) => { const n = new Set(p); if (on) n.add(id); else n.delete(id); return n })
  const togglePage = (on: boolean) => setPicked((p) => { const n = new Set(p); rows.forEach((m) => (on ? n.add(m.id) : n.delete(m.id))); return n })
  const setRoleOf = (ids: string[], next: Role) => {
    setMembers((ms) => ms.map((m) => (ids.includes(m.id) ? { ...m, role: next } : m)))
    // 역할 필터에 걸려 목록에서 빠지는 멤버는 선택도 푼다(보이지 않는 멤버에 다음 처리가 가지 않게)
    if (role !== "전체" && role !== next) {
      setPicked((p) => new Set([...p].filter((id) => !ids.includes(id))))
      setTimeout(() => { if (document.activeElement === document.body) focusTitle() }, 0)
    }
    toast.success(ids.length === 1 ? `${next}로 바꿨어요` : `${ids.length}명을 ${next}로 바꿨어요`, { id: "list-done" })
  }
  const askRemove = (ids: string[], from: string) => { opener.current = from; setRemoving(members.filter((m) => ids.includes(m.id))); setAsking(true) }
  const remove = () => {
    const ids = removing.map((m) => m.id)
    setMembers((ms) => ms.filter((m) => !ids.includes(m.id)))
    setPicked((p) => { const n = new Set(p); ids.forEach((id) => n.delete(id)); return n })
    toast.success(cancelling ? "초대를 취소했어요" : ids.length === 1 ? `${label(removing[0])}님을 제거했어요` : `${ids.length}명을 제거했어요`, { id: "list-done" })
  }
  const openInvite = () => { opener.current = "invite"; setInviteEmail(""); setInviteRole("멤버"); setInviteError(""); setInviting(true) }
  const invite = () => {
    const email = inviteEmail.trim()
    const error = !EMAIL.test(email) ? "@ 뒤에 도메인까지 적어 주세요" : members.some((m) => m.email === email) ? "이미 초대한 이메일이에요. 다른 이메일을 적어 주세요" : ""
    setInviteError(error)
    if (error) { inviteRef.current?.focus(); return }
    // 방금 초대한 멤버가 보이는 페이지로 옮긴다
    const next: Member[] = [...members, { id: `m${Date.now()}`, email, role: inviteRole, status: "초대 대기", seenDays: null }]
    setMembers(next)
    setInviting(false)
    reset()
    setSort("name")
    setPage(Math.floor([...next].sort(byName).findIndex((m) => m.email === email) / PAGE_SIZE) + 1)
    toTop()
    toast.success("초대를 보냈어요", { id: "list-done" })
  }

  const menu = (m: Member) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button id={`${uid}-more-${m.id}`} variant="ghost" size="icon-sm" aria-label={`${label(m)} 더보기`}><MoreHorizontalIcon /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" container={frame}>
        {m.status === "초대 대기"
          ? <DropdownMenuItem onSelect={() => toast.success("초대를 다시 보냈어요", { id: "list-done" })}>초대 다시 보내기</DropdownMenuItem>
          : <DropdownMenuItem onSelect={() => setRoleOf([m.id], m.role === "관리자" ? "멤버" : "관리자")}>{m.role === "관리자" ? "멤버로 바꾸기" : "관리자로 바꾸기"}</DropdownMenuItem>}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => askRemove([m.id], `more-${m.id}`)}>{m.status === "초대 대기" ? "초대 취소" : "제거"}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
  const empty = (
    <span className="text-fg-tertiary"><span aria-hidden="true">–</span><span className="sr-only">없음</span></span>
  )

  // 모달 · 시트는 이 상자 안에 뜬다. 기준은 transform 으로 잡는다(contain:layout 을 쓰면 아이폰에서 뒤 목록이 모달 위로 그려진다)
  return (
    <div ref={rootRef} className={cn("@container relative flex flex-col overflow-hidden bg-bg text-fg [transform:translate(0)]", className)}>
      <StateStrip value={view} onChange={choose} />
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 pt-5 pb-8 @2xl:gap-5 @2xl:px-8 @2xl:pt-6">
          <div className="flex items-center justify-between gap-3">
            <h2 id={`${uid}-title`} tabIndex={-1} className="text-title-2 font-title outline-none">멤버</h2>
            <Button id={`${uid}-invite`} onClick={openInvite}><UserPlusIcon />멤버 초대</Button>
          </div>

          <div role="search" className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <SearchField className="min-w-0 flex-1" aria-label="멤버 검색" placeholder="이름, 이메일로 검색" clearLabel="검색어 지우기" value={query} onChange={(e) => change(() => setQuery(e.target.value))} />
              <Select value={state} onValueChange={(v) => change(() => setState(v))}>
                <SelectTrigger className="hidden w-32 shrink-0 @2xl:flex" aria-label="상태"><SelectValue placeholder="상태 선택" /></SelectTrigger>
                <SelectContent position="popper" align="end" container={frame}>
                  {["전체", "이용 중", "초대 대기", "정지"].map((s) => <SelectItem key={s} value={s}>{s === "전체" ? "모든 상태" : s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center">
              {/* 좁은 화면: 칩은 줄바꿈하지 않고 옆으로 넘긴다. 상태는 줄 끝의 ▾ 칩이고 누르면 아래에서 시트가 올라온다. 고르면 칩에 메인색이 들어오고 값이 보인다(넓은 화면은 검색창 옆 Select) */}
              <ChipRow role="group" aria-label="역할과 상태" className="-mx-4 px-4 @2xl:-mx-1 @2xl:px-1">
                {(["전체", "관리자", "멤버"] as const).map((r) => <Chip key={r} selected={role === r} onClick={() => change(() => setRole(r))}>{r}</Chip>)}
                <BottomSheet>
                  <BottomSheetTrigger asChild>
                    <Chip selected={state !== "전체"} aria-label={`상태: ${state === "전체" ? "모든 상태" : state}`} className="@2xl:hidden">{state === "전체" ? "모든 상태" : state}<ChevronDownIcon /></Chip>
                  </BottomSheetTrigger>
                  <BottomSheetContent container={frame} closeLabel="닫기">
                    <BottomSheetHeader><BottomSheetTitle>상태</BottomSheetTitle></BottomSheetHeader>
                    <BottomSheetBody>
                      {["전체", "이용 중", "초대 대기", "정지"].map((v) => (
                        <BottomSheetClose key={v} asChild>
                          <BottomSheetOption selected={state === v} onClick={() => change(() => setState(v))}>{v === "전체" ? "모든 상태" : v}</BottomSheetOption>
                        </BottomSheetClose>
                      ))}
                    </BottomSheetBody>
                  </BottomSheetContent>
                </BottomSheet>
              </ChipRow>
              <div className="flex min-h-8 flex-1 items-center justify-between gap-3">
                <div className="flex items-center gap-1 text-body-sm text-fg-secondary" aria-live="polite">
                  {view === "loading" ? <Skeleton className="h-4 w-16" /> : view === "error" ? null : <span>{filtering ? "검색 결과" : "총"} <b className="font-title text-fg tabular-nums">{filtered.length}명</b></span>}
                  {filtering && view !== "empty" ? <Button variant="ghost" size="sm" onClick={() => { reset(); focusTitle() }}>초기화</Button> : null}
                </div>
                {/* 좁은 화면: 정렬은 건수 줄 오른쪽의 글자 버튼 하나다. 누르면 시트가 올라오고 고르면 바로 반영한다(넓은 화면은 아래 Select) */}
                <BottomSheet>
                  <BottomSheetTrigger asChild>
                    <Button variant="ghost" size="sm" aria-label={`정렬: ${SORT_LABEL[sort]}`} className="-mr-2 @2xl:hidden"><ArrowDownUpIcon />{SORT_LABEL[sort]}</Button>
                  </BottomSheetTrigger>
                  <BottomSheetContent container={frame} closeLabel="닫기">
                    <BottomSheetHeader><BottomSheetTitle>정렬</BottomSheetTitle></BottomSheetHeader>
                    <BottomSheetBody>
                      {(Object.keys(SORT_LABEL) as SortKey[]).map((k) => (
                        <BottomSheetClose key={k} asChild>
                          <BottomSheetOption selected={sort === k} onClick={() => { setSort(k); setPage(1) }}>{SORT_LABEL[k]}</BottomSheetOption>
                        </BottomSheetClose>
                      ))}
                    </BottomSheetBody>
                  </BottomSheetContent>
                </BottomSheet>
                <Select value={sort} onValueChange={(v) => { setSort(v as SortKey); setPage(1) }}>
                  <SelectTrigger size="sm" className="hidden w-32 @2xl:flex" aria-label="정렬"><SelectValue placeholder="정렬 선택" /></SelectTrigger>
                  <SelectContent position="popper" align="end" container={frame}>
                    <SelectItem value="name">이름순</SelectItem>
                    <SelectItem value="seen">최근 접속순</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div aria-busy={view === "loading"}>
            {view === "error" ? (
              <ResultMessage icon={<TriangleAlertIcon />} title="멤버를 불러오지 못했어요" description="연결 상태를 확인하고 다시 시도해 주세요" action={<Button variant="outline" onClick={retry}>다시 시도</Button>} />
            ) : view === "empty" && members.length === 0 ? (
              <ResultMessage icon={<UserPlusIcon />} title="아직 멤버가 없어요" description="이메일로 첫 멤버를 초대해 보세요" action={<Button variant="outline" onClick={openInvite}>멤버 초대</Button>} />
            ) : view === "empty" ? (
              <ResultMessage icon={<SearchXIcon />} title="조건에 맞는 멤버가 없어요" description="검색어를 바꾸거나 필터를 줄여 보세요" action={<Button variant="outline" onClick={() => { reset(); focusTitle() }}>필터 초기화</Button>} />
            ) : view === "loading" ? (
              wide ? (
                <Table>
                  <TableHeader><TableRow><TableHead className="w-10"><Checkbox disabled aria-label="전체 선택" /></TableHead><TableHead>이름</TableHead><TableHead>역할</TableHead><TableHead>상태</TableHead><TableHead>최근 접속</TableHead><TableHead className="w-10"><span className="sr-only">더보기</span></TableHead></TableRow></TableHeader>
                  <TableBody>
                    {Array.from({ length: 6 }, (_, i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="size-5" /></TableCell>
                        <TableCell><div className="flex items-center gap-2"><Skeleton className="size-8 rounded-full" /><div className="flex flex-col gap-1.5"><Skeleton className="h-4 w-20" /><Skeleton className="h-3 w-32" /></div></div></TableCell>
                        <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-14 rounded-full" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-14" /></TableCell>
                        <TableCell />
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="-mx-4 flex flex-col" aria-hidden="true">
                  <div className="flex min-h-11 items-center gap-3 border-b border-border px-4"><Skeleton className="size-5" /><Skeleton className="h-4 w-28" /></div>
                  {Array.from({ length: 6 }, (_, i) => (
                    <div key={i} className="flex min-h-[4.4375rem] items-center gap-3 border-b border-border px-4 last:border-b-0">
                      <Skeleton className="size-5" /><Skeleton className="size-8 rounded-full @max-[22rem]:hidden" />
                      <div className="flex flex-1 flex-col gap-2"><Skeleton className="h-4 w-24" /><Skeleton className="h-3.5 w-36" /></div>
                      <Skeleton className="h-5 w-14 rounded-full" />
                    </div>
                  ))}
                </div>
              )
            ) : wide ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10"><Checkbox checked={allOnPage ? true : pickedRows.length > 0 ? "indeterminate" : false} onCheckedChange={(v) => togglePage(v === true)} aria-label="이 페이지 전체 선택" /></TableHead>
                    <TableHead>이름</TableHead>
                    <TableHead>역할</TableHead>
                    <TableHead>상태</TableHead>
                    <TableHead>최근 접속</TableHead>
                    <TableHead className="w-10"><span className="sr-only">더보기</span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((m) => (
                    <TableRow key={m.id} data-state={picked.has(m.id) ? "selected" : undefined}>
                      <TableCell><Checkbox checked={picked.has(m.id)} onCheckedChange={(v) => toggle(m.id, v === true)} aria-label={`${label(m)} 선택`} /></TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar size="sm"><AvatarFallback className={cn(picked.has(m.id) && "bg-surface")}>{label(m).slice(0, 1).toUpperCase()}</AvatarFallback></Avatar>
                          {m.name ? <div><div>{m.name}</div><div className="text-caption text-fg-tertiary">{m.email}</div></div> : <div>{m.email}</div>}
                        </div>
                      </TableCell>
                      <TableCell>{m.role}</TableCell>
                      <TableCell><Badge variant={STATUS_BADGE[m.status]}>{m.status}</Badge></TableCell>
                      <TableCell>{seen(m.seenDays) ?? empty}</TableCell>
                      <TableCell>{menu(m)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="-mx-4 flex flex-col">
                <label className="flex min-h-11 items-center gap-3 border-b border-border px-4 text-body-sm text-fg-secondary">
                  <Checkbox checked={allOnPage ? true : pickedRows.length > 0 ? "indeterminate" : false} onCheckedChange={(v) => togglePage(v === true)} />
                  이 페이지 전체 선택
                </label>
                <List>
                  {rows.map((m) => (
                    <ListItem key={m.id} className={cn(picked.has(m.id) && "bg-surface-muted")}>
                      <ListRow>
                        <ListRowLeading className="gap-3">
                          <Checkbox checked={picked.has(m.id)} onCheckedChange={(v) => toggle(m.id, v === true)} aria-label={`${label(m)} 선택`} />
                          <Avatar size="sm" className="@max-[22rem]:hidden"><AvatarFallback className={cn(picked.has(m.id) && "bg-surface")}>{label(m).slice(0, 1).toUpperCase()}</AvatarFallback></Avatar>
                        </ListRowLeading>
                        <ListRowContent>
                          <ListRowTitle>{label(m)}</ListRowTitle>
                          <ListRowDescription>{m.role}{seen(m.seenDays) ? ` · ${seen(m.seenDays)} 접속` : ""}</ListRowDescription>
                        </ListRowContent>
                        <ListRowTrailing><Badge variant={STATUS_BADGE[m.status]}>{m.status}</Badge>{menu(m)}</ListRowTrailing>
                      </ListRow>
                    </ListItem>
                  ))}
                </List>
              </div>
            )}
          </div>

          {view === "ready" && pageCount > 1 ? (
            <Pagination aria-label="페이지 이동">
              <PaginationContent>
                <PaginationItem><PaginationPrevious href={`#${uid}-p${current - 1}`} aria-label="이전 페이지" aria-disabled={current === 1} tabIndex={current === 1 ? -1 : undefined} className={cn(current === 1 && "pointer-events-none text-fg-disabled")} onClick={(e) => { e.preventDefault(); if (current > 1) goPage(current - 1) }} /></PaginationItem>
                {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
                  <PaginationItem key={n}><PaginationLink href={`#${uid}-p${n}`} isActive={n === current} aria-label={`${n}페이지`} onClick={(e) => { e.preventDefault(); goPage(n) }}>{n}</PaginationLink></PaginationItem>
                ))}
                <PaginationItem><PaginationNext href={`#${uid}-p${current + 1}`} aria-label="다음 페이지" aria-disabled={current === pageCount} tabIndex={current === pageCount ? -1 : undefined} className={cn(current === pageCount && "pointer-events-none text-fg-disabled")} onClick={(e) => { e.preventDefault(); if (current < pageCount) goPage(current + 1) }} /></PaginationItem>
              </PaginationContent>
            </Pagination>
          ) : null}
        </div>

        {picked.size > 0 && view === "ready" ? (
          <ActionBar className="@2xl:flex-row @2xl:items-center @2xl:justify-between @2xl:px-8">
            <ActionBarSummary className="@2xl:gap-3">
              <ActionBarLabel>선택한 멤버</ActionBarLabel>
              <ActionBarValue className="@2xl:ml-0">{picked.size}명</ActionBarValue>
            </ActionBarSummary>
            <ActionBarActions>
              <Button variant="outline" size={wide ? "lg" : "xl"} onClick={() => { setPicked(new Set()); focusTitle() }}>선택 해제</Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild><Button variant="outline" size={wide ? "lg" : "xl"}>역할 변경</Button></DropdownMenuTrigger>
                <DropdownMenuContent align="end" side="top" container={frame}>
                  <DropdownMenuItem onSelect={() => setRoleOf([...picked], "관리자")}>관리자로 바꾸기</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setRoleOf([...picked], "멤버")}>멤버로 바꾸기</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button id={`${uid}-remove`} variant="destructive" size={wide ? "lg" : "xl"} className="flex-1 @2xl:flex-none" onClick={() => askRemove([...picked], "remove")}>제거</Button>
            </ActionBarActions>
          </ActionBar>
        ) : null}
      </div>

      <Dialog open={inviting} onOpenChange={setInviting}>
        <DialogContent container={frame} onCloseAutoFocus={focusBack} className="sm:max-w-[min(26rem,calc(100%-2rem))]">
          <form noValidate onSubmit={(e) => { e.preventDefault(); invite() }} className="flex flex-col gap-5">
            <DialogHeader>
              <DialogTitle>멤버 초대</DialogTitle>
              <DialogDescription>이메일로 초대장을 보내요</DialogDescription>
            </DialogHeader>
            <FieldGroup>
              <Field data-invalid={inviteError ? true : undefined}>
                <FieldLabel htmlFor={`${uid}-email`}>이메일</FieldLabel>
                <Input ref={inviteRef} id={`${uid}-email`} type="email" inputMode="email" autoComplete="off" placeholder="예: name@example.com" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} aria-invalid={inviteError ? true : undefined} aria-describedby={inviteError ? `${uid}-email-error` : undefined} />
                {inviteError ? <FieldError id={`${uid}-email-error`}>{inviteError}</FieldError> : null}
              </Field>
              <Field>
                <FieldLabel htmlFor={`${uid}-role`}>역할</FieldLabel>
                <Select value={inviteRole} onValueChange={(v) => setInviteRole(v as Role)}>
                  <SelectTrigger id={`${uid}-role`}><SelectValue placeholder="역할 선택" /></SelectTrigger>
                  <SelectContent container={frame}><SelectItem value="멤버">멤버</SelectItem><SelectItem value="관리자">관리자</SelectItem></SelectContent>
                </Select>
              </Field>
            </FieldGroup>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setInviting(false)}>취소</Button>
              <Button type="submit">초대 보내기</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent container={frame} onCloseAutoFocus={focusBack} className="sm:max-w-[min(28rem,calc(100%-2rem))]">
          <AlertDialogHeader>
            <AlertDialogTitle>{cancelling ? "초대 취소" : "멤버 제거"}</AlertDialogTitle>
            <AlertDialogDescription className="break-words">
              {cancelling
                ? `${removing[0].email}에 보낸 초대를 취소할까요? 이미 보낸 초대장으로는 들어올 수 없어요`
                : `${removing.length === 1 ? `${label(removing[0])}님을` : `선택한 ${removing.length}명을`} 제거할까요? 바로 이용이 끝나고, 다시 초대하면 이용할 수 있어요`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{cancelling ? "유지하기" : "취소"}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={remove}>{cancelling ? "초대 취소" : "제거하기"}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export function ListDesktop() {
  return <ListScreen className="h-[40rem]" />
}

export function ListMobile() {
  return <ListScreen className="h-[40rem]" />
}
