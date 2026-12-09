import { getSupabase, isSupabaseConfigured } from './supabase'
import type { Dataset, IconKey } from '@/data/decisionDatasets'

/** Category and sub category names come from Supabase, so Explore matches the admin data. */
export type ExploreCategory = {
  id: number
  name: string
  blurb: string
  subcategories: string[]
}

type CategoryRow = { id_kategori: number; nama_kategori: string; deskripsi: string | null }
type SubRow = { id_sub_kategori: number; id_kategori: number; nama_sub_kategori: string }
type CriteriaRow = {
  id_kriteria: number
  id_sub_kategori: number
  nama_kriteria: string
  jenis_kriteria: string
  satuan: string | null
  atribut_key: string
}
type OptionRow = {
  id_pilihan_katalog: string
  id_sub_kategori: number
  nama_pilihan: string
  harga: number | string | null
  atribut: Record<string, unknown> | null
  brand: string | null
}

export type ExploreData = {
  categories: ExploreCategory[]
  subcategories: SubRow[]
  criteria: CriteriaRow[]
  options: OptionRow[]
}

export const EMPTY_DATASET: Dataset = {
  unit: '',
  filters: [],
  criteria: [],
  candidates: [],
}

/** Catalogue rows for the public Explore page. Empty when Supabase is not configured. */
export async function fetchExploreData(): Promise<ExploreData> {
  const client = getSupabase()
  if (!client) {
    return { categories: [], subcategories: [], criteria: [], options: [] }
  }

  const [categories, subcategories, criteria, options] = await Promise.all([
    client.from('categories').select('id_kategori, nama_kategori, deskripsi').order('id_kategori'),
    client
      .from('subcategories')
      .select('id_sub_kategori, id_kategori, nama_sub_kategori')
      .order('id_sub_kategori'),
    client
      .from('criteria')
      .select('id_kriteria, id_sub_kategori, nama_kriteria, jenis_kriteria, satuan, atribut_key')
      .order('id_kriteria'),
    client
      .from('catalog_options')
      .select('id_pilihan_katalog, id_sub_kategori, nama_pilihan, harga, atribut, brand')
      .limit(2000),
  ])

  const firstError = categories.error ?? subcategories.error ?? criteria.error ?? options.error
  if (firstError) {
    console.warn('[explore] could not load the catalogue:', firstError.message)
    return { categories: [], subcategories: [], criteria: [], options: [] }
  }

  const subs = (subcategories.data ?? []) as SubRow[]
  const grouped: ExploreCategory[] = ((categories.data ?? []) as CategoryRow[]).map((row) => ({
    id: row.id_kategori,
    name: row.nama_kategori,
    blurb: row.deskripsi?.trim() || 'Decision options from the catalogue',
    subcategories: subs
      .filter((sub) => sub.id_kategori === row.id_kategori)
      .map((sub) => sub.nama_sub_kategori),
  }))

  return {
    categories: grouped,
    subcategories: subs,
    criteria: (criteria.data ?? []) as CriteriaRow[],
    options: (options.data ?? []) as OptionRow[],
  }
}

/** Calls `onChange` when a catalogue table changes. Returns an unsubscribe function. */
export function watchExploreData(onChange: () => void): () => void {
  const client = getSupabase()
  if (!client) return () => {}

  const channel = client.channel('explore-catalogue')
  for (const table of ['categories', 'subcategories', 'criteria', 'catalog_options']) {
    channel.on('postgres_changes', { event: '*', schema: 'public', table }, onChange)
  }
  channel.subscribe()

  return () => {
    void client.removeChannel(channel)
  }
}

const PRICE_KEYS = new Set(['harga', 'price', 'cost'])

function isPriceKey(key: string) {
  return PRICE_KEYS.has(key.trim().toLowerCase())
}

/** Reads the first number in a value such as "16GB DDR4" or "1.35 kg". */
function numberFrom(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value !== 'string') return null
  const match = value.replace(/,/g, '').match(/-?\d+(\.\d+)?/)
  if (!match) return null
  const parsed = Number(match[0])
  return Number.isFinite(parsed) ? parsed : null
}

const ICON_RULES: [RegExp, IconKey][] = [
  [/harga|price|cost/i, 'money'],
  [/ram|memory/i, 'chip'],
  [/storage|disk|ssd/i, 'layers'],
  [/battery/i, 'battery'],
  [/weight/i, 'gauge'],
  [/camera/i, 'camera'],
  [/display|screen/i, 'display'],
  [/fabric|material/i, 'shirt'],
  [/fit|size/i, 'ruler'],
  [/durab|warranty/i, 'shield'],
  [/rating/i, 'star'],
  [/speed|perf/i, 'zap'],
]

function iconFor(text: string): IconKey {
  for (const [pattern, icon] of ICON_RULES) {
    if (pattern.test(text)) return icon
  }
  return 'star'
}

/** Turns the database rows of one sub category into the dataset shape that Explore uses. */
export function buildDataset(name: string, data: ExploreData): Dataset {
  const target = name.trim().toLowerCase()
  const subs = data.subcategories.filter(
    (sub) => sub.nama_sub_kategori.trim().toLowerCase() === target
  )
  if (subs.length === 0) return { ...EMPTY_DATASET, unit: name }

  const ids = new Set(subs.map((sub) => sub.id_sub_kategori))
  const criteria = data.criteria.filter((row) => ids.has(row.id_sub_kategori))
  const options = data.options.filter((row) => ids.has(row.id_sub_kategori))

  const mappedCriteria = criteria.map((row) => ({
    id: row.atribut_key,
    name: row.nama_kriteria,
    type: row.jenis_kriteria === 'cost' ? ('cost' as const) : ('benefit' as const),
    desc: `${row.nama_kriteria} of each option, taken from the catalogue.`,
    icon: iconFor(`${row.nama_kriteria} ${row.atribut_key}`),
    unit: row.satuan ?? undefined,
  }))

  const candidates = options.map((row) => {
    const atribut = row.atribut ?? {}
    const price = Number(row.harga ?? 0) || numberFrom(atribut.price) || 0
    const values: Record<string, number> = {}

    for (const criterion of mappedCriteria) {
      if (isPriceKey(criterion.id)) {
        values[criterion.id] = price
        continue
      }
      const raw = atribut[criterion.id] ?? atribut[criterion.id.toLowerCase()]
      values[criterion.id] = numberFrom(raw) ?? 0
    }

    const specs = Object.entries(atribut)
      .filter(([key, value]) => !isPriceKey(key) && String(value).trim() !== '')
      .slice(0, 3)
      .map(([key, value]) => ({ label: key.replace(/_/g, ' '), value: String(value) }))

    const brand =
      (typeof atribut.brand === 'string' && atribut.brand.trim()) ||
      row.brand?.trim() ||
      'Catalogue'

    return {
      name: row.nama_pilihan,
      brand,
      price,
      specs,
      values,
      tags: [brand],
    }
  })

  const filters = Array.from(new Set(candidates.map((candidate) => candidate.brand))).slice(0, 4)

  return { unit: name, filters, criteria: mappedCriteria, candidates }
}

export const exploreConfigured = isSupabaseConfigured
