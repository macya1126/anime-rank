"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import Image from "next/image"
import type { Anime } from "@/types/anime"
import type { HistoryPoint } from "@/lib/historyUtils"
import { ExpandedScoreChart } from "./ScoreChart"

function getTrend(history: HistoryPoint[]): "up" | "down" | "flat" {
  if (history.length < 2) return "flat"
  const diff = history[history.length - 1].score - history[0].score
  if (diff > 0.05) return "up"
  if (diff < -0.05) return "down"
  return "flat"
}

function formatMembers(n: number): string {
  if (n >= 10000) return `${Math.round(n / 10000)}万人`
  return `${n.toLocaleString()}人`
}

type Props = {
  anime: Anime
  category: string
  onClose: () => void
}

export default function ChartModal({ anime, category, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [history, setHistory] = useState<HistoryPoint[]>([])
  const [loading, setLoading] = useState(true)

  // モーダルを開く
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = ""
    }
  }, [])

  // 30日分の履歴を遅延取得
  useEffect(() => {
    setLoading(true)
    fetch(`/api/history/${anime.mal_id}?category=${category}&days=30`)
      .then((r) => r.json())
      .then((data) => setHistory(data.history ?? []))
      .catch(() => setHistory([]))
      .finally(() => setLoading(false))
  }, [anime.mal_id, category])

  // ESC キーで閉じる（dialog のネイティブ挙動に合わせてクリーンアップ）
  const handleCancel = useCallback(
    (e: Event) => {
      e.preventDefault()
      onClose()
    },
    [onClose]
  )

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.addEventListener("cancel", handleCancel)
    return () => dialog.removeEventListener("cancel", handleCancel)
  }, [handleCancel])

  // 背景クリックで閉じる
  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) onClose()
  }

  const trend = getTrend(history)
  const hasHistory = history.length >= 2

  return (
    <dialog
      ref={dialogRef}
      onClick={handleBackdropClick}
      className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-card text-fore rounded-2xl p-0 backdrop:bg-black/60 outline-none"
    >
      {/* ヘッダー */}
      <div className="sticky top-0 bg-card border-b border-white/10 px-5 py-4 flex items-start justify-between gap-3 z-10">
        <div className="min-w-0">
          <p className="font-bold text-base leading-tight">
            {anime.title_japanese || anime.title}
          </p>
          <p className="text-sub text-xs mt-0.5 truncate">{anime.title}</p>
        </div>
        <button
          onClick={onClose}
          className="shrink-0 text-sub hover:text-fore text-xl leading-none mt-0.5"
          aria-label="閉じる"
        >
          ✕
        </button>
      </div>

      <div className="px-5 py-4 flex flex-col gap-6">
        {/* 作品情報 */}
        <div className="flex gap-4">
          <div className="relative w-20 h-28 shrink-0 rounded overflow-hidden bg-white/10">
            {anime.image_url && (
              <Image src={anime.image_url} alt={anime.title} fill sizes="80px" className="object-cover" />
            )}
          </div>
          <div className="flex flex-col gap-1.5 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-yellow-400 font-bold text-lg">★ {anime.score?.toFixed(2) ?? "—"}</span>
              {anime.score_change != null && anime.score_change !== 0 && (
                <span className={`text-xs ${anime.score_change > 0 ? "text-rising" : "text-falling"}`}>
                  ({anime.score_change > 0 ? "+" : ""}{anime.score_change.toFixed(2)})
                </span>
              )}
            </div>
            <p className="text-sub text-xs">評価人数：{formatMembers(anime.scored_by ?? 0)}</p>
            {anime.rank != null && (
              <p className="text-sub text-xs">順位：#{anime.rank}（MAL全体）</p>
            )}
            <p className="text-sub text-xs">
              {anime.episodes != null ? `${anime.episodes}話` : "話数不明"} ／{" "}
              {anime.status === "Finished Airing" ? "完結済み" : "放送中"}
            </p>
            {anime.year && (
              <p className="text-sub text-xs">
                {anime.year}年{anime.season ? `・${anime.season}` : ""}
              </p>
            )}
            {anime.genres.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1">
                {anime.genres.slice(0, 4).map((g) => (
                  <span key={g} className="text-xs bg-white/10 text-sub px-1.5 py-0.5 rounded">
                    {g}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* グラフ */}
        {loading ? (
          <div className="h-[300px] flex items-center justify-center text-sub text-sm">
            読み込み中...
          </div>
        ) : (
          <>
            <div>
              <h3 className="text-sm font-semibold mb-2 text-sub">
                スコア推移（過去{history.length}日）
              </h3>
              {hasHistory ? (
                <ExpandedScoreChart
                  history={history}
                  dataKey="score"
                  label="スコア"
                  trend={trend}
                  currentValue={anime.score}
                />
              ) : (
                <div className="h-20 flex items-center justify-center text-sub text-sm">
                  データ蓄積中...（2日分以上のデータが揃うと表示されます）
                </div>
              )}
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-2 text-sub">
                順位推移（過去{history.length}日）
              </h3>
              {hasHistory ? (
                <ExpandedScoreChart
                  history={history}
                  dataKey="rank"
                  label="順位"
                  invertY
                  currentValue={anime.rank}
                />
              ) : (
                <div className="h-20 flex items-center justify-center text-sub text-sm">
                  データ蓄積中...
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </dialog>
  )
}
