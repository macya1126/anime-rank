"use client"

import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, ReferenceLine, Dot,
} from "recharts"
import type { HistoryPoint } from "@/lib/historyUtils"

type Trend = "up" | "down" | "flat"

const TREND_COLOR: Record<Trend, string> = {
  up:   "#22c55e",
  down: "#ef4444",
  flat: "#8b8b9e",
}

// ────────────────────────────────────────────
// コンパクト版（RankingCard 内に埋め込む）
// ────────────────────────────────────────────
type CompactProps = {
  history: HistoryPoint[]
  trend: Trend
}

export function CompactScoreChart({ history, trend }: CompactProps) {
  if (history.length < 2) return null
  const color = TREND_COLOR[trend]

  return (
    <div className="h-[60px] w-full mt-2 pointer-events-none">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={history}>
          <Line
            type="monotone"
            dataKey="score"
            stroke={color}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
          <Tooltip
            contentStyle={{ background: "#1a1a24", border: "none", fontSize: 11, borderRadius: 6 }}
            labelStyle={{ color: "#8b8b9e" }}
            labelFormatter={(label) => String(label ?? "")}
            formatter={(v) => [v != null ? Number(v).toFixed(2) : "—", "スコア"]}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

// ────────────────────────────────────────────
// 拡大版（ChartModal 内）
// ────────────────────────────────────────────
type ExpandedProps = {
  history: HistoryPoint[]
  dataKey: "score" | "rank"
  label: string
  trend?: Trend
  currentValue?: number
  invertY?: boolean   // 順位グラフは数値が小さいほど上位なので反転
}

export function ExpandedScoreChart({
  history,
  dataKey,
  label,
  trend = "flat",
  currentValue,
  invertY = false,
}: ExpandedProps) {
  if (history.length < 2) {
    return (
      <div className="h-[300px] flex items-center justify-center text-sub text-sm">
        データ蓄積中...
      </div>
    )
  }

  const color = dataKey === "score" ? TREND_COLOR[trend] : "#6c63ff"
  const values = history.map((h) => h[dataKey]).filter((v) => v != null) as number[]
  const minVal = Math.min(...values)
  const maxVal = Math.max(...values)
  const pad = (maxVal - minVal) * 0.15 || 0.1
  const domain: [number, number] = invertY
    ? [maxVal + Math.ceil(pad), Math.max(1, minVal - Math.floor(pad))]
    : [minVal - pad, maxVal + pad]

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={history} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <XAxis
            dataKey="date"
            tickFormatter={(d: string) => d.slice(5)} // MM-DD
            tick={{ fill: "#8b8b9e", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={domain}
            reversed={invertY}
            tickFormatter={(v: number) =>
              dataKey === "score" ? v.toFixed(1) : `#${v}`
            }
            tick={{ fill: "#8b8b9e", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={38}
          />
          <Tooltip
            contentStyle={{ background: "#1a1a24", border: "none", fontSize: 12, borderRadius: 6 }}
            labelStyle={{ color: "#8b8b9e", marginBottom: 4 }}
            labelFormatter={(d) => String(d ?? "")}
            formatter={(v) => [
              dataKey === "score"
                ? Number(v).toFixed(2)
                : `#${v}`,
              label,
            ]}
          />
          {currentValue != null && (
            <ReferenceLine
              y={currentValue}
              stroke={color}
              strokeDasharray="4 3"
              strokeOpacity={0.4}
            />
          )}
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={2}
            dot={<Dot r={3} fill={color} strokeWidth={0} />}
            activeDot={{ r: 5 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

// 後方互換：default export（既存インポートを壊さないため）
export default CompactScoreChart
