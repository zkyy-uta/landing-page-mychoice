import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  buildNotifications,
  getReadIds,
  markAllNotificationsRead,
  markNotificationsRead,
  useReadNotifications,
} from './notifications'
import type { AdminProfile, KatalogBundle, Review } from './types'

const NOW = new Date('2026-12-01T12:00:00.000Z').toISOString()
const OLD = new Date('2026-01-01T12:00:00.000Z').toISOString()

function profile(overrides: Partial<AdminProfile> = {}): AdminProfile {
  return {
    id: 'user-1',
    email: 'ada@example.com',
    full_name: 'Ada Lovelace',
    role: 'user',
    plan: 'basic',
    status: 'active',
    created_at: NOW,
    membership: 'free',
    ...overrides,
  }
}

function review(overrides: Partial<Review> = {}): Review {
  return {
    id: 'review-1',
    user_id: 'user-1',
    author_name: 'Ada',
    author_email: 'ada@example.com',
    rating: 4,
    category: 'Laptops',
    model_text: null,
    body: 'Very helpful',
    criteria: [],
    status: 'published',
    resolved: false,
    featured: false,
    created_at: NOW,
    ...overrides,
  }
}

function catalogue(overrides: Partial<KatalogBundle> = {}): KatalogBundle {
  return {
    kategori: [],
    subKategori: [],
    kriteria: [],
    pilihan: [],
    ...overrides,
  }
}

