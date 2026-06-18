import fs from "fs"
import path from "path"
import { translateToJapanese } from "./translate"

const CACHE_DIR = path.join(process.cwd(), "data", "translations")

function readCache(malId: number): string | null {
  try {
    const file = path.join(CACHE_DIR, `${malId}.json`)
    if (!fs.existsSync(file)) return null
    const data = JSON.parse(fs.readFileSync(file, "utf-8")) as { synopsis: string }
    return data.synopsis ?? null
  } catch {
    return null
  }
}

function writeCache(malId: number, synopsis: string): void {
  try {
    if (!fs.existsSync(CACHE_DIR)) fs.mkdirSync(CACHE_DIR, { recursive: true })
    fs.writeFileSync(
      path.join(CACHE_DIR, `${malId}.json`),
      JSON.stringify({ synopsis })
    )
  } catch {}
}

/** キャッシュが日本語かどうかを判定（5%以上が日本語文字なら日本語）*/
function isJapanese(text: string): boolean {
  if (!text || text.length === 0) return false
  const jpChars = (text.match(/[぀-鿿]/g) ?? []).length
  return jpChars / text.length > 0.05
}

export async function getTranslatedSynopsis(
  malId: number,
  original: string
): Promise<string | null> {
  // キャッシュが日本語なら返す（英語キャッシュはスキップして再翻訳）
  const cached = readCache(malId)
  if (cached && isJapanese(cached)) return cached

  const translated = await translateToJapanese(original).catch(() => null)
  if (translated) writeCache(malId, translated) // 成功時のみキャッシュ
  return translated
}
