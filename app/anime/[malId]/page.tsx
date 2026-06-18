import { notFound } from "next/navigation"
import Image from "next/image"
import type { Metadata } from "next"
import { fetchAnimeDetail, fetchAnimeCharacters, fetchAnimeEpisodes } from "@/lib/jikan"
import { getTranslatedSynopsis } from "@/lib/translationCache"
import BackButton from "@/components/BackButton"
import CastList from "@/components/CastList"
import EpisodeList from "@/components/EpisodeList"
import StreamingList, { type StreamingService } from "@/components/StreamingList"

export const dynamic = "force-dynamic"

const TMDB_KEY = "aaf4645e0eb5029750aea69faec3c126"

async function getTmdbId(titleJa: string, titleEn: string): Promise<number | null> {
  const searchTitle = titleJa || titleEn
  console.log("[TMDB] searching:", searchTitle)

  const res = await fetch(
    `https://api.themoviedb.org/3/search/tv?api_key=${TMDB_KEY}&language=ja-JP&query=${encodeURIComponent(searchTitle)}`,
    { cache: "force-cache" }
  )
  if (res.ok) {
    const data = await res.json()
    const id: number | null = data.results?.[0]?.id ?? null
    console.log("[TMDB] id (JA):", id)
    if (id) return id
  } else {
    console.log("[TMDB] search failed:", res.status)
  }

  // Fallback to English
  if (titleEn) {
    console.log("[TMDB] fallback to EN:", titleEn)
    const res2 = await fetch(
      `https://api.themoviedb.org/3/search/tv?api_key=${TMDB_KEY}&language=en-US&query=${encodeURIComponent(titleEn)}`,
      { cache: "force-cache" }
    )
    if (res2.ok) {
      const data2 = await res2.json()
      const id2: number | null = data2.results?.[0]?.id ?? null
      console.log("[TMDB] id (EN):", id2)
      return id2
    }
  }

  return null
}

function normalizeServiceName(name: string): string {
  if (name.includes("Netflix")) return "Netflix"
  if (name.includes("Amazon") || name.includes("Prime Video")) return "Amazon Prime Video"
  if (name.includes("Disney")) return "Disney Plus"
  if (name.includes("Hulu")) return "Hulu"
  if (name.includes("U-NEXT") || name.includes("UNEXT")) return "U-NEXT"
  if (name.includes("dアニメ") || name.includes("Anime Times") || name.includes("NTT") || name.includes("Docomo")) return "dアニメストア"
  if (name.includes("ABEMA") || name.includes("Abema")) return "ABEMA"
  if (name.includes("Crunchyroll")) return "Crunchyroll"
  if (name.includes("FOD")) return "FOD"
  return name
}

async function getTmdbStreaming(tmdbId: number): Promise<StreamingService[]> {
  const res = await fetch(
    `https://api.themoviedb.org/3/tv/${tmdbId}/watch/providers?api_key=${TMDB_KEY}`,
    { cache: "force-cache" }
  )
  if (!res.ok) {
    console.log("[TMDB] streaming failed:", res.status)
    return []
  }
  const data = await res.json()
  const jp = data.results?.JP
  const raw: { provider_name: string; logo_path: string }[] = [
    ...(jp?.flatrate ?? []),
    ...(jp?.buy ?? []),
    ...(jp?.rent ?? []),
  ]
  const seen = new Set<string>()
  const services: StreamingService[] = raw
    .filter((p) => {
      const normalized = normalizeServiceName(p.provider_name)
      if (seen.has(normalized)) return false
      seen.add(normalized)
      return true
    })
    .map((p) => ({
      name: normalizeServiceName(p.provider_name),
      logoUrl: `https://image.tmdb.org/t/p/w92${p.logo_path}`,
    }))
  console.log("[TMDB] streaming services:", services.map((s) => s.name))
  return services
}

async function getTmdbEpisodeStills(tmdbId: number): Promise<Record<number, string>> {
  const res = await fetch(
    `https://api.themoviedb.org/3/tv/${tmdbId}/season/1?api_key=${TMDB_KEY}&language=ja-JP`,
    { cache: "force-cache" }
  )
  if (!res.ok) return {}
  const data = await res.json()
  const stills: Record<number, string> = {}
  for (const ep of data.episodes ?? []) {
    if (ep.still_path) {
      stills[ep.episode_number as number] = `https://image.tmdb.org/t/p/w300${ep.still_path}`
    }
  }
  return stills
}

type Props = { params: Promise<{ malId: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { malId } = await params
    const anime = await fetchAnimeDetail(Number(malId))
    const title = `${anime.title_japanese || anime.title}｜キャスト・エピソード・配信情報 | anime-rank`
    const description = `${anime.title_japanese || anime.title}の声優・キャスト、エピソード一覧、配信サービス情報。${anime.synopsis?.slice(0, 100) ?? ""}...`
    return { title, description }
  } catch {
    return { title: "作品詳細 | anime-rank" }
  }
}

