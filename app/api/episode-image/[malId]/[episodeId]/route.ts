import { NextRequest, NextResponse } from "next/server"

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ malId: string; episodeId: string }> }
) {
  const { malId, episodeId } = await params
  try {
    const res = await fetch(
      `https://api.jikan.moe/v4/anime/${malId}/episodes/${episodeId}`,
      { next: { revalidate: 86400 } } // 24時間キャッシュ
    )
    if (!res.ok) return NextResponse.json({ imageUrl: null })
    const json = await res.json()
    const imageUrl: string | null = json.data?.images?.jpg?.image_url ?? null
    return NextResponse.json({ imageUrl })
  } catch {
    return NextResponse.json({ imageUrl: null })
  }
}
