import { getAnimeList, getAvailableCategories, getLatestFetchedAt } from "@/lib/getAnimeData"
import CategoryCard from "@/components/CategoryCard"
import RisingCard from "@/components/RisingCard"
import AdBanner from "@/components/AdBanner"
import { CATEGORY_LABELS } from "@/types/anime"

// カテゴリの表示順を固定
const DISPLAY_ORDER = ["spring-2026", "action", "romance", "isekai", "finished", "rising"]

export default function TopPage() {
  const available = getAvailableCategories()
  const latestAt  = getLatestFetchedAt()

  // 表示順に並べ、それ以外の季節ページを末尾に追加
  const ordered = [
    ...DISPLAY_ORDER.filter((c) => available.includes(c)),
    ...available.filter((c) => !DISPLAY_ORDER.includes(c)),
  ]

  const risingList = getAnimeList("rising") ?? []
  const top5Rising = risingList
    .filter((a) => (a.rank_change ?? 0) > 0)
    .slice(0, 5)

  return (
    <div>
      {/* ヒーロー */}
      <section className="py-8 text-center">
        <h1 className="text-3xl font-black mb-2">毎日更新のアニメランキング</h1>
        <p className="text-sub text-sm">
          MALスコアをもとに自動更新
          {latestAt && (
            <> ・ 最終更新：{new Date(latestAt).toLocaleDateString("ja-JP")}</>
          )}
        </p>
      </section>

      {/* カテゴリカード */}
      <section className="mb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ordered.map((cat) => {
            const list = getAnimeList(cat) ?? []
            const top3 = list.slice(0, 3)
            const fetchedAt = list[0]?.fetched_at ?? null
            return (
              <CategoryCard
                key={cat}
                category={cat}
                top3={top3}
                fetchedAt={fetchedAt}
              />
            )
          })}
        </div>
      </section>

      {/* カテゴリカード下 広告 */}
      <AdBanner slot="XXXXXXXXXX" format="auto" fullWidth />

      {/* 今週の急上昇 TOP5 */}
      {top5Rising.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-lg">今週の急上昇 TOP5</h2>
            <a href="/rising" className="text-accent text-sm hover:underline">もっと見る →</a>
          </div>
          <div className="flex flex-col gap-2">
            {top5Rising.map((anime) => (
              <RisingCard key={anime.mal_id} anime={anime} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
