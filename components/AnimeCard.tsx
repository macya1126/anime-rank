"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import type { Anime } from "@/types/anime"
import type { HistoryPoint } from "@/lib/historyUtils"

// ─── 型定義 ─────────────────────────────────────────────────────────────────

export type CardData = {
  backdropUrl: string | null
  posterUrl: string | null
  streaming: { name: string; logoUrl: string }[]
  latestEpisode: {
    number: number
    titleJa: string | null
    aired: string | null
    score: number | null
    stillUrl: string | null
  } | null
  cast: { name: string; profileUrl: string | null; character: string }[]
  studios: string
}

// ─── 日本語変換マップ（_ja フィールドがない旧データへのフォールバック） ────────

const SEASON_JA: Record<string, string> = {
  spring: "春", summer: "夏", fall: "秋", autumn: "秋", winter: "冬",
}

const SOURCE_JA: Record<string, string> = {
  "Manga":        "漫画",
  "Light novel":  "ライトノベル",
  "Original":     "オリジナル",
  "Game":         "ゲーム",
  "Visual novel": "ビジュアルノベル",
  "Novel":        "小説",
  "Web manga":    "Webマンガ",
  "Book":         "書籍",
  "Music":        "音楽",
}

const RATING_JA: Record<string, string> = {
  "G - All Ages":              "全年齢",
  "PG - Children":             "子ども向け",
  "PG-13 - Teens 13 or older": "13歳以上",
  "R - 17+":                   "17歳以上",
  "R+ - Mild Nudity":          "成人向け（軽度）",
  "Rx - Hentai":               "成人向け",
  "TV-MA":                     "成人向け",
  "TV-14":                     "14歳以上",
}

// ─── 定数 ────────────────────────────────────────────────────────────────────

const SERVICE_COLORS: Record<string, string> = {
  "Netflix":            "#E50914",
  "Amazon Prime Video": "#00A8E0",
  "Disney Plus":        "#113CCF",
  "Hulu":               "#1CE783",
  "U-NEXT":             "#6B4FBB",
  "dアニメストア":       "#FF6600",
  "ABEMA":              "#00A0E9",
  "Crunchyroll":        "#F47521",
  "FOD":                "#006AB7",
  "DMM TV":             "#FF0052",
  "バンダイチャンネル":  "#E4007F",
  "ニコニコ":            "#333333",
  "Lemino":             "#00B900",
  "WOWOW":              "#CC0000",
}

const SEARCH_URLS: Record<string, (t: string) => string> = {
  "Netflix":            (t) => `https://www.netflix.com/search?q=${encodeURIComponent(t)}`,
  "Amazon Prime Video": (t) => `https://www.amazon.co.jp/s?k=${encodeURIComponent(t)}&i=instant-video`,
  "Disney Plus":        (t) => `https://www.disneyplus.com/search/${encodeURIComponent(t)}`,
  "Hulu":               (t) => `https://www.hulu.jp/search?q=${encodeURIComponent(t)}`,
  "U-NEXT":             (t) => `https://video.unext.jp/search?query=${encodeURIComponent(t)}`,
  "dアニメストア":       (t) => `https://animestore.docomo.ne.jp/animestore/sch_pc?searchKey=${encodeURIComponent(t)}`,
  "ABEMA":              (t) => `https://abema.tv/search?q=${encodeURIComponent(t)}`,
  "Crunchyroll":        (t) => `https://www.crunchyroll.com/search?q=${encodeURIComponent(t)}`,
  "FOD":                (t) => `https://fod.fujitv.co.jp/search/result/?search=${encodeURIComponent(t)}`,
  "DMM TV":             (t) => `https://tv.dmm.com/vod/search/?query=${encodeURIComponent(t)}`,
  "バンダイチャンネル":  (t) => `https://www.b-ch.com/search/?q=${encodeURIComponent(t)}`,
  "ニコニコ":            (t) => `https://www.nicovideo.jp/search/${encodeURIComponent(t)}`,
  "Lemino":             (t) => `https://lemino.docomo.ne.jp/search?query=${encodeURIComponent(t)}`,
  "WOWOW":              (t) => `https://www.wowow.co.jp/search/?q=${encodeURIComponent(t)}`,
}

