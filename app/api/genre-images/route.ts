import { NextResponse } from "next/server"

export const revalidate = 3600

const TMDB_KEY = "aaf4645e0eb5029750aea69faec3c126"

const GENRES = [
  { name: "異世界",   tmdbId: 85937,  href: "/isekai"  },
  { name: "バトル",   tmdbId: 126183, href: "/action"  },
  { name: "ラブコメ", tmdbId: 83097,  href: "/romance" },
  { name: "ファンタジー", tmdbId: 70881, href: "/isekai" },
  { name: "SF",       tmdbId: 30983,  href: "/finished" },
  { name: "ホラー",   tmdbId: 46261,  href: "/finished" },
  { name: "スポーツ", tmdbId: 46298,  href: "/finished" },
  { name: "音楽",     tmdbId: 46195,  href: "/finished" },
  { name: "料理",     tmdbId: 105808, href: "/finished" },
  { name: "ミステリー", tmdbId: 30983, href: "/finished" },
  { name: "魔法少女", tmdbId: 14740,  href: "/finished" },
  { name: "ロボット", tmdbId: 1429,   href: "/finished" },
  { name: "歴史",     tmdbId: 72636,  href: "/finished" },
  { name: "学園",     tmdbId: 83097,  href: "/romance"  },
  { name: "転生",     tmdbId: 45130,  href: "/isekai"   },
  { name: "日常",     tmdbId: 46195,  href: "/finished" },
  { name: "アクション", tmdbId: 126183, href: "/action" },
] as const

type TmdbTv = { backdrop_path: string | null }

export async function GET() {
  const results = await Promise.allSettled(
    GENRES.map((g) =>
      fetch(`https://api.themoviedb.org/3/tv/${g.tmdbId}?api_key=${TMDB_KEY}`, {
        next: { revalidate: 86400 },
      })
        .then((r) => (r.ok ? (r.json() as Promise<TmdbTv>) : null))
        .catch(() => null)
    )
  )

  const data = GENRES.map((g, i) => {
    const tv = results[i].status === "fulfilled" ? results[i].value : null
    return {
      name: g.name,
      href: g.href,
      backdropUrl: tv?.backdrop_path
        ? `https://image.tmdb.org/t/p/w780${tv.backdrop_path}`
        : null,
    }
  })

  return NextResponse.json(data)
}
