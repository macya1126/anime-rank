"use client"

import { useEffect } from "react"

type Props = {
  slot: string
  format?: "auto" | "rectangle" | "horizontal"
  fullWidth?: boolean
}

// AdSense 審査通過後に ca-pub-XXXXXXXXXXXXXXXX を自分の Publisher ID に書き換える
const PUBLISHER_ID = "ca-pub-XXXXXXXXXXXXXXXX"

export default function AdBanner({ slot, format = "auto", fullWidth = false }: Props) {
  useEffect(() => {
    try {
      // @ts-expect-error adsbygoogle は window に動的に追加される
      ;(window.adsbygoogle = window.adsbygoogle || []).push({})
    } catch {
      // 広告ブロッカー等によるエラーは無視
    }
  }, [])

  // Publisher ID が設定されていない場合は何も表示しない（審査申請前）
  if (PUBLISHER_ID === "ca-pub-XXXXXXXXXXXXXXXX") return null

  return (
    <div className="my-4 flex justify-center" aria-label="広告">
      <ins
        className="adsbygoogle"
        style={{ display: "block", width: fullWidth ? "100%" : undefined }}
        data-ad-client={PUBLISHER_ID}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive={fullWidth ? "true" : "false"}
      />
    </div>
  )
}
