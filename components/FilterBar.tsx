"use client"

import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { useCallback, useState } from "react"
import { GENRE_OPTIONS } from "@/types/anime"

export type FilterState = {
  episodes:  string
  year:      string
  finished:  string
  sort:      string
  min_score: string
  genre:     string
}

const EPISODE_OPTIONS = [
  { value: "",      label: "話数：全て" },
  { value: "short", label: "12話以下" },
  { value: "mid",   label: "13〜24話" },
  { value: "long",  label: "25話以上" },
]

const YEAR_OPTIONS = [
  { value: "",      label: "年：全て" },
  { value: "2026",  label: "2026" },
  { value: "2025",  label: "2025" },
  { value: "2024",  label: "2024" },
  { value: "2023",  label: "2023" },
  { value: "older", label: "それ以前" },
]

const SORT_OPTIONS = [
  { value: "",        label: "スコア順" },
  { value: "members", label: "登録者数順" },
  { value: "rising",  label: "急上昇順" },
]

const MIN_SCORE_OPTIONS = [
  { value: "",    label: "最低スコア：全て" },
  { value: "7.0", label: "7.0以上" },
  { value: "7.5", label: "7.5以上" },
  { value: "8.0", label: "8.0以上" },
  { value: "8.5", label: "8.5以上" },
]

const SELECT_CLASS =
  "bg-white border border-gray-200 text-gray-700 text-sm rounded px-3 py-1.5 focus:outline-none focus:border-blue-400"

type Props = {
  filters: FilterState
  showGenre?: boolean
  hideSort?: boolean
}

export default function FilterBar({ filters, showGenre = false, hideSort = false }: Props) {
  const router   = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const update = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) params.set(key, value)
      else params.delete(key)
      router.push(`${pathname}?${params.toString()}`)
    },
    [router, pathname, searchParams]
  )

  const reset = useCallback(() => {
    router.push(pathname)
  }, [router, pathname])

  const hasFilters = Object.values(filters).some(Boolean)

  const controls = (
    <div className="flex flex-wrap items-center gap-2">
      {/* ソート */}
      {!hideSort && (
        <select value={filters.sort} onChange={(e) => update("sort", e.target.value)} className={SELECT_CLASS}>
          {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      )}

      {/* 話数 */}
      <select value={filters.episodes} onChange={(e) => update("episodes", e.target.value)} className={SELECT_CLASS}>
        {EPISODE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>

      {/* 年 */}
      <select value={filters.year} onChange={(e) => update("year", e.target.value)} className={SELECT_CLASS}>
        {YEAR_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>

      {/* 最低スコア */}
      <select value={filters.min_score} onChange={(e) => update("min_score", e.target.value)} className={SELECT_CLASS}>
        {MIN_SCORE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>

      {/* ジャンル */}
      {showGenre && (
        <select value={filters.genre} onChange={(e) => update("genre", e.target.value)} className={SELECT_CLASS}>
          {GENRE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      )}

      {/* 完結済み */}
      <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={filters.finished === "1"}
          onChange={(e) => update("finished", e.target.checked ? "1" : "")}
          className="accent-accent w-4 h-4"
        />
        完結済みのみ
      </label>

      {/* リセット */}
      {hasFilters && (
        <button onClick={reset} className="text-xs text-gray-400 hover:text-gray-700 underline">
          リセット
        </button>
      )}
    </div>
  )

  return (
    <div className="mb-4">
      {/* PC：横一列 */}
      <div className="hidden md:block py-2">{controls}</div>

      {/* スマホ：ドロワー */}
      <div className="md:hidden">
        <button
          onClick={() => setDrawerOpen(!drawerOpen)}
          className="flex items-center gap-2 text-sm bg-white border border-gray-200 rounded px-4 py-2 text-gray-700 shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M3 4h18M6 8h12M9 12h6" />
          </svg>
          絞り込み
          {hasFilters && (
            <span className="ml-1 bg-accent text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
              !
            </span>
          )}
        </button>

        {drawerOpen && (
          <div className="mt-2 p-4 bg-white border border-gray-200 rounded-xl flex flex-col gap-3 shadow-sm">
            {controls}
            <button
              onClick={() => setDrawerOpen(false)}
              className="text-xs text-gray-400 self-end"
            >
              閉じる
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
