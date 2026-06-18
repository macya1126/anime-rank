import type { Metadata } from "next"
import Script from "next/script"
import "./globals.css"
import Header from "@/components/Header"
import Footer from "@/components/Footer"

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL ?? "https://anime-rank.jp"),
  title: "anime-rank | アニメランキング",
  description: "MALスコアをもとに毎日更新するアニメランキングサイト",
}

// AdSense 審査通過後に ca-pub-XXXXXXXXXXXXXXXX を自分の Publisher ID に書き換えて
// 下記 Script コンポーネントのコメントを外す
const ADSENSE_PUBLISHER_ID = "ca-pub-XXXXXXXXXXXXXXXX"

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <head>
        {/* AdSense スクリプト（審査申請時にコメントを外す） */}
        {ADSENSE_PUBLISHER_ID !== "ca-pub-XXXXXXXXXXXXXXXX" && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_PUBLISHER_ID}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
      </head>
      <body className="min-h-screen bg-base text-fore">
        <Header />
        <main className="bg-white text-gray-900 px-4 py-6 min-h-[calc(100vh-56px)]">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
