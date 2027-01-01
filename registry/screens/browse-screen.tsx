"use client"

import * as React from "react"
import { ArrowDownUpIcon, HeartIcon, SearchXIcon } from "lucide-react"

import { AppBar, AppBarBack, AppBarLeading, AppBarTitle } from "@/components/ui/app-bar"
import { Badge } from "@/components/ui/badge"
import { BottomSheet, BottomSheetBody, BottomSheetClose, BottomSheetContent, BottomSheetHeader, BottomSheetOption, BottomSheetTitle, BottomSheetTrigger } from "@/components/ui/bottom-sheet"
import { Button } from "@/components/ui/button"
import { Chip, ChipRow } from "@/components/ui/chip"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { MediaCard, MediaCardAction, MediaCardAside, MediaCardBadge, MediaCardContent, MediaCardEyebrow, MediaCardMedia, MediaCardTitle, MediaCardUnavailable } from "@/components/ui/media-card"
import { Price, PriceOriginal, PriceRate, PriceRow, PriceValue } from "@/components/ui/price"
import { Rating } from "@/components/ui/rating"
import { SearchField } from "@/components/ui/search-field"
import { Skeleton } from "@/components/ui/skeleton"
import { TriangleAlertIcon } from "@/lib/ds-icons"
import { cn } from "@/lib/ds"

/*
 * 둘러보기 화면. 검색, 분류 칩, 정렬, 카드 격자, 더 보기를 담는다. 카드는 좁은 폭에서 두 줄, 넓은 폭에서 네 줄이다.
 *   <BrowseScreen title="이용권" items={items} status={isLoading ? "loading" : "ready"} getHref={(item) => `/passes/${item.id}`} />
 * - 분류 칩은 items 의 category 에서 만든다. 검색과 분류, 정렬은 받은 items 안에서 바로 처리한다.
 * - 그림이 없으면 mark(짧은 글자)를 색 면에 보인다. tone 은 palette 입력에 등록한 색 이름이고, 없는 색이면 회색 면이 된다.
 */
export type BrowseItem = {
  id: string
  name: string
  category: string
  price: number
  /** 할인 전 가격. 있으면 할인율을 계산해 함께 보인다 */
  originalPrice?: number
  rating?: number
  reviews?: number
  badge?: string
  /** 지금 신청할 수 없는 항목. 그림 위에 이 문구를 얹는다(예: 신청 마감) */
  unavailable?: string
  image?: string
  mark?: string
  tone?: string
}

type BrowseScreenProps = {
  title?: string
  items?: BrowseItem[]
  status?: "ready" | "loading" | "error"
  getHref?: (item: BrowseItem) => string
  onRetry?: () => void
  onBack?: () => void
  onSave?: (item: BrowseItem, saved: boolean) => void
  /** 처음에 보이는 개수. 「더 보기」를 누를 때마다 같은 수만큼 늘어난다 */
  pageSize?: number
  className?: string
}

const SAMPLE: BrowseItem[] = [
  { id: "year", name: "12개월 이용권", category: "정기", price: 99000, originalPrice: 144000, rating: 4.7, reviews: 128, badge: "인기", mark: "12개월", tone: "orange" },
  { id: "half", name: "6개월 이용권", category: "정기", price: 60000, originalPrice: 72000, rating: 4.6, reviews: 1023, mark: "6개월", tone: "sky" },
  { id: "quarter", name: "3개월 이용권", category: "정기", price: 33000, originalPrice: 36000, rating: 4.5, reviews: 264, mark: "3개월", tone: "violet" },
  { id: "month", name: "1개월 이용권", category: "정기", price: 12000, rating: 4.5, reviews: 312, mark: "1개월", tone: "pink" },
  { id: "ten", name: "10회 이용권", category: "단기", price: 27000, originalPrice: 30000, rating: 4.4, reviews: 96, badge: "신규", mark: "10회", tone: "violet" },
  { id: "day", name: "1일 이용권", category: "단기", price: 3000, rating: 4.2, reviews: 87, mark: "1일", tone: "pink" },
  { id: "thirty", name: "30회 이용권", category: "단기", price: 72000, originalPrice: 90000, rating: 4.6, reviews: 58, mark: "30회", tone: "orange" },
  { id: "week", name: "7일 이용권", category: "단기", price: 5000, rating: 4.3, reviews: 145, mark: "7일", tone: "sky" },
  { id: "team-year", name: "팀 12개월 이용권 (5명)", category: "단체", price: 450000, originalPrice: 495000, rating: 4.8, reviews: 41, mark: "5명", tone: "orange" },
  { id: "team-half", name: "팀 6개월 이용권 (5명)", category: "단체", price: 270000, originalPrice: 300000, rating: 4.7, reviews: 19, mark: "5명", tone: "pink" },
  { id: "team-quarter", name: "팀 3개월 이용권 (5명)", category: "단체", price: 148500, originalPrice: 165000, rating: 4.5, reviews: 12, mark: "5명", tone: "violet", unavailable: "신청 마감" },
  { id: "team-month", name: "팀 1개월 이용권 (5명)", category: "단체", price: 54000, originalPrice: 60000, rating: 4.6, reviews: 23, mark: "5명", tone: "sky" },
]