describe('buildNotifications', () => {
  it('reports a suspended account instead of a new signup', () => {
    const items = buildNotifications({
      profiles: [profile({ status: 'suspended' })],
      reviews: [],
      catalogue: catalogue(),
    })

    const suspended = items.find((item) => item.id.startsWith('user-suspended'))
    expect(suspended).toMatchObject({ title: 'Account suspended', tone: 'amber', href: '/admin/users' })
    expect(items.some((item) => item.title === 'New account created')).toBe(false)
  })

  it('reports recently created accounts with a search link', () => {
    const items = buildNotifications({
      profiles: [profile()],
      reviews: [],
      catalogue: catalogue(),
    })

    const created = items.find((item) => item.title === 'New account created')
    expect(created?.body).toContain('basic plan')
    expect(created?.href).toBe('/admin/users?q=ada%40example.com')
  })

  it('ignores accounts older than the 14 day window', () => {
    const items = buildNotifications({
      profiles: [profile({ created_at: OLD })],
      reviews: [],
      catalogue: catalogue(),
    })

    expect(items.filter((item) => item.kind === 'user')).toHaveLength(0)
  })

  it('describes fresh, hidden and resolved reviews', () => {
    const items = buildNotifications({
      profiles: [],
      reviews: [
        review({ id: 'open', rating: 4 }),
        review({ id: 'hidden', status: 'hidden' }),
        review({ id: 'resolved', resolved: true }),
      ],
      catalogue: catalogue({ kategori: [{ id_kategori: 1, nama_kategori: 'Tech', deskripsi: null }] }),
    })

    expect(items.find((item) => item.id.startsWith('review:open'))).toMatchObject({
      title: 'New 4★ feedback',
      tone: 'amber',
    })
    expect(items.find((item) => item.id.startsWith('review:hidden'))).toMatchObject({
      title: 'Feedback hidden from the public page',
      tone: 'neutral',
    })
    expect(items.find((item) => item.id.startsWith('review:resolved'))).toMatchObject({
      title: 'Feedback handled',
      tone: 'green',
    })
  })

  it('truncates a long review body', () => {
    const body = 'x'.repeat(300)
    const items = buildNotifications({
      profiles: [],
      reviews: [review({ body })],
      catalogue: catalogue({ kategori: [{ id_kategori: 1, nama_kategori: 'Tech', deskripsi: null }] }),
    })

    const item = items.find((entry) => entry.kind === 'review')
    const snippet = item?.body.split(' — ')[1] ?? ''
    expect(snippet.endsWith('…')).toBe(true)
    expect(snippet).toHaveLength(120)
  })

  it('uses a placeholder when the review has no message', () => {
    const items = buildNotifications({
      profiles: [],
      reviews: [review({ body: '   ' })],
      catalogue: catalogue({ kategori: [{ id_kategori: 1, nama_kategori: 'Tech', deskripsi: null }] }),
    })
    expect(items.find((item) => item.kind === 'review')?.body).toContain('No message provided.')
  })

  it('flags categories without sub categories', () => {
    const items = buildNotifications({
      profiles: [],
      reviews: [],
      catalogue: catalogue({ kategori: [{ id_kategori: 1, nama_kategori: 'Tech', deskripsi: null }] }),
    })

    expect(items.find((item) => item.id === 'catalogue:empty-categories:1')?.title).toBe(
      '1 category has no sub categories'
    )
  })

  it('flags sub categories without criteria', () => {
    const items = buildNotifications({
      profiles: [],
      reviews: [],
      catalogue: catalogue({
        kategori: [{ id_kategori: 1, nama_kategori: 'Tech', deskripsi: null }],
        subKategori: [{ id_sub_kategori: 1, id_kategori: 1, nama_sub_kategori: 'Laptop' }],
      }),
    })

    expect(items.find((item) => item.id === 'catalogue:no-criteria:1')?.title).toBe(
      '1 sub category has no criteria'
    )
  })

  it('flags catalogue options without dataset values', () => {
    const items = buildNotifications({
      profiles: [],
      reviews: [],
      catalogue: catalogue({
        kategori: [{ id_kategori: 1, nama_kategori: 'Tech', deskripsi: null }],
        subKategori: [{ id_sub_kategori: 1, id_kategori: 1, nama_sub_kategori: 'Laptop' }],
        kriteria: [
          {
            id_kriteria: 1,
            id_sub_kategori: 1,
            nama_kriteria: 'Price',
            jenis_kriteria: 'cost',
            satuan: 'IDR',
            atribut_key: 'price',
          },
        ],
        pilihan: [
          {
            id_pilihan_katalog: 'a',
            id_sub_kategori: 1,
            nama_pilihan: 'MacBook',
            harga: 1,
            rating: 4,
            atribut: {},
            mata_uang: 'IDR',
            sumber_url: null,
            lisensi_data: null,
            spesifikasi: null,
          },
          {
            id_pilihan_katalog: 'b',
            id_sub_kategori: 1,
            nama_pilihan: 'ThinkPad',
            harga: 1,
            rating: 4,
            atribut: null,
            mata_uang: 'IDR',
            sumber_url: null,
            lisensi_data: null,
            spesifikasi: null,
          },
        ],
      }),
    })

    expect(items.find((item) => item.id === 'catalogue:empty-dataset:2')?.title).toBe(
      '2 catalogue options without dataset values'
    )
  })

  it('warns when no category exists at all', () => {
    const items = buildNotifications({ profiles: [], reviews: [], catalogue: catalogue() })
    expect(items.find((item) => item.id === 'system:no-categories')).toMatchObject({
      tone: 'rose',
      href: '/admin/catalogue',
    })
  })

  it('sorts the feed newest first', () => {
    const items = buildNotifications({
      profiles: [],
      reviews: [review({ id: 'old', created_at: OLD }), review({ id: 'new', created_at: NOW })],
      catalogue: catalogue({ kategori: [{ id_kategori: 1, nama_kategori: 'Tech', deskripsi: null }] }),
    })

    const reviewIds = items.filter((item) => item.kind === 'review').map((item) => item.id)
    expect(reviewIds[0]).toContain('new')
    expect(reviewIds[reviewIds.length - 1]).toContain('old')
  })
})

describe('read state', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('starts empty and survives invalid storage', () => {
    expect(getReadIds()).toEqual([])
    localStorage.setItem('mychoice:admin:notifications:read', '{not json')
    expect(getReadIds()).toEqual([])
    localStorage.setItem('mychoice:admin:notifications:read', '{"a":1}')
    expect(getReadIds()).toEqual([])
  })

  it('adds ids without duplicates and can replace them all', () => {
    markNotificationsRead(['a', 'b'])
    markNotificationsRead(['b', 'c'])
    expect(getReadIds().sort()).toEqual(['a', 'b', 'c'])

    markAllNotificationsRead(['z'])
    expect(getReadIds()).toEqual(['z'])
  })

  it('exposes unread counts and updates them', () => {
    const { result } = renderHook(() => useReadNotifications())

    expect(result.current.unreadCount(['a', 'b'])).toBe(2)

    act(() => result.current.markRead('a'))
    expect(result.current.unreadCount(['a', 'b'])).toBe(1)

    act(() => result.current.markAllRead(['a', 'b']))
    expect(result.current.unreadCount(['a', 'b'])).toBe(0)
  })
})
