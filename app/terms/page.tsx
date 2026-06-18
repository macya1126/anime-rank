import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "利用規約 | anime-rank",
  description: "anime-rank の利用規約です。",
}

export default function TermsPage() {
  return (
    <article className="max-w-2xl mx-auto py-4">
      <h1 className="text-2xl font-bold mb-6">利用規約</h1>

      <Section title="はじめに">
        <p>
          anime-rank（以下「当サイト」）をご利用いただく前に、本利用規約をお読みください。
          当サイトを利用することで、本規約に同意したものとみなします。
        </p>
      </Section>

      <Section title="コンテンツの利用">
        <p>
          当サイトに掲載されているコンテンツ（テキスト・デザイン等）は、
          個人的・非商業的な目的での閲覧に限り利用できます。
          無断転載・複製・再配布は禁止します。
        </p>
      </Section>

      <Section title="データの正確性">
        <p>
          ランキングデータは Jikan API（MyAnimeList）から自動取得していますが、
          内容の正確性・完全性を保証するものではありません。
          データの誤りを発見した場合は、お問い合わせフォームよりご報告ください。
        </p>
      </Section>

      <Section title="禁止事項">
        <ul className="list-disc list-inside space-y-1">
          <li>当サイトへの不正アクセスまたはサーバーへの過度な負荷をかける行為</li>
          <li>当サイトのコンテンツを無断で商業利用する行為</li>
          <li>法令または公序良俗に反する行為</li>
          <li>その他、当サイトの運営を妨害する行為</li>
        </ul>
      </Section>

      <Section title="免責事項">
        <p>
          当サイトの利用によって生じたいかなる損害についても、
          当サイトは一切の責任を負いません。
          リンク先の外部サイトについても同様です。
        </p>
      </Section>

      <Section title="規約の変更">
        <p>
          当サイトは、必要に応じて本利用規約を変更することがあります。
          変更後は当サイトに掲載した時点から効力が生じます。
        </p>
      </Section>

      <p className="text-sub text-sm mt-8">制定日：2026年6月11日</p>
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
