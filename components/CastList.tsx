import Image from "next/image"
import type { Character } from "@/lib/jikan"

export default function CastList({ characters }: { characters: Character[] }) {
  const main = characters
    .filter((c) => c.role === "Main")
    .slice(0, 8)
  const supporting = characters
    .filter((c) => c.role === "Supporting")
    .slice(0, 8)
  const display = [...main, ...supporting]

  if (display.length === 0) return null

  return (
    <section>
      <h2 className="text-base font-bold mb-3">キャスト・声優</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {display.map((c, i) => {
          const jaVA = c.voice_actors.find((v) => v.language === "Japanese")
          return (
            <div key={`${c.character.name}-${i}`} className="bg-card rounded-lg p-2 flex gap-2">
              {/* キャラクター画像 */}
              <div className="relative w-10 h-14 shrink-0 rounded overflow-hidden bg-white/10">
                {c.character.images.jpg.image_url ? (
                  <Image
                    src={c.character.images.jpg.image_url}
                    alt={c.character.name}
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-sub text-xs">?</div>
                )}
              </div>
              {/* テキスト情報 */}
              <div className="flex-1 min-w-0">
                <p className="text-fore text-xs font-medium leading-tight line-clamp-2">
                  {c.character.name}
                </p>
                {jaVA && (
                  <p className="text-sub text-xs mt-0.5 line-clamp-1">
                    CV: {jaVA.person.name}
                  </p>
                )}
                <span className={`text-xs ${c.role === "Main" ? "text-accent" : "text-sub/60"}`}>
                  {c.role === "Main" ? "主役" : "脇役"}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
