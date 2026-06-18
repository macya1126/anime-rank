"use client"

import Image from "next/image"
import type { Anime } from "@/types/anime"
import type { HistoryPoint } from "@/lib/historyUtils"
import { getTrend } from "@/lib/historyUtils"
import RisingBadge from "./RisingBadge"
import { CompactScoreChart } from "./ScoreChart"

const RANK_COLORS: Record<number, string> = {
  1: "text-yellow-400",
  2: "text-slate-300",
  3: "text-amber-600",
}

const TREND_BAR: Record<"up" | "down" | "flat", string> = {
  up:   "bg-rising",
  down: "bg-falling",
  flat: "bg-sub/30",
}

type Props = {
  anime: Anime
  position: number
  history: HistoryPoint[]
  category?: string
  isOpen?: boolean
  onToggle?: () => void
}

function formatMembers(n: number): string {
  if (n >= 10000) return `${Math.round(n / 10000)}万人`
  return `${n.toLocaleString()}人`
}

export default function RankingCard({ anime, position, history, isOpen = false, onToggle }: Props) {
  const rankColor = RANK_COLORS[position] ?? "text-sub"
  const trend = getTrend(history)

  return (
    <button
      onClick={onToggle}
      className="w-full flex gap-0 hover:bg-white/5 transition-colors text-left"
    >
      {/* トレンドインジケーターバー */}
      <div className={`w-1 shrink-0 ${TREND_BAR[trend]}`} />

      <div className="flex gap-3 p-4 flex-1 min-w-0">
        {/* 順位 */}
        <div className={`w-8 shrink-0 text-center font-bold text-lg pt-1 ${rankColor}`}>
          {position}
        </div>

        {/* サムネ */}
        <div className="relative w-16 h-24 shrink-0 rounded overflow-hidden bg-white/10">
          {anime.image_url ? (
            <Image
              src={anime.image_url}
              alt={anime.title}
              fill
              sizes="64px"
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-sub text-xs">
              No img
            </div>
          )}
        </div>

        {/* 情報 */}
        <div className="flex-1 min-w-0">
          <p className="text-fore font-semibold text-sm leading-snug truncate">
            {anime.title_japanese || anime.title}
          </p>
          <p className="text-sub text-xs truncate mb-1">{anime.title}</p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="flex items-center gap-1 font-bold text-fore">
              <span className="text-yellow-400">★</span>
              {anime.score?.toFixed(2) ?? "—"}
            </span>
            <span className="text-sub text-xs">{formatMembers(anime.scored_by ?? 0)}</span>
            <span className="text-sub text-xs">
              {anime.episodes != null ? `${anime.episodes}話` : "放送中"}
            </span>
            <span
              className={`text-xs px-1.5 py-0.5 rounded-full ${
                anime.status === "Finished Airing"
                  ? "bg-sub/20 text-sub"
                  : "bg-rising/20 text-rising"
              }`}
            >
              {anime.status === "Finished Airing" ? "完結" : "放送中"}
            </span>
            <RisingBadge rankChange={anime.rank_change} />
          </div>

          <CompactScoreChart history={history} trend={trend} />
        </div>
      </div>

      {/* 展開インジケーター */}
      <div className="flex items-center pr-4 pl-1 shrink-0 text-sub">
        <svg
          className={`w-4 h-4 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </button>
  )
}
