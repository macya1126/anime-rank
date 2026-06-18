const BASE_URL = process.env.JIKAN_BASE_URL ?? "https://api.jikan.moe/v4"
const HEADERS = { "User-Agent": "anime-rank-site/1.0" }
const WAIT_MS = 500

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function get<T>(path: string): Promise<T> {
  await wait(WAIT_MS)
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: HEADERS,
    next: { revalidate: 3600 }, // 1時間キャッシュ
  })
  if (!res.ok) throw new Error(`Jikan API error: ${res.status} ${path}`)
  const json = await res.json()
  return json.data as T
}

// ────────── 型定義 ──────────

export type AnimeDetail = {
  mal_id: number
  title: string
  title_japanese: string
  score: number
  scored_by: number
  rank: number
  members: number
  episodes: number | null
  status: string
  season: string | null
  year: number | null
  genres: { name: string }[]
  studios: { name: string }[]
  producers: { name: string }[]
  source: string
  rating: string
  synopsis: string
  background: string | null
  trailer: { url: string | null }
  images: { jpg: { large_image_url: string; image_url: string } }
}

export type Character = {
  character: {
    name: string
    images: { jpg: { image_url: string } }
  }
  role: "Main" | "Supporting"
  voice_actors: {
    person: { name: string; images: { jpg: { image_url: string } } }
    language: string
  }[]
}

export type Episode = {
  mal_id: number
  title: string
  title_japanese: string | null
  aired: string | null
  score: number | null
  filler: boolean
  recap: boolean
}

export type Streaming = {
  name: string
  url: string
}

// ────────── API 関数 ──────────

export async function fetchAnimeDetail(malId: number): Promise<AnimeDetail> {
  return get<AnimeDetail>(`/anime/${malId}`)
}

export async function fetchAnimeCharacters(malId: number): Promise<Character[]> {
  return get<Character[]>(`/anime/${malId}/characters`)
}

export async function fetchAnimeEpisodes(malId: number, page = 1): Promise<Episode[]> {
  return get<Episode[]>(`/anime/${malId}/episodes?page=${page}`)
}

export async function fetchAnimeStreaming(malId: number): Promise<Streaming[]> {
  return get<Streaming[]>(`/anime/${malId}/streaming`)
}
