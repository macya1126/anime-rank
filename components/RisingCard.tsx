import Image from "next/image"
import Link from "next/link"
import type { Anime } from "@/types/anime"

function barColor(change: number): string {
  if (change >= 10) return "bg-emerald-400"
  if (change >= 5)  return "bg-rising"
  return "bg-rising/40"
}

function formatMembers(n: number): string {
  if (n >= 10000) return `${Math.round(n / 10000)}万人`
  return `${n.toLocaleString()}人`
}

export default function RisingCard({ anime }: { anime: Anime }) {
  const change = anime.rank_change ?? 0

  return (
    <div className="flex gap-3 bg-card rounded-xl overflow-hidden hover:bg-white/5 transition-colors">
      {/* 上昇幅インジケーターバー */}
      <div className={`w-1.5 shrink-0 ${barColor(change)}`} />

      {/* 上昇幅 */}
      <div className="w-14 shrink-0 flex items-center justify-center">
        <span className="text-rising font-black text-xl">↑{change}</span>
      </div>

      {/* サムネ */}
      <div className="relative w-14 h-20 shrink-0 my-3 rounded overflow-hidden bg-white/10">
        {anime.image_url ? (
          <Image src={anime.image_url} alt={anime.title} fill sizes="56px" className="object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-sub text-xs">No img</div>
        )}
      </div>

      {/* 情報 */}
      <div className="flex-1 min-w-0 py-3 pr-4">
        <Link
          href={`/anime/${anime.mal_id}`}
          className="text-fore font-semibold text-sm leading-snug truncate block hover:text-accent transition-colors"
        >
          {anime.title_japanese || anime.title}
        </Link>
        <p className="text-sub text-xs truncate mb-1">{anime.title}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs">
          <span className="flex items-center gap-1 font-bold text-fore">
            <span className="text-yellow-400">★</span>
            {anime.score?.toFixed(2) ?? "—"}
            {anime.score_change != null && anime.score_change !== 0 && (
              <span className={anime.score_change > 0 ? "text-rising" : "text-falling"}>
                ({anime.score_change > 0 ? "+" : ""}{anime.score_change.toFixed(2)})
              </span>
            )}
          </span>
          <span className="text-sub">{formatMembers(anime.scored_by ?? 0)}</span>
          <span className="text-sub">{anime.episodes != null ? `${anime.episodes}話` : "放送中"}</span>
          <span className={`px-1.5 py-0.5 rounded-full ${
            anime.status === "Finished Airing" ? "bg-sub/20 text-sub" : "bg-rising/20 text-rising"
          }`}>
            {anime.status === "Finished Airing" ? "完結" : "放送中"}
          </span>
        </div>
      </div>
    </div>
  )
}