// ─── ヘルパー ─────────────────────────────────────────────────────────────────

function formatMembers(n: number): string {
  if (n >= 10000) return `${Math.round(n / 10000)}万人`
  return `${n.toLocaleString()}人`
}

// ① 順位バッジ：1位=金 / 2位=銀 / 3位=銅 / 4位以降=赤
function RankBadge({ position }: { position: number }) {
  const cls =
    position === 1 ? "bg-yellow-400 text-black" :
    position === 2 ? "bg-gray-300 text-black" :
    position === 3 ? "bg-amber-600 text-white" :
    "bg-red-500 text-white"
  return (
    <span className={`w-8 h-8 flex items-center justify-center rounded font-bold text-sm shrink-0 ${cls}`}>
      {position}
    </span>
  )
}

// 順位変動バッジ
function ChangeBadge({ change }: { change: number | null }) {
  if (change === null)
    return <span className="shrink-0 px-1.5 py-0.5 text-xs rounded-full bg-yellow-100 text-yellow-700 font-bold">NEW</span>
  if (change > 0)
    return <span className="shrink-0 px-1.5 py-0.5 text-xs rounded-full bg-green-100 text-green-700 font-bold">↑{change}</span>
  if (change < 0)
    return <span className="shrink-0 px-1.5 py-0.5 text-xs rounded-full bg-red-100 text-red-700 font-bold">↓{Math.abs(change)}</span>
  return <span className="shrink-0 px-1.5 py-0.5 text-xs rounded-full bg-gray-100 text-gray-500">→</span>
}

