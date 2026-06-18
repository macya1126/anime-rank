import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "プライバシーポリシー | anime-rank",
  description: "anime-rank のプライバシーポリシーです。",
}

export default function PrivacyPage() {
  return (
    <article className="prose prose-invert max-w-2xl mx-auto py-4">
      <h1 className="text-2xl font-bold mb-6">プライバシーポリシー</h1>

      <Section title="基本方針">
        <p>
          anime-rank（以下「当サイト」）は、ユーザーの個人情報の取り扱いについて、
          以下のとおりプライバシーポリシーを定めます。
        </p>
      </Section>

      <Section title="収集する情報">
        <p>当サイトでは、以下の情報を収集することがあります。</p>
        <ul>
          <li>アクセスログ（IPアドレス、ブラウザの種類、参照元 URL、アクセス日時）</li>
          <li>Cookie により収集される閲覧情報</li>
        </ul>
        <p>
          これらの情報は、サービス改善や利用状況の分析のために使用します。
          個人を特定する情報は収集しません。
        </p>
      </Section>

      <Section title="Cookie について">
        <p>
          当サイトでは、利便性の向上および利用状況の把握のために Cookie を使用しています。
          Cookie はブラウザの設定から無効にすることができますが、
          一部のサービスが正常に動作しなくなる場合があります。
        </p>
      </Section>

      <Section title="広告について（Google AdSense）">
        <p>
          当サイトでは、第三者配信の広告サービス（Google AdSense）を利用しています。
          このような広告配信事業者は、ユーザーの興味に応じた広告を表示するために
          Cookie を使用することがあります。
        </p>
        <p>
          Cookie を無効にする方法や Google による Cookie の使用については、
          <a
            href="https://policies.google.com/technologies/ads"
            target="_blank"
            rel="noreferrer"
            className="text-accent underline"
          >
            https://policies.google.com/technologies/ads
          </a>{" "}
          をご覧ください。
        </p>
      </Section>

      <Section title="アクセス解析ツールについて">
        <p>
          当サイトでは、Google Analytics を使用してアクセス状況を分析しています。
          Google Analytics は Cookie を使用し、個人を特定しない形で情報を収集します。
          詳細は{" "}
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noreferrer"
            className="text-accent underline"
          >
            Google のプライバシーポリシー
          </a>{" "}
          をご確認ください。
        </p>
      </Section>

      <Section title="データの出典">
        <p>
          当サイトのアニメランキングデータは、
          <a
            href="https://myanimelist.net"
            target="_blank"
            rel="noreferrer"
            className="text-accent underline"
          >
            MyAnimeList
          </a>
          （Jikan API 経由）から取得しています。
          当サイトは MyAnimeList と提携関係にはありません。
        </p>
      </Section>

      <Section title="免責事項">
        <p>
          当サイトに掲載している情報の正確性・完全性について保証するものではありません。
          当サイトの利用によって生じたいかなる損害についても、当サイトは責任を負いません。
        </p>
      </Section>

      <Section title="プライバシーポリシーの改定">
        <p>
          当サイトは、必要に応じて本プライバシーポリシーを改定することがあります。
          重要な変更がある場合は、サイト上でお知らせします。
        </p>
      </Section>

      <Section title="お問い合わせ">
        <p>
          プライバシーポリシーに関するお問い合わせは、
          <a href="/contact" className="text-accent underline">
            お問い合わせフォーム
          </a>
          よりご連絡ください。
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
