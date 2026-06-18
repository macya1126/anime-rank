import { NextRequest, NextResponse } from "next/server"
import { getScoreHistory } from "@/lib/history"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ malId: string }> }
) {
  const { malId: malIdStr } = await params
  const malId = parseInt(malIdStr, 10)
  if (isNaN(malId)) {
    return NextResponse.json({ error: "invalid malId" }, { status: 400 })
  }

  const sp = request.nextUrl.searchParams
  const category = sp.get("category") ?? ""
  const days = Math.min(parseInt(sp.get("days") ?? "30", 10), 90)

  const history = getScoreHistory(malId, category, days)
  return NextResponse.json({ history })
}