const SORTS = {
  recommend: { label: "추천순", compare: () => 0 },
  cheap: { label: "낮은 가격순", compare: (a: BrowseItem, b: BrowseItem) => a.price - b.price },
  rating: { label: "별점 높은순", compare: (a: BrowseItem, b: BrowseItem) => (b.rating ?? 0) - (a.rating ?? 0) },
}
type Sort = keyof typeof SORTS

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`
const rate = (item: BrowseItem) => (item.originalPrice ? Math.round((1 - item.price / item.originalPrice) * 100) : 0)
const toneStyle = (tone?: string) =>
  tone ? { backgroundColor: `var(--ds-palette-${tone}, var(--ds-surface-muted))`, color: `var(--ds-palette-${tone}-fg, var(--ds-fg-secondary))` } : undefined

const GRID = "grid grid-cols-2 gap-x-3 gap-y-7 @2xl:grid-cols-4 @2xl:gap-x-5 @2xl:gap-y-9"

export function BrowseScreen({ title = "이용권", items = SAMPLE, status = "ready", getHref = () => "#", onRetry, onBack, onSave, pageSize = 8, className }: BrowseScreenProps) {
  const [query, setQuery] = React.useState("")
  const [category, setCategory] = React.useState("전체")
  const [sort, setSort] = React.useState<Sort>("recommend")
  const [count, setCount] = React.useState(pageSize)
  const [saved, setSaved] = React.useState<string[]>([])
  const grid = React.useRef<HTMLUListElement>(null)
  const categories = ["전체", ...new Set(items.map((i) => i.category))]

  const q = query.trim().toLowerCase()
  const found = items
    .filter((i) => (category === "전체" || i.category === category) && i.name.toLowerCase().includes(q))
    .sort(SORTS[sort].compare)
  const shown = found.slice(0, count)
  const filtering = q !== "" || category !== "전체"

  const reset = () => {
    setQuery("")
    setCategory("전체")
    setCount(pageSize)
  }
  const more = () => {
    const first = count
    setCount(count + pageSize)
    // 새로 나온 첫 카드로 포커스를 옮긴다. 누른 버튼이 사라지거나 밀려나도 이어서 볼 수 있다
    requestAnimationFrame(() => grid.current?.children[first]?.querySelector("a")?.focus({ preventScroll: true }))
  }
  const toggle = (item: BrowseItem) => {
    const next = !saved.includes(item.id)
    setSaved((s) => (next ? [...s, item.id] : s.filter((x) => x !== item.id)))
    onSave?.(item, next)
  }

  return (
    <div className={cn("@container flex min-h-dvh flex-col bg-bg text-fg", className)}>
      <AppBar>
        {onBack ? (
          <AppBarLeading>
            <AppBarBack label="뒤로" onClick={onBack} />
          </AppBarLeading>
        ) : null}
        <AppBarTitle>{title}</AppBarTitle>
      </AppBar>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-page pt-2 pb-[calc(--spacing(12)+var(--ds-safe-bottom,0px))] @2xl:gap-5 @2xl:px-8 @2xl:pt-4">
        <SearchField
          aria-label={`${title} 검색`}
          placeholder="이름으로 검색"
          clearLabel="검색어 지우기"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setCount(pageSize)
          }}
          className="@2xl:max-w-sm"
        />

        <ChipRow role="group" aria-label="분류" className="-mx-page px-page @2xl:-mx-1 @2xl:px-1">
          {categories.map((c) => (
            <Chip
              key={c}
              selected={category === c}
              onClick={() => {
                setCategory(c)
                setCount(pageSize)
              }}
            >
              {c}
            </Chip>
          ))}
        </ChipRow>

        {status === "error" ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon"><TriangleAlertIcon /></EmptyMedia>
              <EmptyTitle>{`${title} 목록을 불러오지 못했어요`}</EmptyTitle>
              <EmptyDescription>연결 상태를 확인하고 다시 시도해 주세요</EmptyDescription>
            </EmptyHeader>
            <EmptyContent><Button variant="outline" onClick={onRetry}>다시 시도</Button></EmptyContent>
          </Empty>
        ) : (
          <>
            <div className="flex min-h-control-sm items-center justify-between gap-3">
              {status === "loading" ? (
                <Skeleton className="h-4 w-12" />
              ) : (
                <p aria-live="polite" className="text-body-sm text-fg-secondary">총 <b className="font-title text-fg tabular-nums">{found.length}개</b></p>
              )}
              <BottomSheet>
                <BottomSheetTrigger asChild>
                  <Button variant="ghost" size="sm" className="-mr-2" aria-label={`정렬: ${SORTS[sort].label}`}><ArrowDownUpIcon />{SORTS[sort].label}</Button>
                </BottomSheetTrigger>
                <BottomSheetContent closeLabel="닫기">
                  <BottomSheetHeader><BottomSheetTitle>정렬</BottomSheetTitle></BottomSheetHeader>
                  <BottomSheetBody>
                    {(Object.keys(SORTS) as Sort[]).map((key) => (
                      <BottomSheetClose key={key} asChild>
                        <BottomSheetOption selected={sort === key} onClick={() => setSort(key)}>{SORTS[key].label}</BottomSheetOption>
                      </BottomSheetClose>
                    ))}
                  </BottomSheetBody>
                </BottomSheetContent>
              </BottomSheet>
            </div>

            {status === "loading" ? (
              <div aria-busy="true" className={GRID}>
                {Array.from({ length: pageSize }, (_, i) => (
                  <div key={i} className="flex flex-col gap-2">
                    <Skeleton className="aspect-square rounded-lg" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-5 w-1/2" />
                  </div>
                ))}
              </div>
            ) : found.length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon"><SearchXIcon /></EmptyMedia>
                  <EmptyTitle>{filtering ? "조건에 맞는 결과가 없어요" : "아직 등록된 항목이 없어요"}</EmptyTitle>
                  <EmptyDescription>{filtering ? "검색어를 바꾸거나 분류를 넓혀 보세요" : "새로 등록하면 여기에 보여 드려요"}</EmptyDescription>
                </EmptyHeader>
                {filtering ? <EmptyContent><Button variant="outline" onClick={reset}>전체 보기</Button></EmptyContent> : null}
              </Empty>
            ) : (
              <ul ref={grid} className={GRID}>
                {shown.map((item) => (
                  <li key={item.id} className="flex min-w-0">
                    <MediaCard orientation="vertical">
                      <MediaCardMedia className="flex items-center justify-center" style={item.image ? undefined : toneStyle(item.tone)}>
                        {item.image ? <img src={item.image} alt="" loading="lazy" /> : item.mark && !item.unavailable ? <span aria-hidden="true" className="text-title-1">{item.mark}</span> : null}
                        {item.unavailable ? <MediaCardUnavailable>{item.unavailable}</MediaCardUnavailable> : null}
                        {item.badge ? <MediaCardBadge><Badge className="bg-surface text-fg">{item.badge}</Badge></MediaCardBadge> : null}
                        <MediaCardAction>
                          <Button
                            variant="outline"
                            size="icon"
                            aria-label={`${item.name} 찜하기`}
                            aria-pressed={saved.includes(item.id)}
                            onClick={() => toggle(item)}
                            className="rounded-full border-transparent bg-surface aria-pressed:[&_svg]:fill-current"
                          >
                            <HeartIcon />
                          </Button>
                        </MediaCardAction>
                      </MediaCardMedia>
                      <MediaCardContent>
                        <MediaCardEyebrow>{item.category}</MediaCardEyebrow>
                        <MediaCardTitle><a href={getHref(item)}>{item.name}</a></MediaCardTitle>
                        <MediaCardAside>
                          <Price align="start">
                            {item.originalPrice ? <PriceOriginal label="정가" className="text-caption">{won(item.originalPrice)}</PriceOriginal> : null}
                            <PriceRow className="text-body">
                              {rate(item) ? <PriceRate>{rate(item)}%</PriceRate> : null}
                              <PriceValue className="text-body">{won(item.price)}</PriceValue>
                            </PriceRow>
                          </Price>
                        </MediaCardAside>
                        {item.rating ? (
                          <Rating layout="single" value={item.rating} label={`5점 만점에 ${item.rating}점, 후기 ${item.reviews ?? 0}개`} className="text-caption">
                            ({(item.reviews ?? 0).toLocaleString("ko-KR")})
                          </Rating>
                        ) : null}
                      </MediaCardContent>
                    </MediaCard>
                  </li>
                ))}
              </ul>
            )}

            {status === "ready" && found.length > shown.length ? (
              <Button variant="outline" size="lg" className="mt-4 w-full @2xl:mx-auto @2xl:w-60" onClick={more}>
                더 보기 <span className="font-body text-fg-tertiary tabular-nums">{shown.length}/{found.length}</span>
              </Button>
            ) : null}
          </>
        )}
      </main>
    </div>
  )
}
