import fs from "fs"
import path from "path"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { CATEGORY_LABELS, CATEGORY_META } from "@/types/anime"
import { getAnimeList } from "@/lib/getAnimeData"
import { getScoreHistory } from "@/lib/history"
import RankingListClient from "@/components/RankingListClient"
import BottomSections, {
  type RelatedCategory,
  type RankingListItem,
} from "@/components/BottomSections"

export function generateStaticParams() {
  const dataDir = path.join(process.cwd(), "data")
  if (!fs.existsSync(dataDir)) return []
  return fs
    .readdirSync(dataDir)
    .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
    .map((f) => ({ category: f.replace(".json", "") }))
}

type Props = {
  params: Promise<{ category: string }>
  searchParams: Promise<Record<string, string>>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params
  const meta = CATEGORY_META[category]
  if (meta) {
    return {
      title: meta.title,
      description: meta.description,
      openGraph: { title: meta.title, description: meta.description, images: ["/og-default.png"] },
    }
  }
  const label = CATEGORY_LABELS[category] ?? category
  return {
    title: `${label}アニメ ランキング【毎日更新】| anime-rank`,
    description: `${label}アニメの人気ランキング。MALスコアをもとに毎日自動更新。`,
    openGraph: { images: ["/og-default.png"] },
  }
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params

  const rawList = getAnimeList(category)
  if (!rawList) notFound()

  // mal_id 重複除去
  const seenIds = new Set<number>()
  const animeList = rawList.filter((a) => {
    if (seenIds.has(a.mal_id)) return false
    seenIds.add(a.mal_id)
    return true
  })

  const isRising = category === "rising"
  const label = CATEGORY_LABELS[category] ?? category
  const fetchedAt = animeList[0]?.fetched_at
    ? new Date(animeList[0].fetched_at).toLocaleDateString("ja-JP")
    : null

  // 急上昇は rank_change 降順固定
  const displayList = isRising
    ? [...animeList].sort((a, b) => (b.rank_change ?? 0) - (a.rank_change ?? 0))
    : animeList

  // ── 下部セクション用データ ──────────────────────────────────

  // ランキング一覧（全件・順位＋タイトル）
  const rankingList: RankingListItem[] = displayList.map((a, i) => ({
    position: i + 1,
    title: a.title_japanese || a.title,
    mal_id: a.mal_id,
  }))

  // 関連カテゴリ（自分以外・画像あり）
  const relatedCategories: RelatedCategory[] = Object.entries(CATEGORY_LABELS)
    .filter(([cat]) => cat !== category)
    .map(([cat, lbl]) => {
      const list = getAnimeList(cat)
      const img = list?.[0]?.image_url
      if (!img) return null
      return { href: `/${cat}`, label: lbl, imageUrl: img }
    })
    .filter((c): c is RelatedCategory => c !== null)

  return (
    <>
      {/* ── メインエリア（カード＋広告サイドバー） ── */}
      <div className="flex gap-6 items-start">
        <div className="flex-1 min-w-0">
          {/* ページタイトル */}
          <div className="mb-4">
            <h1 className="text-2xl font-bold text-gray-900">
              {isRising ? "今週の急上昇ランキング" : `${label}アニメ ランキング`}
            </h1>
            {fetchedAt && (
              <p className="text-gray-500 text-xs mt-1">最終更新：{fetchedAt}</p>
            )}
          </div>

          <p className="text-gray-500 text-xs mb-4">{displayList.length} 件</p>

          {displayList.length === 0 ? (
            <p className="text-gray-400 text-center py-16">
              該当するアニメが見つかりませんでした。
            </p>
          ) : (
            <RankingListClient
              items={displayList.map((anime) => ({
                ...anime,
                scoreHistory: getScoreHistory(anime.mal_id, category, 7),
              }))}
              isRising={isRising}
              category={category}
            />
          )}
        </div>

        {/* 広告サイドバー（768px 以上・static） */}
        <aside className="w-[300px] shrink-0 hidden md:block space-y-4">
          <div className="h-[250px] bg-[#f0f0f0] border border-dashed border-gray-300 rounded-lg flex items-center justify-center">
            <span className="text-gray-400 text-sm">広告</span>
          </div>
          <div className="h-[600px] bg-[#f0f0f0] border border-dashed border-gray-300 rounded-lg flex items-center justify-center">
            <span className="text-gray-400 text-sm">広告</span>
          </div>
          <div className="h-[250px] bg-[#f0f0f0] border border-dashed border-gray-300 rounded-lg flex items-center justify-center">
            <span className="text-gray-400 text-sm">広告</span>
          </div>
        </aside>
      </div>

      {/* ── 下部セクション（常時表示・フルwidth） ── */}
      <BottomSections
        rankingList={rankingList}
        relatedCategories={relatedCategories}
      />
    </>
  )
}
