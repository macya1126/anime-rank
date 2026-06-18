import Link from "next/link"

export default function Header() {
  return (
    <header className="bg-white border-b border-gray-200 py-3">
      <div className="px-4">
        <Link href="/" className="inline-flex items-center gap-2">
          {/* ロゴアイコン */}
          <svg className="w-8 h-8 shrink-0" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="8" fill="#6c63ff"/>
            <path d="M16 7.5l2.3 4.7 5.2.75-3.75 3.65.88 5.15-4.63-2.44-4.63 2.44.88-5.15L8.5 12.95l5.2-.75z" fill="white"/>
          </svg>
          <span className="font-bold text-lg tracking-wide" style={{ color: "#6c63ff" }}>
            anime-rank
          </span>
        </Link>
      </div>
    </header>
  )
}
