"use client"

import { useState, useEffect, useRef, useCallback, Fragment } from "react"
import type { Anime } from "@/types/anime"
import type { HistoryPoint } from "@/lib/historyUtils"
import AnimeCard, { type CardData } from "@/components/AnimeCard"
import RisingCard from "@/components/RisingCard"
import AdBanner from "@/components/AdBanner"

type AnimeWithHistory = Anime & { scoreHistory: HistoryPoint[] }

type Props = {
  items: AnimeWithHistory[]
  isRising: boolean
  category: string
}

const PAGE_SIZE = 25

// ─── カード間広告枠 ────────────────────────────────────────────────────────────
// count: 1〜5 のランダムな横並び広告スペース数（親から渡す）

function AdRow({ count }: { count: number }) {
  return (
    <div className="flex gap-2 p-2" style={{ height: "200px" }}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex-1 bg-[#f0f0f0] border border-dashed border-gray-300 rounded-lg flex items-center justify-center"
        >
          <span className="text-gray-400 text-sm">広告</span>
        </div>
      ))}
    </div>
  )
}

// ─── メインコンポーネント ──────────────────────────────────────────────────────

export default function RankingListClient({ items, isRising }: Props) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [cardDataMap, setCardDataMap] = useState<Map<number, CardData | null>>(new Map())
  const fetchingRef = useRef<Set<number>>(new Set())

  // 広告スロットのランダムカウント（SSR/CSRのhydration不一致を避けるためuseEffectで生成）
  const [adCounts, setAdCounts] = useState<number[]>([])
  useEffect(() => {
    const maxSlots = Math.ceil(items.length / 3)
    setAdCounts(Array.from({ length: maxSlots }, () => Math.floor(Math.random() * 5) + 1))
  }, [items.length])

  // ランキング一覧クリックから飛んでくる「展開リクエスト」を受信
  useEffect(() => {
    const handler = (e: Event) => {
      const { position } = (
        e as CustomEvent<{ mal_id: number; position: number }>
      ).detail
      setVisibleCount((prev) => Math.max(prev, position))
    }
    window.addEventListener("anime-scroll-to", handler)
    return () => window.removeEventListener("anime-scroll-to", handler)
  }, [])

  const fetchOne = useCallback((anime: AnimeWithHistory) => {
    if (fetchingRef.current.has(anime.mal_id)) return
    fetchingRef.current.add(anime.mal_id)

    const tja = encodeURIComponent(anime.title_japanese || "")
    const ten = encodeURIComponent(anime.title || "")

    fetch(`/api/anime-detail/${anime.mal_id}?tja=${tja}&ten=${ten}`)
      .then((r) => r.json())
      .then((data: CardData) => {
        setCardDataMap((prev) => new Map(prev).set(anime.mal_id, data))
      })
      .catch(() => {
        setCardDataMap((prev) => new Map(prev).set(anime.mal_id, null))
      })
  }, [])

  useEffect(() => {
    const visible = items.slice(0, visibleCount)
    visible.forEach((anime) => fetchOne(anime))
  }, [visibleCount, items, fetchOne])

  const visible = items.slice(0, visibleCount)
  const allLoaded = visibleCount >= items.length

  return (
    <>
      <div className="flex flex-col divide-y divide-gray-200 border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        {visible.map((anime, i) => {
          // 3位と4位の間、6位と7位の間、... （i=2,5,8,...）かつ最後のカードの後は挿入しない
          const showAd = (i + 1) % 3 === 0 && i < visible.length - 1
          const adSlotIndex = Math.floor(i / 3)

          return (
            <Fragment key={`${anime.mal_id}-${i}`}>
              {isRising ? (
                <div id={`anime-card-${anime.mal_id}`}>
                  <RisingCard anime={anime} />
                </div>
              ) : (
                <div id={`anime-card-${anime.mal_id}`}>
                  <AnimeCard
                    anime={anime}
                    position={i + 1}
                    history={anime.scoreHistory}
                    cardData={cardDataMap.get(anime.mal_id)}
                  />
                </div>
              )}
              {showAd && <AdRow count={adCounts[adSlotIndex] ?? 1} />}
            </Fragment>
          )
        })}
        {!isRising && <AdBanner slot="XXXXXXXXXX" format="auto" fullWidth />}
      </div>

      {!allLoaded && (
        <button
          onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
          className="mt-4 w-full py-3 rounded-lg bg-white border border-gray-200 text-gray-600 text-sm hover:bg-gray-50 hover:text-gray-900 shadow-sm transition-colors"
        >
          もっと見る（あと {items.length - visibleCount} 件）
        </button>
      )}
    </>
  )
}