// ② スター（5段階）
function StarRating({ score }: { score: number }) {
  const filled = Math.min(5, Math.max(0, Math.round(score / 2)))
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg
          key={i}
          className={`w-4 h-4 ${i <= filled ? "text-yellow-400" : "text-gray-200"}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )
}

// スケルトン
function Skel({ className }: { className?: string }) {
  return <div className={`animate-pulse bg-gray-200 rounded ${className ?? ""}`} />
}

// 配信サービスボタン（ブランドカラーホバー）
function ServiceButton({
  service,
  searchTitle,
}: {
  service: { name: string; logoUrl: string }
  searchTitle: string
}) {
  const [hovered, setHovered] = useState(false)
  const href = SEARCH_URLS[service.name]?.(searchTitle)
  const brand = SERVICE_COLORS[service.name]

  const btnStyle: React.CSSProperties =
    hovered && brand
      ? { backgroundColor: brand, borderColor: brand, color: "#fff" }
      : {}

  const inner = (
    <span
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-gray-200 bg-white shadow-sm cursor-pointer transition-colors duration-150 text-sm font-medium whitespace-nowrap text-gray-700 select-none"
      style={btnStyle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span className="relative w-5 h-5 rounded-full overflow-hidden bg-white border border-gray-100 shrink-0 inline-flex">
        <Image src={service.logoUrl} alt={service.name} fill sizes="20px" className="object-contain p-0.5" />
      </span>
      {service.name}
    </span>
  )

  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer noopener">
        {inner}
      </a>
    )
  }
  return inner
}

// セクションラベル
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
      {children}
    </p>
  )
}

// ─── メインコンポーネント ────────────────────────────────────────────────────

type Props = {
  anime: Anime
  position: number
  history: HistoryPoint[]
  cardData: CardData | undefined | null
}

export default function AnimeCard({ anime, position, cardData }: Props) {
  const loading = cardData === undefined
  const searchTitle = anime.title_japanese || anime.title

  // あらすじ翻訳（/api/translate 経由・メモリキャッシュ有）
  const [synopsisJa, setSynopsisJa] = useState<string>("読み込み中...")

  useEffect(() => {
    if (!anime.synopsis) {
      setSynopsisJa("あらすじ情報なし")
      return
    }
    fetch(`/api/translate?malId=${anime.mal_id}&text=${encodeURIComponent(anime.synopsis)}`)
      .then((r) => r.json())
      .then((d: { translated?: string }) => setSynopsisJa(d.translated || "あらすじ情報なし"))
      .catch(() => setSynopsisJa(anime.synopsis || "あらすじ情報なし"))
  }, [anime.mal_id, anime.synopsis])

  // Jikan の image_url を常に使用（TMDB画像で上書きしない）
  const posterUrl = anime.image_url

  // ステータス表示（_ja フィールド優先、なければ固定マップ）
  const statusLabel =
    anime.status_ja ||
    (anime.status === "Finished Airing"  ? "完結"   :
     anime.status === "Not yet aired"    ? "放送予定" :
                                           "放送中")
  const statusBadgeClass =
    anime.status === "Finished Airing"  ? "bg-gray-100 text-gray-500" :
    anime.status === "Not yet aired"    ? "bg-blue-100 text-blue-700"  :
                                          "bg-green-100 text-green-700"

  // 季節表示（_ja フィールド優先）
  const seasonDisplay =
    anime.season_ja ||
    (anime.season ? (SEASON_JA[anime.season.toLowerCase()] ?? anime.season) : null)

  // 原作表示（_ja フィールド優先）
  const sourceDisplay =
    anime.source_ja ||
    (anime.source ? (SOURCE_JA[anime.source] ?? anime.source) : null)

  // レーティング表示（_ja フィールド優先）
  const ratingDisplay =
    anime.rating_ja ||
    (anime.rating ? (RATING_JA[anime.rating] ?? anime.rating) : null)

  const isMovie =
    (anime.episodes === 1 && anime.status === "Finished Airing") ||
    !!(anime.title_japanese?.includes("劇場")) ||
    !!(anime.title?.toLowerCase().includes("movie")) ||
    anime.type === "Movie"

  const showEpisode   = !isMovie && (loading || !!cardData?.latestEpisode)
  const showCast      = loading || (!!cardData && cardData.cast.length > 0)
  const showStreaming  = !isMovie && (loading || (!!cardData && cardData.streaming.length > 0))

  return (
    <article className="bg-white">

      {/* ① タイトル行 */}
      <div className="flex items-center gap-2 px-4 pt-4 pb-2">
        <RankBadge position={position} />
        <span className="flex-1 text-xl font-bold text-gray-900 leading-snug line-clamp-1">
          {anime.title_japanese || anime.title}
        </span>
        <ChangeBadge change={anime.rank_change} />
      </div>

      {/* ② スコア行 */}
      <div className="flex items-center gap-2 px-4 pb-3">
        <StarRating score={anime.score ?? 0} />
        <span className="text-2xl font-bold text-gray-900 leading-none">
          {anime.score?.toFixed(2) ?? "—"}点
        </span>
        <span className="text-sm text-gray-500">
          （{formatMembers(anime.scored_by ?? 0)}が評価）
        </span>
      </div>

      {/* ③ 2カラム：ポスター＋右カラム */}
      <div className="flex gap-4 px-4 pb-4">

        {/* 左：縦長ポスター PC:200×280 / SP:120×168 */}
        <div className="w-[120px] h-[168px] sm:w-[200px] sm:h-[280px] shrink-0 relative rounded-lg overflow-hidden bg-gray-100">
          {posterUrl ? (
            <Image
              src={posterUrl}
              alt={anime.title}
              fill
              sizes="(max-width: 640px) 120px, 200px"
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-gray-200" />
          )}
        </div>

        {/* 右カラム */}
        <div className="flex-1 min-w-0 flex flex-col gap-3">

          {/* あらすじ（/api/translate で翻訳・メモリキャッシュ） */}
          <div>
            <SectionLabel>あらすじ</SectionLabel>
            {synopsisJa === "読み込み中..." ? (
              <div className="space-y-1.5">
                <Skel className="h-3 w-full" />
                <Skel className="h-3 w-full" />
                <Skel className="h-3 w-4/5" />
              </div>
            ) : synopsisJa === "あらすじ情報なし" ? (
              <p className="text-sm text-gray-400">あらすじ情報なし</p>
            ) : (
              <p className="text-sm text-gray-700 leading-relaxed line-clamp-3 sm:line-clamp-none">
                {synopsisJa}
              </p>
            )}
          </div>

          {/* 区切り */}
          <div className="border-t border-gray-100" />

          {/* 放送情報 */}
          <div>
            <SectionLabel>放送情報</SectionLabel>
            <ul className="text-sm text-gray-700 space-y-1">
              {/* 放送年・季節 */}
              {(anime.year || seasonDisplay) && (
                <li>
                  {[anime.year && `${anime.year}年`, seasonDisplay].filter(Boolean).join("・")}
                </li>
              )}
              {/* 話数＋ステータスバッジ */}
              <li className="flex items-center gap-2 flex-wrap">
                {anime.episodes != null && <span>{anime.episodes}話</span>}
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${statusBadgeClass}`}>
                  {statusLabel}
                </span>
              </li>
              {/* スタジオ（API から） */}
              {loading ? (
                <li><Skel className="h-3 w-3/4" /></li>
              ) : cardData?.studios ? (
                <li className="text-gray-600">{cardData.studios}</li>
              ) : null}
              {/* 原作 */}
              {sourceDisplay && (
                <li className="text-gray-600">原作：{sourceDisplay}</li>
              )}
              {/* レーティング */}
              {ratingDisplay && (
                <li className="text-gray-600">{ratingDisplay}</li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* ④ 配信サービス（0件の場合はセクションごと非表示） */}
      {showStreaming && (
        <div className="border-t border-gray-100 px-4 py-3">
          <SectionLabel>配信サービス</SectionLabel>
          {loading ? (
            <div className="flex gap-2">
              {[0, 1, 2].map((i) => <Skel key={i} className="w-[56px] h-[70px] rounded-lg" />)}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {cardData!.streaming.slice(0, 6).map((s) => (
                <ServiceButton key={s.name} service={s} searchTitle={searchTitle} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ⑤ 最新エピソード（データなし→非表示） */}
      {showEpisode && (
        <div className="border-t border-gray-100 px-4 py-3">
          <SectionLabel>最新エピソード</SectionLabel>
          {loading ? (
            <div className="flex gap-3 items-center">
              <Skel className="w-24 h-14 shrink-0 rounded-lg" />
              <div className="flex-1 space-y-1.5">
                <Skel className="h-3 w-full" />
                <Skel className="h-3 w-1/2" />
              </div>
            </div>
          ) : cardData?.latestEpisode ? (
            <div className="flex gap-3 items-center bg-gray-50 rounded-lg p-2">
              <div className="relative w-24 h-14 shrink-0 rounded-lg overflow-hidden bg-gray-200">
                {cardData.latestEpisode.stillUrl ? (
                  <Image
                    src={cardData.latestEpisode.stillUrl}
                    alt=""
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-gray-400 text-[10px]">No Image</span>
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 line-clamp-1">
                  <span className="text-gray-400 mr-1">#{cardData.latestEpisode.number}</span>
                  {cardData.latestEpisode.titleJa || `第${cardData.latestEpisode.number}話`}
                </p>
                <div className="flex gap-3 text-xs text-gray-500 mt-0.5">
                  {cardData.latestEpisode.aired && <span>{cardData.latestEpisode.aired}</span>}
                  {cardData.latestEpisode.score != null && (
                    <span className="text-yellow-500 font-medium">
                      ★{cardData.latestEpisode.score.toFixed(1)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* ⑥ キャスト（データなし→非表示、スマホ2人・PC4人） */}
      {showCast && (
        <div className="border-t border-gray-100 px-4 py-3 pb-4">
          <SectionLabel>キャスト</SectionLabel>
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flex gap-2 items-center bg-gray-50 rounded-lg p-2">
                  <Skel className="w-9 h-9 rounded-full shrink-0" />
                  <div className="flex-1 space-y-1">
                    <Skel className="h-2.5" />
                    <Skel className="h-2.5 w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : cardData?.cast && cardData.cast.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {cardData.cast.slice(0, 4).map((c, i) => (
                <div
                  key={i}
                  className={`flex gap-2 items-center bg-gray-50 rounded-lg p-2 ${i >= 2 ? "hidden sm:flex" : ""}`}
                >
                  <div className="relative w-9 h-9 shrink-0 rounded-full overflow-hidden bg-gray-200">
                    {c.profileUrl && (
                      <Image
                        src={c.profileUrl}
                        alt={c.name}
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-gray-900 truncate">
                      {c.character || c.name}
                    </p>
                    <p className="text-[10px] text-gray-500 truncate">CV: {c.name}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      )}
    </article>
  )
}
