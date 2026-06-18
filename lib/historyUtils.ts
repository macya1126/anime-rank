// クライアント・サーバー両方から使える純粋関数（fs 不使用）

export type HistoryPoint = { date: string; score: number; rank: number }

export function getTrend(history: HistoryPoint[]): "up" | "down" | "flat" {
  if (history.length < 2) return "flat"
  const diff = history[history.length - 1].score - history[0].score
  if (diff > 0.05) return "up"
  if (diff < -0.05) return "down"
  return "flat"
}