function formatMembers(n: number) {
  if (n >= 10000) return `${Math.round(n / 10000)}万人`
  return `${n.toLocaleString()}人`
}

export default async function AnimeDetailPage({ params }: Props) {
  const { malId: malIdStr } = await params
  const malId = Number(malIdStr)
  if (isNaN(malId)) notFound()

  const detail = await fetchAnimeDetail(malId).catch(() => null)
  if (!detail) notFound()

  const titleJa = detail.title_japanese || ""
  const titleEn = detail.title

  const tmdbId = await getTmdbId(titleJa, titleEn)

  const [characters, episodes, streaming, episodeStillsResult, synopsis] = await Promise.allSettled([
    fetchAnimeCharacters(malId),
    fetchAnimeEpisodes(malId),
    tmdbId ? getTmdbStreaming(tmdbId) : Promise.resolve<StreamingService[]>([]),
    tmdbId ? getTmdbEpisodeStills(tmdbId) : Promise.resolve<Record<number, string>>({}),
    detail.synopsis ? getTranslatedSynopsis(malId, detail.synopsis) : Promise.resolve(null),
  ])

  const castList      = characters.status           === "fulfilled" ? characters.value          : []
  const episodeList   = episodes.status             === "fulfilled" ? episodes.value            : []
  const streamList    = streaming.status            === "fulfilled" ? streaming.value           : []
  const episodeStills = episodeStillsResult.status  === "fulfilled" ? episodeStillsResult.value : {}
  const synopsisText  = synopsis.status             === "fulfilled" ? synopsis.value            : detail.synopsis ?? null

  const imageUrl =
    detail.images?.jpg?.large_image_url ||
    detail.images?.jpg?.image_url ||
    ""

  return (
    <div className="max-w-3xl mx-auto">
      <BackButton />

      <section className="flex gap-4 mb-6">
        <div className="relative w-28 sm:w-36 shrink-0 aspect-[2/3] rounded-xl overflow-hidden bg-white/10">
          {imageUrl ? (
            <Image src={imageUrl} alt={detail.title} fill sizes="144px" className="object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-sub text-xs">No img</div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold leading-tight mb-0.5">
            {detail.title_japanese || detail.title}
          </h1>
          <p className="text-sub text-sm mb-3">{detail.title}</p>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm mb-3">
            {detail.score != null && (
              <span className="flex items-center gap-1 font-bold">
                <span className="text-yellow-400">★</span>
                {detail.score.toFixed(2)}
                <span className="text-sub font-normal text-xs">
                  ({formatMembers(detail.scored_by ?? 0)})
                </span>
              </span>
            )}
            {detail.rank && <span className="text-sub text-xs">MAL #{detail.rank}</span>}
            <span className="text-sub text-xs">
              {detail.episodes != null ? `${detail.episodes}話` : "話数不明"}
            </span>
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${
              detail.status === "Finished Airing"
                ? "bg-sub/20 text-sub"
                : "bg-rising/20 text-rising"
            }`}>
              {detail.status === "Finished Airing" ? "完結済み" : "放送中"}
            </span>
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
            {detail.year && (
              <>
                <dt className="text-sub">放送年</dt>
                <dd className="text-fore">
                  {detail.year}年{detail.season ? `・${detail.season}` : ""}
                </dd>
              </>
            )}
            {detail.studios?.length > 0 && (
              <>
                <dt className="text-sub">スタジオ</dt>
                <dd className="text-fore">{detail.studios.map((s) => s.name).join(", ")}</dd>
              </>
            )}
            {detail.source && (
              <>
                <dt className="text-sub">原作</dt>
                <dd className="text-fore">{detail.source}</dd>
              </>
            )}
            {detail.rating && (
              <>
                <dt className="text-sub">レーティング</dt>
                <dd className="text-fore">{detail.rating}</dd>
              </>
            )}
          </dl>
        </div>
      </section>

      <div className="flex flex-col gap-8">
        <StreamingList services={streamList} title={titleJa || titleEn} />

        {synopsisText && (
          <section>
            <h2 className="text-base font-bold mb-2">あらすじ</h2>
            <p className="text-sub text-sm leading-relaxed whitespace-pre-line">{synopsisText}</p>
          </section>
        )}

        {detail.background && (
          <section>
            <h2 className="text-base font-bold mb-2">制作背景</h2>
            <p className="text-sub text-sm leading-relaxed">{detail.background}</p>
          </section>
        )}

        {episodeList.length > 0 && (
          <EpisodeList episodes={episodeList} malId={malId} episodeStills={episodeStills} />
        )}

        {castList.length > 0 && <CastList characters={castList} />}
      </div>
    </div>
  )
}
