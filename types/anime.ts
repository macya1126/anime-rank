export type Anime = {
  mal_id: number
  title: string
  title_japanese: string
  score: number
  scored_by: number
  rank: number
  members: number
  episodes: number | null
  status: "Finished Airing" | "Currently Airing" | "Not yet aired"
  season: string | null
  year: number | null
  genres: string[]
  image_url: string
  synopsis: string
  // fetch_anime.py で付与されるフィールド
  type?: string | null
  source?: string | null
  rating?: string | null
  synopsis_ja?: string | null
  season_ja?: string | null
  status_ja?: string | null
  source_ja?: string | null
  rating_ja?: string | null
  fetched_at: string
  score_change: number | null
  rank_change: number | null
}

export const CATEGORY_LABELS: Record<string, string> = {
  "spring-2026": "2026年春",
  "summer-2025": "2025年夏",
  "fall-2025":   "2025年秋",
  action:   "アクション",
  romance:  "恋愛・ラブコメ",
  isekai:   "異世界",
  finished: "完結済み",
  rising:   "急上昇",
}

export const CATEGORY_META: Record<string, { title: string; description: string }> = {
  action: {
    title: "アクションアニメ ランキング 2026【毎日更新】| anime-rank",
    description:
      "MALスコアをもとに毎日自動更新。アクションアニメの人気ランキングTOP50。スコア変動・急上昇作品もチェックできる。",
  },
  romance: {
    title: "恋愛・ラブコメ アニメ ランキング 2026【毎日更新】| anime-rank",
    description:
      "恋愛・ラブコメアニメの人気ランキング。MALスコア順・登録者数順で絞り込み可能。毎日自動更新。",
  },
  isekai: {
    title: "異世界アニメ ランキング 2026【毎日更新】| anime-rank",
    description:
      "異世界転生・召喚アニメの人気ランキングTOP50。完結済み・放送中で絞り込み可能。毎日自動更新。",
  },
  finished: {
    title: "完結済みアニメ ランキング【一気見におすすめ】| anime-rank",
    description:
      "全話配信中の完結済みアニメをMALスコア順にランキング。話数・ジャンルで絞り込んで一気見作品を探せる。",
  },
  rising: {
    title: "今週の急上昇アニメ ランキング【毎日更新】| anime-rank",
    description:
      "今週スコアが急上昇しているアニメをランキング形式で紹介。話題作をいち早くチェック。",
  },
  "spring-2026": {
    title: "2026年春アニメ ランキング【毎日更新】| anime-rank",
    description:
      "2026年春（4月〜6月）放送アニメの人気ランキング。MALスコア順。毎日自動更新。",
  },
  "summer-2025": {
    title: "2025年夏アニメ ランキング【毎日更新】| anime-rank",
    description:
      "2025年夏（7月〜9月）放送アニメの人気ランキング。MALスコア順。毎日自動更新。",
  },
  "fall-2025": {
    title: "2025年秋アニメ ランキング【毎日更新】| anime-rank",
    description:
      "2025年秋（10月〜12月）放送アニメの人気ランキング。MALスコア順。毎日自動更新。",
  },
}

export const GENRE_OPTIONS = [
  { value: "", label: "ジャンル：全て" },
  { value: "Action",   label: "アクション" },
  { value: "Romance",  label: "恋愛" },
  { value: "Fantasy",  label: "ファンタジー" },
  { value: "Comedy",   label: "コメディ" },
  { value: "Drama",    label: "ドラマ" },
  { value: "Sports",   label: "スポーツ" },
  { value: "Mystery",  label: "ミステリー" },
  { value: "Sci-Fi",   label: "SF" },
  { value: "Slice of Life", label: "日常" },
]
