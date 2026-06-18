import Image from "next/image"

export type StreamingService = { name: string; logoUrl: string }

const SEARCH_URLS: Record<string, (t: string) => string> = {
  "Netflix":             (t) => `https://www.netflix.com/search?q=${encodeURIComponent(t)}`,
  "Amazon Prime Video":  (t) => `https://www.amazon.co.jp/s?k=${encodeURIComponent(t)}&i=instant-video`,
  "Disney Plus":         (t) => `https://www.disneyplus.com/search/${encodeURIComponent(t)}`,
  "Hulu":                (t) => `https://www.hulu.jp/search?q=${encodeURIComponent(t)}`,
  "U-NEXT":              (t) => `https://video.unext.jp/search?query=${encodeURIComponent(t)}`,
  "dアニメストア":        (t) => `https://animestore.docomo.ne.jp/animestore/sch_pc?searchKey=${encodeURIComponent(t)}`,
  "ABEMA":               (t) => `https://abema.tv/search?q=${encodeURIComponent(t)}`,
  "Crunchyroll":         (t) => `https://www.crunchyroll.com/search?q=${encodeURIComponent(t)}`,
  "FOD":                 (t) => `https://fod.fujitv.co.jp/search/result/?search=${encodeURIComponent(t)}`,
}

type Props = { services: StreamingService[]; title: string }

export default function StreamingList({ services, title }: Props) {
  if (services.length === 0) {
    return (
      <section>
        <h2 className="text-base font-bold mb-2">配信サービス</h2>
        <p className="text-sub text-sm">配信情報なし</p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="text-base font-bold mb-3">配信サービス</h2>
      <div className="flex flex-wrap gap-3">
        {services.map((s) => {
          const href = SEARCH_URLS[s.name]?.(title)
          const card = (
            <div className="flex flex-col items-center gap-1 p-2 bg-card rounded-lg hover:bg-white/10 transition-colors w-[76px]">
              <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-white">
                <Image src={s.logoUrl} alt={s.name} fill sizes="48px" className="object-contain p-1" />
              </div>
              <span className="text-xs text-sub text-center leading-tight line-clamp-2 w-full">{s.name}</span>
            </div>
          )
          return href ? (
            <a key={s.name} href={href} target="_blank" rel="noreferrer noopener" title={s.name}>
              {card}
            </a>
          ) : (
            <div key={s.name} title={s.name}>{card}</div>
          )
        })}
      </div>
      <p className="text-sub text-xs mt-3">※ 配信情報は変更される場合があります</p>
    </section>
  )
}
