import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "お問い合わせ | anime-rank",
  description: "anime-rank へのお問い合わせはこちらからどうぞ。",
}

export default function ContactPage() {
  return (
    <div className="max-w-xl mx-auto py-4">
      <h1 className="text-2xl font-bold mb-2">お問い合わせ</h1>
      <p className="text-sub text-sm mb-6">
        データの誤りや不具合のご報告、その他のお問い合わせはこちらからどうぞ。
        通常2〜3営業日以内にご返答いたします。
      </p>

      {/*
        Formspree を使用。
        https://formspree.io/ でフォームを作成し、
        下記 action の URL を自分のエンドポイントに書き換えてください。
        例: https://formspree.io/f/xpwzabcd
      */}
      <form
        action="https://formspree.io/f/xxxxxxxx"
        method="POST"
        className="flex flex-col gap-4"
      >
        {/* お名前 */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium mb-1">
            お名前 <span className="text-falling text-xs">*必須</span>
          </label>
          <input
            id="name"
            type="text"
            name="name"
            required
            placeholder="山田 太郎"
            className="w-full bg-card border border-white/10 rounded px-3 py-2 text-sm text-fore placeholder:text-sub/50 focus:outline-none focus:border-accent"
          />
        </div>

        {/* メールアドレス */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-1">
            メールアドレス <span className="text-falling text-xs">*必須</span>
          </label>
          <input
            id="email"
            type="email"
            name="email"
            required
            placeholder="example@email.com"
            className="w-full bg-card border border-white/10 rounded px-3 py-2 text-sm text-fore placeholder:text-sub/50 focus:outline-none focus:border-accent"
          />
        </div>

        {/* お問い合わせ種別 */}
        <div>
          <label htmlFor="type" className="block text-sm font-medium mb-1">
            お問い合わせ種別
          </label>
          <select
            id="type"
            name="type"
            className="w-full bg-card border border-white/10 rounded px-3 py-2 text-sm text-fore focus:outline-none focus:border-accent"
          >
            <option value="data">データの誤りについて</option>
            <option value="bug">サイトの不具合について</option>
            <option value="other">その他</option>
          </select>
        </div>

        {/* お問い合わせ内容 */}
        <div>
          <label htmlFor="message" className="block text-sm font-medium mb-1">
            お問い合わせ内容 <span className="text-falling text-xs">*必須</span>
          </label>
          <textarea
            id="message"
            name="message"
            required
            rows={5}
            placeholder="お問い合わせ内容を入力してください"
            className="w-full bg-card border border-white/10 rounded px-3 py-2 text-sm text-fore placeholder:text-sub/50 focus:outline-none focus:border-accent resize-y"
          />
        </div>

        {/* 送信ボタン */}
        <button
          type="submit"
          className="self-start bg-accent hover:bg-accent/80 text-white font-semibold text-sm px-6 py-2.5 rounded transition-colors"
        >
          送信する
        </button>

        <p className="text-sub text-xs">
          送信後、Formspree の確認ページに遷移します。
          ご入力いただいたメールアドレスへ自動返信はありません。
        </p>
      </form>
    </div>
  )
}
