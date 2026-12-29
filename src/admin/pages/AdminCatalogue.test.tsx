import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AdminCatalogue } from './AdminCatalogue'
import { fetchCatalogue, saveKriteria, saveSubKategori } from '../api'
import type { KatalogBundle } from '../types'

vi.mock('../api', () => ({
  fetchCatalogue: vi.fn(),
  fetchCriterionUsage: vi.fn(async () => []),
  watchCatalogue: vi.fn(() => () => {}),
  saveKategori: vi.fn(async () => {}),
  saveSubKategori: vi.fn(async () => {}),
  saveKriteria: vi.fn(async () => {}),
  savePilihan: vi.fn(async () => {}),
  deleteKategori: vi.fn(async () => {}),
  deleteSubKategori: vi.fn(async () => {}),
  deleteKriteria: vi.fn(async () => {}),
  deletePilihan: vi.fn(async () => {}),
}))

const catalogue: KatalogBundle = {
  kategori: [
    { id_kategori: 1, nama_kategori: 'First', deskripsi: 'First category' },
    { id_kategori: 2, nama_kategori: 'Second', deskripsi: 'Second category' },
  ],
  subKategori: [
    { id_sub_kategori: 10, id_kategori: 1, nama_sub_kategori: 'Sub A' },
    { id_sub_kategori: 20, id_kategori: 2, nama_sub_kategori: 'Sub B' },
  ],
  kriteria: [],
  pilihan: [],
}

const fetchCatalogueMock = vi.mocked(fetchCatalogue)
const saveSubKategoriMock = vi.mocked(saveSubKategori)
const saveKriteriaMock = vi.mocked(saveKriteria)

describe('AdminCatalogue restored drafts', () => {
  beforeEach(() => {
    sessionStorage.clear()
    vi.clearAllMocks()
    fetchCatalogueMock.mockResolvedValue(catalogue)
    saveSubKategoriMock.mockResolvedValue(undefined)
    saveKriteriaMock.mockResolvedValue(undefined)
  })

  afterEach(() => {
    sessionStorage.clear()
  })

  it('saves a restored sub category draft under its stored parent, not the fallback category', async () => {
    // No category is selected, so the page falls back to "First" (id 1).
    // The draft belongs to "Second" (id 2) and must stay there.
    sessionStorage.setItem(
      'mychoice:admin:draft:catalogue:sub',
      JSON.stringify({ id_kategori: 2, nama_sub_kategori: 'Draft sub' })
    )

    render(<AdminCatalogue />)
    expect(await screen.findByDisplayValue('Draft sub')).toBeInTheDocument()

    const save = screen.getByRole('button', { name: 'Save sub category' })
    await waitFor(() => expect(save).toBeEnabled())
    fireEvent.click(save)

    await waitFor(() =>
      expect(saveSubKategoriMock).toHaveBeenCalledWith({
        id_kategori: 2,
        id_sub_kategori: undefined,
        nama_sub_kategori: 'Draft sub',
      })
    )
  })

  it('keeps save disabled while the parent category is loading or missing', async () => {
    let resolveCatalogue: (value: KatalogBundle) => void = () => {}
    fetchCatalogueMock.mockReturnValue(
      new Promise<KatalogBundle>((resolve) => {
        resolveCatalogue = resolve
      })
    )
    sessionStorage.setItem(
      'mychoice:admin:draft:catalogue:sub',
      JSON.stringify({ id_kategori: 2, nama_sub_kategori: 'Orphan sub' })
    )

    render(<AdminCatalogue />)
    expect(await screen.findByDisplayValue('Orphan sub')).toBeInTheDocument()

    const save = screen.getByRole('button', { name: 'Save sub category' })
    // Still loading: the parent category is not in the loaded data yet.
    expect(save).toBeDisabled()
    fireEvent.click(save)
    expect(saveSubKategoriMock).not.toHaveBeenCalled()

    // Loaded, but category 2 is gone: saving must stay disabled.
    resolveCatalogue({
      ...catalogue,
      kategori: [catalogue.kategori[0]],
      subKategori: [],
    })
    await waitFor(() => expect(screen.queryByText(/Loading catalogue/i)).not.toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'Save sub category' })).toBeDisabled()
    expect(saveSubKategoriMock).not.toHaveBeenCalled()
  })

  it('saves a restored criteria draft under its stored sub category, not the active one', async () => {
    // The active sub category falls back to "Sub A" (id 10); the draft belongs
    // to "Sub B" (id 20).
    sessionStorage.setItem(
      'mychoice:admin:draft:catalogue:kriteria',
      JSON.stringify({
        id_sub_kategori: 20,
        nama_kriteria: 'Draft criteria',
        jenis_kriteria: 'benefit',
        satuan: '',
        atribut_key: 'draft_key',
      })
    )

    render(<AdminCatalogue />)
    expect(await screen.findByDisplayValue('Draft criteria')).toBeInTheDocument()

    const save = screen.getByRole('button', { name: 'Save criteria' })
    await waitFor(() => expect(save).toBeEnabled())
    fireEvent.click(save)

    await waitFor(() =>
      expect(saveKriteriaMock).toHaveBeenCalledWith(
        expect.objectContaining({
          id_sub_kategori: 20,
          nama_kriteria: 'Draft criteria',
          atribut_key: 'draft_key',
        })
      )
    )
  })
})
