"use client"

export default function BackButton() {
  return (
    <button
      onClick={() => history.back()}
      className="inline-flex items-center gap-1 text-sub text-sm hover:text-fore mb-5"
    >
      ← 戻る
    </button>
  )
}
