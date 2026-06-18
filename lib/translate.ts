const CHUNK_SIZE = 500
const WAIT_MS = 300

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function translateChunk(text: string): Promise<string> {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|ja`
  const res = await fetch(url, { cache: "no-store" })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const json = await res.json()
  if (json.responseStatus !== 200) throw new Error(`API ${json.responseStatus}`)
  const translated = (json.responseData?.translatedText as string | undefined) ?? ""
  if (!translated) throw new Error("empty translation")
  return translated
}

/** 翻訳失敗（任意チャンク）→ null を返す。成功時は結合文字列。 */
export async function translateToJapanese(text: string): Promise<string | null> {
  if (!text.trim()) return null

  const chunks: string[] = []
  for (let i = 0; i < text.length; i += CHUNK_SIZE) {
    chunks.push(text.slice(i, i + CHUNK_SIZE))
  }

  const results: string[] = []
  for (const chunk of chunks) {
    try {
      await wait(WAIT_MS)
      results.push(await translateChunk(chunk))
    } catch {
      return null
    }
  }

  const joined = results.join("")
  return joined || null
}
