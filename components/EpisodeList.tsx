"use client"

import { useState } from "react"
import type { Episode } from "@/lib/jikan"
import EpisodeImage from "./EpisodeImage"

type Props = {
  episodes: Episode[]
  malId: number
  episodeStills?: Record<number, string>
}

export default function EpisodeList({ episodes, episodeStills = {} }: Props) {
  const [showAll, setShowAll] = useState(false)

  if (episodes.length === 0) return null

  const visible = showAll ? episodes : episodes.slice(0, 12)

  return (
    <section>
      <h2 className="text-base font-bold mb-3">
        エピソード一覧
        <span className="text-sub text-sm font-normal ml-2">全{episodes.length}話</span>
      </h2>

      <div className="flex flex-col gap-2">
        {visible.map((ep, i) => (
          <div key={`${ep.mal_id}-${i}`} className="flex gap-3 items-center bg-card/50 rounded-lg p-2">
            <EpisodeImage stillUrl={episodeStills[ep.mal_id]} />
            <div className="flex-1 min-w-0">
              <p className="text-fore text-sm leading-snug line-clamp-1">
                <span className="text-sub text-xs mr-1">#{ep.mal_id}</span>
                {ep.title_japanese || ep.title || `第${ep.mal_id}話`}
              </p>
              <div className="flex items-center gap-3 text-xs text-sub mt-1">
                {ep.aired && <span>{ep.aired.slice(0, 10)}</span>}
                {ep.score ? (
                  <span className="text-yellow-400">★{ep.score.toFixed(1)}</span>
                ) : null}
                {ep.filler && (
                  <span className="bg-sub/20 text-sub px-1.5 py-0.5 rounded">総集編</span>
                )}
                {ep.recap && (
                  <span className="bg-sub/20 text-sub px-1.5 py-0.5 rounded">振り返り</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {episodes.length > 12 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="mt-3 text-accent text-sm hover:underline"
        >
          {showAll ? "折りたたむ ↑" : `全${episodes.length}話を表示 ↓`}
        </button>
      )}
    </section>
  )
}
