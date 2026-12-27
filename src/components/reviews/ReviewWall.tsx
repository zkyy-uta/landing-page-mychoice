import { useEffect, useMemo, useState } from 'react'
import { Quote, Star, ThumbsUp } from 'lucide-react'
import chobbyAmaze from '@/assets/chobby-amaze.webp'
import chobbyThinking from '@/assets/chobby-thinking.webp'
import chobbyWaving from '@/assets/chobby-waving.webp'
import {
  fetchPublicReviews,
  toggleReviewLike,
  watchPublicReviews,
  type PublicReview,
} from '@/lib/reviews'
import { cn } from '@/lib/utils'

/** Shown only when the database has no published review yet. */
const sampleReviews: Omit<PublicReview, 'likes' | 'liked'>[] = [
  {
    id: 'sample-1',
    author: 'Rani P.',
    rating: 5,
    body: 'The weighting step is the best part. I could finally see why the cheaper laptop was not the best one for me.',
    category: 'Technology',
    created_at: '2026-11-20T09:00:00Z',
  },
  {
    id: 'sample-2',
    author: 'Dimas A.',
    rating: 5,
    body: 'I used it to choose between two internships. The ranking matched my gut feeling, but now I can explain it to my parents.',
    category: 'Career',
    created_at: '2026-11-18T09:00:00Z',
  },
  {
    id: 'sample-3',
    author: 'Sinta M.',
    rating: 4,
    body: 'Clean interface and the SAW score is easy to read. I would like more weight presets in the app.',
    category: 'Education',
    created_at: '2026-11-15T09:00:00Z',
  },
  {
    id: 'sample-4',
    author: 'Bayu K.',
    rating: 5,
    body: 'Chobby suggested criteria I did not think about, like warranty length. That changed my final pick.',
    category: 'Technology',
    created_at: '2026-11-11T09:00:00Z',
  },
  {
    id: 'sample-5',
    author: 'Nadia F.',
    rating: 5,
    body: 'The comparison table saves so much spreadsheet work. Ten minutes instead of a whole weekend.',
    category: 'General',
    created_at: '2026-11-08T09:00:00Z',
  },
  {
    id: 'sample-6',
    author: 'Fajar R.',
    rating: 4,
    body: 'Good decision tool. The history page helps me remember why I picked a vendor last quarter.',
    category: 'General',
    created_at: '2026-11-02T09:00:00Z',
  },
]

const avatars = [chobbyWaving, chobbyAmaze, chobbyThinking]

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

function ReviewCard({
  review,
  index,
  onLike,
}: {
  review: PublicReview
  index: number
  onLike?: (review: PublicReview) => void
}) {
  return (
    <figure className="glass-card p-4 transition-all duration-300 hover:border-white hover:bg-white/85 hover:shadow-[0_20px_45px_-30px_rgba(76,29,149,0.45)]">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[10px] font-bold text-primary">
          {initials(review.author)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11.5px] font-bold text-ink">{review.author}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[9px] text-muted">
            <span className="flex items-center gap-0.5 text-[#f59e0b]">
              {Array.from({ length: review.rating }).map((_, star) => (
                <Star key={star} className="h-2.5 w-2.5 fill-[#f59e0b]" />
              ))}
            </span>
            {review.category}
          </p>
        </div>
        <img
          src={avatars[index % avatars.length]}
          alt=""
          className="h-9 w-9 shrink-0 rounded-full bg-white/70 object-contain p-0.5 ring-1 ring-white/70 dark:bg-white/10 dark:ring-white/15"
        />
      </div>
      <blockquote className="mt-3 flex gap-1.5 text-[10.5px] leading-[1.75] text-muted">
        <Quote className="mt-[2px] h-3 w-3 shrink-0 text-primary/50" />
        {review.body}
      </blockquote>
      <div className="mt-2.5 flex items-center justify-between border-t border-line/60 pt-2">
        <span className="text-[9px] font-medium text-muted/80">Was this review helpful?</span>
        <button
          type="button"
          onClick={() => onLike?.(review)}
          disabled={!onLike}
          aria-pressed={review.liked}
          aria-label={review.liked ? 'Remove your like' : 'Like this review'}
          className={cn(
            'inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[9px] font-bold transition-all duration-200 active:scale-95',
            review.liked
              ? 'border-[#c4a9f7] bg-[#f3ecfe] text-primary'
              : 'border-line bg-white text-muted hover:border-[#d6c4f5] hover:text-primary',
            !onLike && 'cursor-default opacity-50'
          )}
        >
          <ThumbsUp className={cn('h-3 w-3', review.liked && 'fill-current')} />
          {review.likes > 0 ? review.likes : 'Like'}
        </button>
      </div>
    </figure>
  )
}

