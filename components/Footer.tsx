import Link from "next/link"

const FOOTER_LINKS = [
  { href: "/about",   label: "サイトについて" },
  { href: "/privacy", label: "プライバシーポリシー" },
  { href: "/terms",   label: "利用規約" },
  { href: "/contact", label: "お問い合わせ" },
]

export default function Footer() {
  return (
    <footer className="bg-[#0f0f13] border-t border-white/10 mt-0 py-8 text-center">
      <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2 mb-4">
        {FOOTER_LINKS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="text-sub text-xs hover:text-fore transition-colors"
          >
            {label}
          </Link>
        ))}
      </nav>
      <p className="text-sub text-xs">
        © 2026 anime-rank — データは{" "}
        <a
          href="https://jikan.moe"
          className="underline hover:text-fore"
          target="_blank"
          rel="noreferrer"
        >
          Jikan API
        </a>
        {" "}(MyAnimeList) より取得
      </p>
    </footer>
  )
}
