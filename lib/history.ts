import fs from "fs"
import path from "path"
import type { Anime } from "@/types/anime"
import type { HistoryPoint } from "@/lib/historyUtils"

export type { HistoryPoint } from "@/lib/historyUtils"
export { getTrend } from "@/lib/historyUtils"

const HISTORY_DIR = path.join(process.cwd(), "data", "history")

export function getScoreHistory(
  malId: number,
  _category: string = "",
  days: number = 30
): HistoryPoint[] {
  if (!fs.existsSync(HISTORY_DIR)) return []

  const allDates = fs
    .readdirSync(HISTORY_DIR)
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
    .sort()
    .slice(-days)

  const result: HistoryPoint[] = []

  for (const date of allDates) {
    const dateDir = path.join(HISTORY_DIR, date)
    if (!fs.statSync(dateDir).isDirectory()) continue

    const files = fs.readdirSync(dateDir).filter((f) => f.endsWith(".json"))
    let found: HistoryPoint | null = null

    for (const file of files) {
      if (found) break
      try {
        const raw = fs.readFileSync(path.join(dateDir, file), "utf-8")
        const list: Anime[] = JSON.parse(raw)
        const item = list.find((a) => a.mal_id === malId)
        if (item?.score != null) {
          found = { date, score: item.score, rank: item.rank ?? 0 }
        }
      } catch {
        // 壊れたファイルはスキップ
      }
    }

    if (found) result.push(found)
  }

  return result
}