function Column({
  reviews,
  direction,
  duration,
  onLike,
}: {
  reviews: PublicReview[]
  direction: 'up' | 'down'
  duration: number
  onLike?: (review: PublicReview) => void
}) {
  if (reviews.length === 0) return null

  return (
    <div className="group relative h-[340px] overflow-hidden md:h-[420px]">
      <div
        className={cn(
          'flex flex-col gap-3 group-hover:[animation-play-state:paused]',
          direction === 'up'
            ? 'motion-safe:animate-marquee-up'
            : 'motion-safe:animate-marquee-down'
        )}
        style={{ animationDuration: `${duration}s` }}
      >
        {[...reviews, ...reviews].map((review, index) => (
          <ReviewCard
            key={`${review.id}-${index}`}
            review={review}
            index={index}
            onLike={onLike}
          />
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#f8f4ff] to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#f6f0fe] to-transparent" />
    </div>
  )
}

export function ReviewWall() {
  const [reviews, setReviews] = useState<PublicReview[]>([])
  const [loaded, setLoaded] = useState(false)
  const [likeError, setLikeError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true

    const load = () => {
      void fetchPublicReviews().then((rows) => {
        if (!alive) return
        setReviews(rows)
        setLoaded(true)
      })
    }

    load()
    const stop = watchPublicReviews(load)

    return () => {
      alive = false
      stop()
    }
  }, [])

  const list: PublicReview[] =
    reviews.length > 0
      ? reviews
      : sampleReviews.map((review) => ({ ...review, likes: 0, liked: false }))
  const live = reviews.length > 0

  function like(review: PublicReview) {
    setLikeError(null)
    setReviews((prev) =>
      prev.map((row) =>
        row.id === review.id
          ? { ...row, liked: !row.liked, likes: Math.max(0, row.likes + (row.liked ? -1 : 1)) }
          : row
      )
    )
    void toggleReviewLike(review.id, review.liked).catch((cause: unknown) => {
      setReviews((prev) =>
        prev.map((row) =>
          row.id === review.id
            ? { ...row, liked: review.liked, likes: review.likes }
            : row
        )
      )
      setLikeError(cause instanceof Error ? cause.message : 'Could not save your like.')
    })
  }

  const columns = useMemo(() => {
    const size = Math.ceil(list.length / 3)
    return [
      list.slice(0, size),
      list.slice(size, size * 2),
      list.slice(size * 2),
    ].filter((column) => column.length > 0)
  }, [list])

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-transparent via-white/30 to-transparent px-6 py-20 dark:via-white/[0.04] md:px-8 md:py-24">
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#f3ecfe] opacity-70 blur-[100px]" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-[#ece0ff] opacity-60 blur-[100px]" />

      <div className="relative mx-auto w-full max-w-[1180px]">
        <div className="mx-auto max-w-[640px] text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-primary">
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                live ? 'motion-safe:animate-pulse bg-[#22c55e]' : 'bg-primary'
              )}
            />
            {live ? 'Live user reviews' : 'What users say'}
          </span>
          <h2 className="mt-4 text-[28px] font-extrabold leading-[1.15] tracking-[-0.03em] text-ink md:text-[34px]">
            Decisions That Ended Well.
          </h2>
          <p className="mx-auto mt-3 max-w-[500px] text-[12.5px] leading-[1.8] text-muted">
            Real reviews from the MyChoice community. New feedback from the app appears here
            automatically.
          </p>
        </div>

        <div className="relative mt-10 grid gap-3 md:grid-cols-3">
          {columns.map((column, index) => (
            <Column
              key={index}
              reviews={column}
              direction={index === 1 ? 'down' : 'up'}
              duration={42 + index * 8}
              onLike={live ? like : undefined}
            />
          ))}
        </div>

        {(likeError || (loaded && !live)) && (
          <p className="mt-6 text-center text-[9.5px] text-muted/70">
            {likeError || 'No published review yet — showing example reviews until the first one arrives.'}
          </p>
        )}
      </div>
    </section>
  )
}
