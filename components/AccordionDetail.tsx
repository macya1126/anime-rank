"use client"

import { useEffect, useState } from "react"
import Image from "next/image"

type StreamingService = { name: string; logoUrl: string }
type Episode = {
  mal_id: number
  title: string | null
  title_japanese: string | null
  aired: string | null
  score: number | null
  filler: boolean
  recap: boolean
}
type Character = {
  character: { name: string; images: { jpg: { image_url: string } } }
  role: string
  voice_actors: { person: { name: string }; language: string }[]
}
type DetailData = {
  streaming: StreamingService[]
  episodes: Episode[]
  characters: Character[]
  synopsis: string | null
  episodeStills: Record<number, string>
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
}

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse bg-white/10 rounded ${className ?? ""}`} />
}

function LoadingSkeleton() {
  return (
    <div className="p-4 space-y-5 border-t border-white/5">
      <div className="space-y-2">
        <Skeleton className="h-3 w-20" />
        <div className="flex gap-2">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="w-[68px] h-[76px] rounded-lg" />)}
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3 w-14" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3 w-24" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex gap-3 items-center">
            <Skeleton className="w-24 h-14 shrink-0 rounded" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

type Props = { malId: number; titleJa: string; titleEn: string }

export default function AccordionDetail({ malId, titleJa, titleEn }: Props) {
  const [data, setData] = useState<DetailData | null>(null)
  const [loading, setLoading] = useState(true)
  const [showAllEpisodes, setShowAllEpisodes] = useState(false)
  const [expandSynopsis, setExpandSynopsis] = useState(false)

  useEffect(() => {
    fetch(`/api/anime-detail/${malId}`)
      .then((r) => r.json())
      .then((d: DetailData) => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [malId])

  if (loading) return <LoadingSkeleton />
  if (!data) return null

  const title = titleJa || titleEn
  const visibleEpisodes = showAllEpisodes ? data.episodes : data.episodes.slice(0, 5)

  return (
    <div className="p-4 space-y-5 border-t border-white/5">

      {/* ① 配信サービス */}
      {data.streaming.length > 0 && (
        <section>
          <p className="text-[10px] font-bold text-sub uppercase tracking-wider mb-2">配信サービス</p>
          <div className="flex flex-wrap gap-2">
            {data.streaming.map((s) => {
              const href = SEARCH_URLS[s.name]?.(title)
              const card = (
                <div className="flex flex-col items-center gap-1 p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors w-[68px]">
                  <div className="relative w-10 h-10 rounded overflow-hidden bg-white shrink-0">
                    <Image src={s.logoUrl} alt={s.name} fill sizes="40px" className="object-contain p-0.5" />
                  </div>
                  <span className="text-[10px] text-sub text-center leading-tight line-clamp-2 w-full">{s.name}</span>
                </div>
              )
              return href ? (
                <a key={s.name} href={href} target="_blank" rel="noreferrer noopener">{card}</a>
              ) : (
                <div key={s.name}>{card}</div>
              )
            })}
          </div>
        </section>
      )}

      {/* ② あらすじ */}
      {data.synopsis && (
        <section>
          <p className="text-[10px] font-bold text-sub uppercase tracking-wider mb-2">あらすじ</p>
          <p className={`text-fore text-xs leading-relaxed whitespace-pre-line ${expandSynopsis ? "" : "line-clamp-3"}`}>
            {data.synopsis}
          </p>
          {data.synopsis.length > 120 && (
            <button
              onClick={() => setExpandSynopsis((v) => !v)}
              className="text-accent text-xs mt-1 hover:underline"
            >
              {expandSynopsis ? "閉じる ↑" : "続きを読む ↓"}
            </button>
          )}
        </section>
      )}

      {/* ③ エピソード */}
      {data.episodes.length > 0 && (
        <section>
          <p className="text-[10px] font-bold text-sub uppercase tracking-wider mb-2">
            エピソード一覧 <span className="normal-case font-normal">全{data.episodes.length}話</span>
          </p>
          <div className="flex flex-col gap-2">
            {visibleEpisodes.map((ep, i) => (
              <div key={`${ep.mal_id}-${i}`} className="flex gap-3 items-center bg-white/5 rounded-lg p-2">
                <div className="relative w-24 h-14 shrink-0 rounded overflow-hidden bg-white/10">
                  {data.episodeStills[ep.mal_id] && (
                    <Image
                      src={data.episodeStills[ep.mal_id]}
                      alt=""
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-fore text-xs leading-snug line-clamp-1">
                    <span className="text-sub mr-1">#{ep.mal_id}</span>
                    {ep.title_japanese || ep.title || `第${ep.mal_id}話`}
                  </p>
                  <div className="flex gap-3 text-[10px] text-sub mt-0.5">
                    {ep.aired && <span>{ep.aired.slice(0, 10)}</span>}
                    {ep.score != null && <span className="text-yellow-400">★{ep.score.toFixed(1)}</span>}
                    {ep.filler && <span className="bg-sub/20 px-1 rounded">総集編</span>}
                    {ep.recap && <span className="bg-sub/20 px-1 rounded">振り返り</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
          {data.episodes.length > 5 && (
            <button
              onClick={() => setShowAllEpisodes((v) => !v)}
              className="mt-2 text-accent text-xs hover:underline"
            >
              {showAllEpisodes ? "閉じる ↑" : `全${data.episodes.length}話を表示 ↓`}
            </button>
          )}
        </section>
      )}

      {/* ④ キャスト */}
      {data.characters.length > 0 && (
        <section>
          <p className="text-[10px] font-bold text-sub uppercase tracking-wider mb-2">キャスト</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {data.characters.map((c, i) => {
              const va = c.voice_actors.find((v) => v.language === "Japanese")
              return (
                <div key={`${c.character.name}-${i}`} className="flex gap-2 items-center bg-white/5 rounded-lg p-2">
                  <div className="relative w-10 h-10 shrink-0 rounded-full overflow-hidden bg-white/10">
                    <Image
                      src={c.character.images.jpg.image_url}
                      alt={c.character.name}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-fore text-[10px] font-medium truncate">{c.character.name}</p>
                    {va && <p className="text-sub text-[10px] truncate">{va.person.name}</p>}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
