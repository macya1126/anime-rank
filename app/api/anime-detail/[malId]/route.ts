import { NextRequest, NextResponse } from "next/server"

const TMDB_KEY = "aaf4645e0eb5029750aea69faec3c126"
const TMDB_BASE = "https://api.themoviedb.org/3"

// ─── ユーティリティ ───────────────────────────────────────────────────────────

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function tmdbGet(path: string): Promise<Record<string, unknown> | null> {
  const sep = path.includes("?") ? "&" : "?"
  const res = await fetch(`${TMDB_BASE}${path}${sep}api_key=${TMDB_KEY}`, {
    next: { revalidate: 3600 },
  })
  if (!res.ok) return null
  return res.json() as Promise<Record<string, unknown>>
}

const VALID_SERVICES = new Set([
  "Netflix", "Amazon Prime Video", "Disney Plus", "Hulu",
  "U-NEXT", "dアニメストア", "ABEMA", "Crunchyroll", "FOD",
  "DMM TV", "バンダイチャンネル", "ニコニコ", "Lemino", "WOWOW",
])

function normalizeService(name: string): string {
  if (/netflix/i.test(name)) return "Netflix"
  if (/amazon|prime video/i.test(name)) return "Amazon Prime Video"
  if (/disney/i.test(name)) return "Disney Plus"
  if (/hulu/i.test(name)) return "Hulu"
  if (/u.?next/i.test(name)) return "U-NEXT"
  if (/dアニメ|d anime|anime store|docomo|ntt/i.test(name)) return "dアニメストア"
  if (/abema/i.test(name)) return "ABEMA"
  if (/crunchyroll/i.test(name)) return "Crunchyroll"
  if (/fod/i.test(name)) return "FOD"
  if (/dmm/i.test(name)) return "DMM TV"
  if (/bandai|バンダイ/i.test(name)) return "バンダイチャンネル"
  if (/niconi|ニコニコ/i.test(name)) return "ニコニコ"
  if (/lemino/i.test(name)) return "Lemino"
  if (/wowow/i.test(name)) return "WOWOW"
  return ""
}

// ─── TMDB検索（7クエリ・最初のヒットを返す） ─────────────────────────────────

async function getTmdbId(titleJa: string, titleEn: string): Promise<number | null> {
  const searches = [
    // ① ② そのまま
    titleJa,
    titleEn,
    // ③ Season・第N期などを除去した日本語
    titleJa.replace(/\s*(Season\s*\d+|第\d+[期クール]|\d+(st|nd|rd|th)\s*Season)\s*/gi, "").trim(),
    // ④ Season・Part・第N期などを除去した英語
    titleEn.replace(/\s*(Season\s*\d+|Part\s*\d+|第\d+[期クール])\s*/gi, "").trim(),
    // ⑤ 日本語の助詞前のセンテンス
    titleJa.split(/[はのがをにへと]/)[0].trim(),
    // ⑥ 英語タイトルの最初の2単語
    titleEn.split(" ").slice(0, 2).join(" "),
    // ⑦ 日本語タイトルの最初の4文字
    titleJa.slice(0, 4),
  ].filter((s, i, arr) => s && s.length > 1 && arr.indexOf(s) === i)

  for (const query of searches) {
    try {
      await wait(200)
      const data = await tmdbGet(`/search/tv?language=ja-JP&query=${encodeURIComponent(query)}`)
      const results = (data?.results ?? []) as Array<{ id: number }>
      if (results.length > 0) {
        console.log(`[TMDB] "${titleJa}" → "${query}"(${searches.indexOf(query) + 1}回目) でヒット: ${results[0].id}`)
        return results[0].id
      }
    } catch {}
  }
  console.log(`[TMDB] "${titleJa}" → 全検索失敗`)
  return null
}

// ─── 最新エピソード（最大10シーズン・still_path優先） ────────────────────────

type TmdbEpisode = {
  episode_number: number
  name: string | null
  air_date: string | null
  vote_average: number
  still_path: string | null
}

async function getLatestEpisode(tmdbId: number): Promise<{
  number: number
  titleJa: string | null
  aired: string | null
  score: number | null
  stillUrl: string | null
} | null> {
  const today = new Date().toISOString().slice(0, 10)

  // 総シーズン数を取得（tmdbGet のキャッシュが効くため重複リクエストにならない）
  let totalSeasons = 1
  try {
    await wait(200)
    const tvData = await tmdbGet(`/tv/${tmdbId}?language=ja-JP`)
    totalSeasons = (tvData?.number_of_seasons as number | undefined) ?? 1
  } catch {}

  let latestEp: TmdbEpisode | null = null

  for (let s = 1; s <= Math.min(totalSeasons, 10); s++) {
    try {
      await wait(200)
      const data = await tmdbGet(`/tv/${tmdbId}/season/${s}?language=ja-JP`)
      if (!data) continue
      const episodes = (data.episodes as TmdbEpisode[] | undefined) ?? []
      const aired = episodes.filter((ep) => ep.air_date && ep.air_date <= today)
      if (aired.length > 0) {
        const ep = aired[aired.length - 1]
        // 画像があるエピソードを優先し、同条件なら新しい話数を採用
        if (!latestEp || (ep.still_path && !latestEp.still_path)) {
          latestEp = ep
        } else if (ep.episode_number > (latestEp.episode_number || 0)) {
          latestEp = ep
        }
      }
    } catch {}
  }

  if (!latestEp) return null

  return {
    number: latestEp.episode_number,
    titleJa: latestEp.name || null,
    aired: latestEp.air_date ?? null,
    score: latestEp.vote_average > 0 ? latestEp.vote_average : null,
    stillUrl: latestEp.still_path
      ? `https://image.tmdb.org/t/p/w300${latestEp.still_path}`
      : null,
  }
}

