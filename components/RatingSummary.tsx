export type Ratings = {
  positive: number
  neutral: number
  negative: number
  total: number
}

/** Souhrn hodnocení ve stylu Aukra: podíl pozitivních a počty. */
export default function RatingSummary({ ratings, size = 'sm' }: { ratings: Ratings | null; size?: 'sm' | 'lg' }) {
  if (!ratings || ratings.total === 0) {
    return <p className={size === 'lg' ? 'text-sm text-gray-500' : 'text-xs text-gray-500'}>Zatím bez hodnocení</p>
  }
  const pct = Math.round((ratings.positive / ratings.total) * 100)
  if (size === 'lg') {
    return (
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <p className="text-3xl font-black text-gray-900">{pct} %</p>
        <p className="text-sm text-gray-600">pozitivních z {ratings.total} hodnocení</p>
        <p className="w-full text-sm">
          <span className="font-bold text-green-700">{ratings.positive} pozitivních</span>
          <span className="mx-2 text-gray-300">·</span>
          <span className="font-bold text-gray-600">{ratings.neutral} neutrálních</span>
          <span className="mx-2 text-gray-300">·</span>
          <span className="font-bold text-red-700">{ratings.negative} negativních</span>
        </p>
      </div>
    )
  }
  return (
    <p className="text-xs text-gray-600">
      <span className="font-bold text-green-700">{pct} % pozitivních</span> ({ratings.total})
    </p>
  )
}
