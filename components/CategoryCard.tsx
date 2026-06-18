import Link from "next/link"
import Image from "next/image"
import type { Anime } from "@/types/anime"
import { CATEGORY_LABELS } from "@/types/anime"

type Props = {
  category: string
  top3: Anime[]
  fetchedAt: string | null
}

export default function CategoryCard({ category, top3, fetchedAt }: Props) {
  const label = CATEGORY_LABELS[category] ?? category

  return (
    <div className="bg-card border border-white/10 rounded-xl overflow-hidden flex flex-col hover:border-accent/50 transition-colors">
      <div className="p-4 pb-2">
        <h2 className="font-bold text-fore">{label}</h2>
        {fetchedAt && (
          <p className="text-sub text-xs mt-0.5">
            {new Date(fetchedAt).toLocaleDateString("ja-JP")} 更新
          </p>
        )}
      </div>

      {/* TOP3 */}
      <div className="flex-1 px-4 pb-3 flex flex-col gap-2">
        {top3.map((anime, i) => (
          <div key={anime.mal_id} className="flex items-center gap-2">
            <span className={`text-xs font-bold w-4 shrink-0 ${
              i === 0 ? "text-yellow-400" : i === 1 ? "text-slate-300" : "text-amber-600"
            }`}>
              {i + 1}
            </span>
            <div className="relative w-8 h-10 shrink-0 rounded overflow-hidden bg-white/10">
              {anime.image_url && (
                <Image src={anime.image_url} alt={anime.title} fill sizes="32px" className="object-cover" />
              )}
            </div>
            <p className="text-fore text-xs leading-tight line-clamp-2 flex-1">
              {anime.title_japanese || anime.title}
            </p>
            <span className="text-sub text-xs shrink-0">★{anime.score?.toFixed(1)}</span>
          </div>
        ))}
        {top3.length === 0 && (
          <p className="text-sub text-xs">データなし</p>
        )}
      </div>

      <div className="px-4 pb-4">
        <Link
          href={`/${category}`}
          className="block text-center text-xs text-accent hover:underline"
        >
          全ランキングを見る →
        </Link>
      </div>
    </div>
  )
}
