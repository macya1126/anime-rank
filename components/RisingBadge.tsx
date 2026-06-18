type Props = { rankChange: number | null }

export default function RisingBadge({ rankChange }: Props) {
  if (rankChange === null) return null

  if (rankChange >= 5) {
    return (
      <span className="inline-flex items-center gap-0.5 bg-rising/20 text-rising text-xs font-bold px-2 py-0.5 rounded-full">
        急上昇 ↑{rankChange}
      </span>
    )
  }
  if (rankChange >= 3) {
    return (
      <span className="inline-flex items-center gap-0.5 text-rising text-xs font-semibold">
        ↑{rankChange} 上昇
      </span>
    )
  }
  if (rankChange <= -3) {
    return (
      <span className="inline-flex items-center gap-0.5 text-falling/70 text-xs">
        ↓{Math.abs(rankChange)}
      </span>
    )
  }
  return null
}