// ─── メインハンドラ ──────────────────────────────────────────────────────────

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ malId: string }> }
) {
  const { malId: malIdStr } = await params
  const malId = Number(malIdStr)
  if (isNaN(malId)) return NextResponse.json({ error: "invalid" }, { status: 400 })

  const sp = req.nextUrl.searchParams
  const titleJa = sp.get("tja") ?? ""
  const titleEn = sp.get("ten") ?? ""

  const tmdbId = await getTmdbId(titleJa, titleEn)

  if (!tmdbId) {
    return NextResponse.json({
      backdropUrl: null,
      posterUrl: null,
      streaming: [],
      latestEpisode: null,
      cast: [],
      studios: "",
    })
  }

  // 3本並列取得
  const [providersRes, creditsRes, tvDetailRes] = await Promise.allSettled([
    tmdbGet(`/tv/${tmdbId}/watch/providers`),
    tmdbGet(`/tv/${tmdbId}/aggregate_credits?language=ja-JP`),
    tmdbGet(`/tv/${tmdbId}?language=ja-JP`),
  ])

  // ── TV詳細（backdrop・poster・スタジオ・総シーズン数） ────────────────────
  type TmdbTv = {
    backdrop_path: string | null
    poster_path: string | null
    production_companies: { name: string }[]
  }
  const tvDetail =
    tvDetailRes.status === "fulfilled" ? (tvDetailRes.value as TmdbTv | null) : null
  const backdropUrl = tvDetail?.backdrop_path
    ? `https://image.tmdb.org/t/p/w780${tvDetail.backdrop_path}`
    : null
  const posterUrl = tvDetail?.poster_path
    ? `https://image.tmdb.org/t/p/w342${tvDetail.poster_path}`
    : null
  const studios = (tvDetail?.production_companies ?? [])
    .slice(0, 2)
    .map((c) => c.name)
    .join("・")

  // ── 最新エピソード（最大10シーズンを内部で確認） ─────────────────────────
  const latestEpisode = await getLatestEpisode(tmdbId)

  // ── 配信サービス（JP.flatrate + JP.free・VALID_SERVICESに絞り込み・重複除去） ─
  type Provider = { provider_name: string; logo_path: string }
  const jpData = providersRes.status === "fulfilled"
    ? (providersRes.value?.results as Record<string, { flatrate?: Provider[]; free?: Provider[] }> | undefined)?.JP
    : undefined
  const allProviders = [...(jpData?.flatrate ?? []), ...(jpData?.free ?? [])]
  const seenNames = new Set<string>()
  const streaming: { name: string; logoUrl: string }[] = []
  for (const p of allProviders) {
    const name = normalizeService(p.provider_name)
    if (!name || !VALID_SERVICES.has(name) || seenNames.has(name)) continue
    seenNames.add(name)
    streaming.push({ name, logoUrl: `https://image.tmdb.org/t/p/w92${p.logo_path}` })
  }
  console.log(`[TMDB] 配信サービス: ${streaming.map((s) => s.name).join(", ") || "(なし)"}`)

  // ── キャスト（aggregate_credits・null除去・(voice)除去・上位4人） ─────────
  type TmdbCredit = {
    name: string | null
    profile_path: string | null
    roles: { character: string }[]
  }
  const allCast: TmdbCredit[] =
    creditsRes.status === "fulfilled"
      ? ((creditsRes.value?.cast as TmdbCredit[] | undefined) ?? [])
      : []
  const cast = allCast
    .filter((c) => c.name && c.name.trim())
    .slice(0, 4)
    .map((c) => ({
      name: c.name!,
      profileUrl: c.profile_path ? `https://image.tmdb.org/t/p/w185${c.profile_path}` : null,
      character: (c.roles?.[0]?.character ?? "")
        .replace(/\s*\(voice\)/gi, "")
        .replace(/\s*（voice）/gi, "")
        .trim(),
    }))

  return NextResponse.json({
    backdropUrl,
    posterUrl,
    streaming,
    latestEpisode,
    cast,
    studios,
  })
}
