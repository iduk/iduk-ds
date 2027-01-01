"use client"

import * as React from "react"
import { HeartIcon, Share2Icon } from "lucide-react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { ActionBar, ActionBarActions } from "@/components/ui/action-bar"
import { AppBar, AppBarAction, AppBarActions, AppBarBack, AppBarLeading } from "@/components/ui/app-bar"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Price, PriceNote, PriceOriginal, PriceRate, PriceRow, PriceValue } from "@/components/ui/price"
import { Rating, RatingAverage, RatingBar, RatingBars, RatingSummary } from "@/components/ui/rating"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsCount, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CheckIcon, ImageIcon, TriangleAlertIcon } from "@/lib/ds-icons"
import { cn } from "@/lib/ds"

/*
 * 상세 화면. 그림, 이름과 가격, 꼭 봐야 할 정보, 안내 · 후기 · 자주 묻는 질문, 하단 버튼을 담는다.
 *   <DetailScreen item={item} status={isLoading ? "loading" : "ready"} onApply={() => router.push(`/apply/${item.id}`)} />
 * - 좁은 폭은 위아래로 쌓고 하단 버튼이 화면 아래에 붙는다. 넓은 폭은 그림과 정보를 나란히 두고 버튼이 정보 아래에 놓인다.
 * - 안내 · 후기 · 자주 묻는 질문은 이어서 펼친다. 탭 줄이 위에 붙고, 내려 읽으면 보고 있는 구역에 맞춰 바뀐다.
 * - 후기를 보여 주는 화면에는 후기 운영 기준 링크를 함께 둔다(reviewPolicyHref).
 */
export type DetailItem = {
  name: string
  category?: string
  description?: string
  price: number
  originalPrice?: number
  priceNote?: string
  image?: string
  mark?: string
  tone?: string
  facts: { label: string; value: string }[]
  includes: string[]
  notices: string[]
  rating?: { average: number; count: number; bars: { label: string; percent: number }[] }
  reviews: { id: string; author: string; date: string; score: number; text: string }[]
  faqs: { question: string; answer: string }[]
}

type DetailScreenProps = {
  item?: DetailItem
  status?: "ready" | "loading" | "error"
  onApply?: () => void
  applyLabel?: string
  onBack?: () => void
  onShare?: () => void
  onSave?: (saved: boolean) => void
  onRetry?: () => void
  reviewPolicyHref?: string
  className?: string
}

const SAMPLE: DetailItem = {
  name: "12개월 이용권",
  category: "정기 이용권",
  description: "한 번 결제하고 12개월 동안 모든 기능을 이용해요",
  price: 99000,
  originalPrice: 144000,
  priceNote: "한 달에 8,250원",
  mark: "12개월",
  tone: "orange",
  facts: [
    { label: "이용 기간", value: "결제한 날부터 12개월" },
    { label: "이용 인원", value: "1명" },
    { label: "자동 결제", value: "없음" },
    { label: "환불", value: "7일 안에 이용하지 않았다면 전액" },
  ],
  includes: ["모든 기능 제한 없이 이용", "PC와 모바일에서 함께 이용", "이용 기간 중 7일씩 두 번까지 일시 정지", "평일 오전 9시부터 오후 6시까지 상담"],
  notices: ["이용권은 결제한 계정에서만 쓸 수 있어요", "이용 기간이 끝나면 저장한 내용은 30일 동안 보관해요", "일시 정지한 날만큼 이용 기간이 늘어나요"],
  rating: { average: 4.7, count: 128, bars: [{ label: "5점", percent: 78 }, { label: "4점", percent: 16 }, { label: "3점", percent: 4 }, { label: "2점", percent: 1 }, { label: "1점", percent: 1 }] },
  reviews: [
    { id: "r1", author: "김*늘", date: "2026.12.20", score: 5, text: "1개월씩 결제하다가 바꿨어요. 매달 신경 쓸 일이 없어서 편해요." },
    { id: "r2", author: "이*윤", date: "2026.12.11", score: 5, text: "여행 가는 동안 일시 정지를 썼는데 기간이 그대로 늘어나서 좋았어요." },
    { id: "r3", author: "최*우", date: "2026.11.28", score: 4, text: "기능은 만족해요. 두 명이 함께 쓰는 이용권도 있으면 좋겠어요." },
  ],
  faqs: [
    { question: "중간에 다른 이용권으로 바꿀 수 있나요?", answer: "이용권 화면에서 바꿀 수 있어요. 남은 기간은 새 이용권에 더해 드려요." },
    { question: "이용 중에 해지하면 환불되나요?", answer: "결제하고 7일 안에 이용하지 않았다면 전액 환불해 드려요. 그 뒤에는 이용한 기간을 빼고 환불해 드려요." },
    { question: "영수증은 어디서 받나요?", answer: "결제 내역에서 내려받거나 이메일로 받을 수 있어요." },
  ],
}

