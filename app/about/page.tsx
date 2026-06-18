import type { Metadata } from "next"
import Link from "next/link"
import { getAvailableCategories } from "@/lib/getAnimeData"
import { CATEGORY_LABELS } from "@/types/anime"

export const metadata: Metadata = {
  title: "サイトについて | anime-rank",
  description:
    "anime-rank は MyAnimeList のデータをもとにアニメランキングを毎日自動更新して提供するサイトです。",
}

export default function AboutPage() {
  const categories = getAvailableCategories()

  return (
    <article className="max-w-2xl mx-auto py-4">
      <h1 className="text-2xl font-bold mb-6">anime-rank について</h1>

      <Section title="このサイトについて">
        <p>
          anime-rank は、MyAnimeList（MAL）のデータをもとに、
          アニメのランキングを毎日自動更新して提供するサイトです。
          ジャンル別・放送シーズン別のランキングから、今週急上昇している話題作まで、
          多角的にアニメ情報を確認できます。
        </p>
      </Section>

      <Section title="データについて">
        <p>
          ランキングデータは{" "}
          <a
            href="https://myanimelist.net"
            target="_blank"
            rel="noreferrer"
            className="text-accent underline"
          >
            MyAnimeList
          </a>
          の公開データを、
          <a
            href="https://jikan.moe"
            target="_blank"
            rel="noreferrer"
            className="text-accent underline"
          >
            Jikan API
          </a>
          経由で取得しています。
          スコアは MAL ユーザーによる評価の平均値です。
          データは毎日 0:00（JST）に自動更新されます。
        </p>
      </Section>

      <Section title="スコア変動について">
        <p>
          前日比のスコア・順位変動を表示しています。
          急上昇バッジは前日比で順位が3位以上上昇した作品に表示されます。
          各作品のカードをクリックすると、過去のスコア推移グラフを確認できます。
        </p>
      </Section>

      <Section title="掲載カテゴリ">
        <ul className="list-disc list-inside space-y-1">
          {categories.map((cat) => (
            <li key={cat}>
              <Link href={`/${cat}`} className="text-accent underline">
                {CATEGORY_LABELS[cat] ?? cat}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="免責事項">
        <p>
          本サイトのデータは MyAnimeList から取得していますが、
          内容の正確性・完全性を保証するものではありません。
          データに誤りを発見した場合は、お問い合わせフォームよりご報告ください。
          当サイトは MyAnimeList と提携関係にはありません。
        </p>
      </Section>

      <Section title="運営者">
        <p>
          本サイトは個人が運営しています。
          お問い合わせは
          <Link href="/contact" className="text-accent underline">
            こちら
          </Link>
          からお願いします。
        </p>
      </Section>
    </article>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-6">
      <h2 className="text-lg font-bold mb-2 text-fore">{title}</h2>
      <div className="text-sub text-sm leading-relaxed space-y-2">{children}</div>
    </section>
  )
}
