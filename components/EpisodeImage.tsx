import Image from "next/image"

type Props = { stillUrl?: string }

export default function EpisodeImage({ stillUrl }: Props) {
  return (
    <div className="relative w-24 h-14 shrink-0 rounded overflow-hidden bg-white/10">
      {stillUrl && (
        <Image src={stillUrl} alt="" fill sizes="96px" className="object-cover" />
      )}
    </div>
  )
}