const num = (n: number) => n.toLocaleString("ko-KR")

function Loading() {
  return (
    <div aria-busy="true" className="flex w-full flex-1 flex-col gap-6 @2xl:mx-auto @2xl:max-w-5xl @2xl:flex-row @2xl:gap-10 @2xl:px-8 @2xl:pt-4">
      <Skeleton className="aspect-4/3 rounded-none @2xl:aspect-square @2xl:flex-1 @2xl:self-start @2xl:rounded-xl" />
      <div className="flex flex-col gap-3 px-page @2xl:flex-1 @2xl:px-0">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-7 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="mt-3 h-8 w-40" />
        <Skeleton className="mt-5 h-32 w-full" />
      </div>
    </div>
  )
}

export function DetailScreen({ item = SAMPLE, status = "ready", onApply, applyLabel = "신청하기", onBack, onShare, onSave, onRetry, reviewPolicyHref = "#", className }: DetailScreenProps) {
  const [saved, setSaved] = React.useState(false)
  const reviewsTab = React.useRef<HTMLButtonElement>(null)
  const rate = item.originalPrice ? Math.round((1 - item.price / item.originalPrice) * 100) : 0

  const toggleSave = () => {
    setSaved(!saved)
    onSave?.(!saved)
  }
  const openReviews = () => {
    reviewsTab.current?.focus({ preventScroll: true })
    reviewsTab.current?.click()
  }

  const save = (
    <Button variant="outline" size="icon-xl" aria-label={`${item.name} 찜하기`} aria-pressed={saved} onClick={toggleSave} className="aria-pressed:[&_svg]:fill-current">
      <HeartIcon />
    </Button>
  )
  const apply = <Button size="xl" className="flex-1" onClick={onApply}>{applyLabel}</Button>

  return (
    <div className={cn("@container flex min-h-dvh flex-col bg-bg text-fg", className)}>
      <AppBar>
        {onBack ? (
          <AppBarLeading>
            <AppBarBack label="뒤로" onClick={onBack} />
          </AppBarLeading>
        ) : null}
        {onShare ? (
          <AppBarActions>
            <AppBarAction label="공유하기" onClick={onShare}><Share2Icon /></AppBarAction>
          </AppBarActions>
        ) : null}
      </AppBar>

      {status === "loading" ? <Loading /> : null}
      {status === "error" ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon"><TriangleAlertIcon /></EmptyMedia>
            <EmptyTitle>내용을 불러오지 못했어요</EmptyTitle>
            <EmptyDescription>연결 상태를 확인하고 다시 시도해 주세요</EmptyDescription>
          </EmptyHeader>
          <EmptyContent><Button variant="outline" onClick={onRetry}>다시 시도</Button></EmptyContent>
        </Empty>
      ) : null}

      {status === "ready" ? (
        <main className="flex w-full flex-col pb-10 @2xl:mx-auto @2xl:max-w-5xl @2xl:px-8 @2xl:pt-4 @2xl:pb-16">
          <div className="flex flex-col gap-6 @2xl:flex-row @2xl:gap-10">
            <div
              className="flex aspect-4/3 items-center justify-center overflow-hidden bg-surface-muted text-fg-secondary @2xl:aspect-square @2xl:flex-1 @2xl:self-start @2xl:rounded-xl"
              style={!item.image && item.tone ? { backgroundColor: `var(--ds-palette-${item.tone}, var(--ds-surface-muted))`, color: `var(--ds-palette-${item.tone}-fg, var(--ds-fg-secondary))` } : undefined}
            >
              {item.image ? <img src={item.image} alt="" className="size-full object-cover" /> : item.mark ? <span aria-hidden="true" className="text-[4rem] leading-none font-title tracking-tight">{item.mark}</span> : <ImageIcon aria-hidden className="size-8 text-icon-subtle" />}
            </div>

            <div className="flex flex-col gap-6 px-page @2xl:flex-1 @2xl:px-0">
              <div className="flex flex-col gap-1.5">
                {item.category ? <p className="text-body-sm text-fg-tertiary">{item.category}</p> : null}
                <h1 className="text-title-1">{item.name}</h1>
                {item.description ? <p className="text-body text-fg-secondary">{item.description}</p> : null}
                {item.rating ? (
                  <button type="button" onClick={openReviews} className="inline-flex min-h-8 w-fit items-center rounded-sm text-body-sm text-fg-secondary underline-offset-4 hover:underline">
                    <Rating layout="single" value={item.rating.average} label={`5점 만점에 ${item.rating.average}점, 후기 ${item.rating.count}개 보기`}>
                      후기 {item.rating.count.toLocaleString("ko-KR")}개
                    </Rating>
                  </button>
                ) : null}
              </div>

              <Price align="start">
                {item.originalPrice ? <PriceOriginal label="정가" className="text-body-sm">{num(item.originalPrice)}원</PriceOriginal> : null}
                <PriceRow className="text-title-2">
                  {rate ? <PriceRate>{rate}%</PriceRate> : null}
                  <PriceValue size="lg" unit="원">{num(item.price)}</PriceValue>
                </PriceRow>
                {item.priceNote ? <PriceNote className="text-body-sm">{item.priceNote}</PriceNote> : null}
              </Price>

              <dl className="flex flex-col gap-3 rounded-xl bg-surface-subtle p-card text-body-sm">
                {item.facts.map((f) => (
                  <div key={f.label} className="flex gap-4">
                    <dt className="w-16 shrink-0 text-fg-tertiary">{f.label}</dt>
                    <dd className="min-w-0 flex-1 text-fg">{f.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="hidden gap-2 @2xl:flex">{save}{apply}</div>
            </div>
          </div>

          <Tabs followScroll defaultValue="info" className="mt-8 gap-12 [--tabs-top:calc(3.5rem+var(--ds-safe-top,0px))] @2xl:mt-14">
            <TabsList className="px-page @2xl:px-0">
              <TabsTrigger value="info">안내</TabsTrigger>
              <TabsTrigger ref={reviewsTab} value="reviews">후기{item.rating ? <TabsCount>{item.rating.count.toLocaleString("ko-KR")}</TabsCount> : null}</TabsTrigger>
              <TabsTrigger value="faq">자주 묻는 질문</TabsTrigger>
            </TabsList>

            <TabsContent value="info" className="-mt-5 flex flex-col gap-8 px-page @2xl:px-0">
              <section className="flex flex-col gap-3">
                <h2 className="text-title-3">포함된 내용</h2>
                <ul className="flex flex-col gap-2.5 text-body">
                  {item.includes.map((text) => (
                    <li key={text} className="flex gap-2"><CheckIcon aria-hidden className="mt-0.5 size-5 shrink-0" />{text}</li>
                  ))}
                </ul>
              </section>
              <section className="flex flex-col gap-3">
                <h2 className="text-title-3">이용 전 확인해 주세요</h2>
                <ul className="flex list-disc flex-col gap-1.5 pl-5 text-body-sm text-fg-secondary marker:text-fg-tertiary">
                  {item.notices.map((text) => <li key={text}>{text}</li>)}
                </ul>
              </section>
            </TabsContent>

            <TabsContent value="reviews" className="flex flex-col gap-5 px-page @2xl:px-0">
              <h2 className="text-title-3">후기</h2>
              {item.rating ? (
                <RatingSummary className="@2xl:max-w-md">
                  <RatingAverage value={item.rating.average} label={`5점 만점에 평균 ${item.rating.average}점`}>후기 {item.rating.count.toLocaleString("ko-KR")}개</RatingAverage>
                  <RatingBars>{item.rating.bars.map((b) => <RatingBar key={b.label} label={b.label} percent={b.percent} />)}</RatingBars>
                </RatingSummary>
              ) : null}
              {item.reviews.length ? (
                <ul className="flex flex-col border-t border-border">
                  {item.reviews.map((r) => (
                    <li key={r.id} className="flex flex-col gap-2 border-b border-border py-5">
                      <div className="flex items-center justify-between gap-3">
                        <Rating value={r.score} label={`5점 만점에 ${r.score}점`} showValue={false} />
                        <p className="text-caption text-fg-tertiary">{r.author} · <time className="tabular-nums">{r.date}</time></p>
                      </div>
                      <p className="text-body">{r.text}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-10 text-center text-body-sm text-fg-tertiary">아직 후기가 없어요</p>
              )}
              <a href={reviewPolicyHref} className="inline-flex min-h-8 w-fit items-center text-body-sm text-fg-secondary underline underline-offset-4 hover:text-fg">후기 운영 기준</a>
            </TabsContent>

            <TabsContent value="faq" className="flex flex-col gap-2 px-page @2xl:px-0">
              <h2 className="text-title-3">자주 묻는 질문</h2>
              <Accordion type="single" collapsible>
                {item.faqs.map((f) => (
                  <AccordionItem key={f.question} value={f.question}>
                    <AccordionTrigger>{f.question}</AccordionTrigger>
                    <AccordionContent>{f.answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </TabsContent>
          </Tabs>
        </main>
      ) : null}

      {status === "ready" ? (
        <ActionBar className="@2xl:hidden">
          <ActionBarActions>{save}{apply}</ActionBarActions>
        </ActionBar>
      ) : null}
    </div>
  )
}
