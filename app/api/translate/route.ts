import { NextRequest, NextResponse } from "next/server"

const cache = new Map<number, string>()

async function translateWithMyMemory(text: string): Promise<string | null> {
  const res = await fetch(
    `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|ja&de=anime-rank@example.com`
  )
  const data = await res.json() as { responseData?: { translatedText?: string } }
  const result = data.responseData?.translatedText ?? ""
  if (!result || result.includes("MYMEMORY WARNING") || result.includes("YOU USED ALL")) {
    return null
  }
  return result
}

async function translateWithGoogle(text: string): Promise<string | null> {
  const res = await fetch(
    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ja&dt=t&q=${encodeURIComponent(text)}`
  )
  const data = await res.json() as Array<Array<[string]>>
  const parts = (data[0] ?? []).map((p) => p[0]).filter(Boolean).join("")
  return parts || null
}

// 翻訳結果に英字が30%超含まれる場合は翻訳失敗とみなす
function hasExcessiveEnglish(text: string): boolean {
  const ascii = (text.match(/[a-zA-Z]/g) ?? []).length
  const cjk = (text.match(/[぀-ヿ㐀-䶿一-鿿]/g) ?? []).length
  if (ascii + cjk === 0) return false
  return ascii / (ascii + cjk) > 0.3
}

// 読点や接続助詞で終わっている（文が途中で切れている）場合に … を追加
function postProcess(text: string): string {
  if (!text) return text
  if (/[、,]$/.test(text) || /[がはでにをもとのからへ]$/.test(text)) {
    return text.replace(/[、,]$/, "") + "…"
  }
  return text
}

export async function GET(req: NextRequest) {
  const malId = Number(req.nextUrl.searchParams.get("malId"))
  const text = req.nextUrl.searchParams.get("text") || ""

  if (cache.has(malId)) {
    return NextResponse.json({ translated: cache.get(malId) })
  }

  const cleaned = text
    .replace(/\[Written by.*$/i, "")
    .replace(/\(Source:.*?\)/gi, "")
    .trim()
    .slice(0, 500)

  if (!cleaned) {
    cache.set(malId, "")
    return NextResponse.json({ translated: "" })
  }

  let translated: string | null = null

  try {
    translated = await translateWithMyMemory(cleaned)
    if (translated && hasExcessiveEnglish(translated)) translated = null
  } catch {}

  if (!translated) {
    try {
      translated = await translateWithGoogle(cleaned)
      if (translated && hasExcessiveEnglish(translated)) translated = null
    } catch {}
  }

  const result = postProcess(translated ?? cleaned)
  cache.set(malId, result)
  return NextResponse.json({ translated: result })
}
