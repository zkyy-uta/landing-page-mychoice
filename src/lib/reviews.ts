import { getSupabase, isSupabaseConfigured } from './supabase'

export type PublicReview = {
  id: string
  author: string
  rating: number
  body: string
  category: string
  created_at: string
  /** How many visitors liked this review. */
  likes: number
  /** True when this browser already liked the review. */
  liked: boolean
}

const COLUMNS = 'id, author_name, rating, review, category, created_at'

type ReviewRow = {
  id: string
  author_name: string | null
  rating: number | null
  review: string | null
  category: string | null
  created_at: string | null
}

type LikeRow = { review_id: string; visitor_id: string }

const VISITOR_KEY = 'mychoice:visitor-id'

/** One random id per browser, so a visitor can like a review only once. */
function visitorId(): string {
  if (typeof window === 'undefined') return 'server'
  let id = window.localStorage.getItem(VISITOR_KEY)
  if (!id) {
    id =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `v-${Date.now()}-${Math.random().toString(16).slice(2)}`
    window.localStorage.setItem(VISITOR_KEY, id)
  }
  return id
}

function mapReview(row: ReviewRow, likes: number, liked: boolean): PublicReview {
  return {
    id: row.id,
    author: row.author_name?.trim() || 'MyChoice user',
    rating: Math.min(5, Math.max(1, row.rating ?? 5)),
    body: (row.review ?? '').trim(),
    category: row.category?.trim() || 'General',
    created_at: row.created_at ?? new Date().toISOString(),
    likes,
    liked,
  }
}

/** Published reviews with their like counts, newest first. */
export async function fetchPublicReviews(limit = 40): Promise<PublicReview[]> {
  const client = getSupabase()
  if (!client) return []

  const { data, error } = await client
    .from('decision_history_reviews')
    .select(COLUMNS)
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    console.warn('[reviews] could not load public reviews:', error.message)
    return []
  }

  const rows = ((data ?? []) as ReviewRow[]).filter((row) => (row.review ?? '').trim().length > 0)
  if (rows.length === 0) return []

  // The like table may not exist until supabase/14-review-likes.sql has run.
  const mine = visitorId()
  const counts = new Map<string, number>()
  const liked = new Set<string>()
  const { data: likeRows, error: likeError } = await client
    .from('review_likes')
    .select('review_id, visitor_id')
    .in(
      'review_id',
      rows.map((row) => row.id)
    )
    .limit(5000)

  if (likeError) {
    console.warn('[reviews] could not load review likes:', likeError.message)
  } else {
    for (const like of (likeRows ?? []) as LikeRow[]) {
      counts.set(like.review_id, (counts.get(like.review_id) ?? 0) + 1)
      if (like.visitor_id === mine) liked.add(like.review_id)
    }
  }

  return rows.map((row) => mapReview(row, counts.get(row.id) ?? 0, liked.has(row.id)))
}

/** Add or remove this browser's like. */
export async function toggleReviewLike(reviewId: string, liked: boolean): Promise<void> {
  const client = getSupabase()
  if (!client) return

  const mine = visitorId()
  const query = liked
    ? client.from('review_likes').delete().eq('review_id', reviewId).eq('visitor_id', mine)
    : client.from('review_likes').insert({ review_id: reviewId, visitor_id: mine })

  const { error } = await query
  if (error) {
    throw new Error(`Could not save your like: ${error.message}`)
  }
}

/** Calls `onChange` whenever a review or a like row changes. Returns an unsubscribe function. */
export function watchPublicReviews(onChange: () => void): () => void {
  const client = getSupabase()
  if (!client) return () => {}

  const channel = client
    .channel('public-reviews')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'decision_history_reviews' },
      onChange
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'review_likes' },
      onChange
    )
    .subscribe()

  return () => {
    void client.removeChannel(channel)
  }
}

export const reviewsConfigured = isSupabaseConfigured
