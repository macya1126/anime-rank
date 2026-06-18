import fs from "fs"
import path from "path"
import type { Anime } from "@/types/anime"

const DATA_DIR = path.join(process.cwd(), "data")
const HISTORY_DIR = path.join(DATA_DIR, "history")

export function getAnimeList(category: string): Anime[] | null {
  const filePath = path.join(DATA_DIR, `${category}.json`)
  if (!fs.existsSync(filePath)) return null
  const raw = fs.readFileSync(filePath, "utf-8")
  return JSON.parse(raw) as Anime[]
}


export function getAvailableCategories(): string[] {
  if (!fs.existsSync(DATA_DIR)) return []
  return fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
    .map((f) => f.replace(".json", ""))
}

export function getLatestFetchedAt(): string | null {
  const cats = getAvailableCategories()
  for (const cat of cats) {
    const list = getAnimeList(cat)
    if (list?.[0]?.fetched_at) return list[0].fetched_at
  }
  return null
}
