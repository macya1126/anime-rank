"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"

// ─── 型 ─────────────────────────────────────────────────────────────────────

export type RelatedCategory = {
  href: string
  label: string
  imageUrl: string
}

export type RankingListItem = {
  position: number
  title: string
  mal_id: number
}

type GenreItem = {
  name: string
  href: string
  backdropUrl: string | null
}

type Props = {
  rankingList: RankingListItem[]
  relatedCategories: RelatedCategory[]
}

// ─── スクロールハンドラ ───────────────────────────────────────────────────────

function scrollToCard(mal_id: number, position: number) {
  const el = document.getElementById(`anime-card-${mal_id}`)
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" })
  } else {
    // カードがまだ表示されていない → RankingListClient に展開を依頼
    window.dispatchEvent(
      new CustomEvent<{ mal_id: number; position: number }>("anime-scroll-to", {
        detail: { mal_id, position },
      })
    )
    // React の再レンダリング後（300ms）にスクロール
    setTimeout(() => {
      document.getElementById(`anime-card-${mal_id}`)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      })
    }, 300)
  }
}

// ─── コンポーネント ──────────────────────────────────────────────────────────

export default function BottomSections({ rankingList, relatedCategories }: Props) {
  const [genres, setGenres] = useState<GenreItem[]>([])
  const [genreLoading, setGenreLoading] = useState(true)

  useEffect(() => {
    fetch("/api/genre-images")
      .then((r) => r.json())
      .then((data: GenreItem[]) => {
        setGenres(data)
        setGenreLoading(false)
      })
      .catch(() => setGenreLoading(false))
  }, [])

  // 左列：前半 / 右列：後半
  const mid = Math.ceil(rankingList.length / 2)
  const leftCol = rankingList.slice(0, mid)
  const rightCol = rankingList.slice(mid)

  return (
    <div className="mt-12 space-y-14 pb-10">

      {/* ── ランキング一覧（全件・2列・左から縦に順番） ─────────── */}
      {rankingList.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-gray-900 text-center mb-4">
            ランキング一覧
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 border border-gray-200 rounded-xl overflow-hidden divide-y-0">
            {/* 左列：1〜ceil(N/2) */}
            <div className="sm:border-r sm:border-gray-200">
              {leftCol.map((item) => (
                <button
                  key={item.position}
                  onClick={() => scrollToCard(item.mal_id, item.position)}
                  className="w-full flex items-center gap-3 px-4 py-2 border-b border-gray-100 hover:bg-gray-50 transition-colors text-left"
                >
                  <span className="text-sm font-bold text-gray-400 w-8 text-right shrink-0 tabular-nums">
                    {item.position}
                  </span>
                  <span className="text-sm text-gray-800 truncate">{item.title}</span>
                </button>
              ))}
            </div>
            {/* 右列：ceil(N/2)+1〜N */}
            <div>
              {rightCol.map((item) => (
                <button
                  key={item.position}
                  onClick={() => scrollToCard(item.mal_id, item.position)}
                  className="w-full flex items-center gap-3 px-4 py-2 border-b border-gray-100 hover:bg-gray-50 transition-colors text-left"
                >
                  <span className="text-sm font-bold text-gray-400 w-8 text-right shrink-0 tabular-nums">
                    {item.position}
                  </span>
                  <span className="text-sm text-gray-800 truncate">{item.title}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── 関連ランキング ───────────────────────────────────────── */}
      {relatedCategories.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-gray-900 text-center mb-4">
            関連ランキング
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {relatedCategories.map((cat) => (
              <Link key={cat.href} href={cat.href} className="block">
                <div className="relative h-[120px] rounded-xl overflow-hidden group">
                  <Image
                    src={cat.imageUrl}
                    fill
                    sizes="(max-width: 640px) 50vw, 33vw"
                    alt={cat.label}
                    className="object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/55" />
                  <span className="absolute inset-0 flex items-center justify-center text-white font-bold text-sm text-center px-2 drop-shadow-md">
                    {cat.label}アニメ ランキング
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── ジャンルから探す ─────────────────────────────────────── */}
      <section>
        <h2 className="text-xl font-bold text-gray-900 text-center mb-4">
          ジャンルから探す
        </h2>
        {genreLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-[120px] rounded-xl bg-gray-200 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {genres.map((g) => (
              <Link key={`${g.name}-${g.href}`} href={g.href} className="block">
                <div className="relative h-[120px] rounded-xl overflow-hidden group">
                  {g.backdropUrl ? (
                    <Image
                      src={g.backdropUrl}
                      fill
                      sizes="(max-width: 640px) 50vw, 25vw"
                      alt={g.name}
                      className="object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gray-400" />
                  )}
                  <div className="absolute inset-0 bg-black/55" />
                  <span className="absolute inset-0 flex items-center justify-center text-white font-bold text-sm drop-shadow-md">
                    {g.name}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
