import { getSupabase, isSupabaseConfigured } from './supabase'

export type PublicReview = {
  id: string
  author: string
  rating: number
  body: string
  category: string
  created_at: string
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

function mapReview(row: ReviewRow): PublicReview {
  return {
    id: row.id,
    author: row.author_name?.trim() || 'MyChoice user',
    rating: Math.min(5, Math.max(1, row.rating ?? 5)),
    body: (row.review ?? '').trim(),
    category: row.category?.trim() || 'General',
    created_at: row.created_at ?? new Date().toISOString(),
  }
}

/** Published reviews, newest first. Empty when Supabase is not configured. */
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

  return ((data ?? []) as ReviewRow[])
    .map(mapReview)
    .filter((review) => review.body.length > 0)
}

/** Calls `onChange` whenever a review row changes. Returns an unsubscribe function. */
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
    .subscribe()

  return () => {
    void client.removeChannel(channel)
  }
}

export const reviewsConfigured = isSupabaseConfigured
