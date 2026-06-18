import type { MetadataRoute } from "next"
import { getAvailableCategories } from "@/lib/getAnimeData"

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://anime-rank.jp"

export default function sitemap(): MetadataRoute.Sitemap {
  const categories = getAvailableCategories()

  const categoryUrls: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${BASE_URL}/${cat}`,
    lastModified: new Date(),
    changeFrequency: "daily",
    priority: 0.8,
  }))

  return [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    ...categoryUrls,
  ]
}
