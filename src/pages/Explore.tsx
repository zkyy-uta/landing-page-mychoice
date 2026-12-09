import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  ChevronRight,
  Crown,
  Download,
  Info,
  Lock,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react'
import { Navbar } from '@/components/navbar/Navbar'
import { Footer } from '@/components/footer/Footer'
import chobbyChecklist from '@/assets/chobby-checklist.webp'
import chobbyHi from '@/assets/chobby-hi.webp'
import chobbyVerify from '@/assets/chobby-verify.webp'
import { APK_URL } from '@/lib/links'
import { cn } from '@/lib/utils'

const criteria = [
  { id: 'price', name: 'Price', type: 'Cost', weight: 30 },
  { id: 'performance', name: 'Performance (CPU)', type: 'Benefit', weight: 25 },
  { id: 'ram', name: 'RAM & Multitasking', type: 'Benefit', weight: 20 },
  { id: 'display', name: 'Display Quality', type: 'Benefit', weight: 15 },
  { id: 'battery', name: 'Battery Life', type: 'Benefit', weight: 10 },
] as const

type CriterionId = (typeof criteria)[number]['id']

const options: {
  name: string
  price: string
  specs: string[]
  scores: Record<CriterionId, number>
}[] = [
  {
    name: 'MacBook Air M3',
    price: '$1,299',
    specs: ['Apple M3, 8-core CPU', '16 GB unified memory', '13.6" Liquid Retina', '18 hours battery'],
    scores: { price: 93, performance: 96, ram: 84, display: 92, battery: 98 },
  },
  {
    name: 'ThinkPad T14s Gen 4',
    price: '$1,180',
    specs: ['AMD Ryzen 7 PRO 7840U', '32 GB LPDDR5x', '14" WUXGA IPS', '14 hours battery'],
    scores: { price: 89, performance: 84, ram: 88, display: 72, battery: 82 },
  },
  {
    name: 'Dell XPS 13 Plus',
    price: '$1,350',
    specs: ['Intel Core i7-1360P', '16 GB LPDDR5', '13.4" OLED touch', '11 hours battery'],
    scores: { price: 84, performance: 84, ram: 60, display: 96, battery: 70 },
  },
]

const weights: Record<CriterionId, number> = {
  price: 30,
  performance: 25,
  ram: 20,
  display: 15,
  battery: 10,
}

const total = criteria.reduce((sum, criterion) => sum + weights[criterion.id], 0)

function rankOptions() {
  return options
    .map((option) => {
      const weighted = criteria.reduce(
        (sum, criterion) => sum + option.scores[criterion.id] * weights[criterion.id],
        0
      )
      return { ...option, score: weighted / (total || 1) }
    })
    .sort((a, b) => b.score - a.score)
}

function PromoDialog({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="promo-title"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#171021]/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[400px] animate-pop-in overflow-hidden rounded-3xl bg-white shadow-[0_40px_100px_-30px_rgba(76,29,149,0.6)]"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-muted transition-colors hover:bg-primary-soft hover:text-primary"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        <div className="relative bg-gradient-to-br from-[#f4ecfe] via-[#f8f3ff] to-white px-6 pb-4 pt-7 text-center">
          <div className="pointer-events-none absolute left-1/2 top-3 h-32 w-32 -translate-x-1/2 rounded-full bg-[#e6d8fb] blur-2xl" />
          <img
            src={chobbyChecklist}
            alt=""
            className="relative mx-auto h-24 w-24 animate-float rounded-full object-contain"
          />
          <span className="relative mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[8.5px] font-bold uppercase tracking-[0.14em] text-primary">
            <Lock className="h-2.5 w-2.5" />
            Demo weights are fixed
          </span>
        </div>

        <div className="px-6 pb-6 text-center">
          <h2 id="promo-title" className="text-[19px] font-extrabold leading-snug tracking-[-0.02em] text-ink">
            Want to Change the Priority?
          </h2>
          <p className="mt-2 text-[11.5px] leading-[1.8] text-muted">
            In this preview the bars are locked, so everyone sees the same example. Download the
            MyChoice app to set your own weights for every criterion and watch your ranking change.
          </p>

          <ul className="mt-4 space-y-1.5 text-left">
            {[
              'Move any weight from 0% to 100%',
              'Automatic total-weight validation',
              'Save your decisions and reopen them later',
            ].map((item) => (
              <li key={item} className="flex items-start gap-1.5 text-[10px] text-ink">
                <Check className="mt-[2px] h-3 w-3 shrink-0 text-[#16a34a]" />
                {item}
              </li>
            ))}
          </ul>

          {APK_URL ? (
            <a
              href={APK_URL}
              download
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-[12px] font-bold text-white shadow-md shadow-primary/25 transition-colors hover:bg-primary-deep"
            >
              <Download className="h-3.5 w-3.5" />
              Download MyChoice App
            </a>
          ) : (
            <span className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary/45 py-2.5 text-[12px] font-bold text-white">
              <Download className="h-3.5 w-3.5" />
              App Coming Soon
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="mt-2 w-full rounded-xl py-2 text-[10.5px] font-semibold text-muted transition-colors hover:text-ink"
          >
            Keep exploring the demo
          </button>
        </div>
      </div>
    </div>
  )
}

export function Explore() {
  const [selected, setSelected] = useState('MacBook Air M3')
  const [promoOpen, setPromoOpen] = useState(false)

  const ranked = useMemo(rankOptions, [])
  const selectedOption = ranked.find((option) => option.name === selected) ?? ranked[0]

  return (
    <div className="bg-white">
      <Navbar />

      {/* ── Hero ───────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#f6f0fe] via-[#faf6ff] to-white pb-12 pt-6">
        <div className="pointer-events-none absolute -right-20 top-4 h-[360px] w-[360px] animate-glow-pulse rounded-full bg-[#efe4ff] blur-[100px]" />
        <div className="relative mx-auto w-full max-w-[1180px] px-6 md:px-8">
          <nav className="flex items-center gap-1.5 text-[11px] text-muted">
            <Link to="/" className="transition-colors hover:text-primary">
              Home
            </Link>
            <ChevronRight className="h-3 w-3 text-muted/40" />
            <span className="font-medium text-primary">Explore</span>
          </nav>

          <div className="mt-9 grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
            <div className="animate-slide-up">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-primary">
                <Sparkles className="h-3 w-3" />
                Try MyChoice
              </span>
              <h1 className="mt-4 max-w-[520px] text-[30px] font-extrabold leading-[1.14] tracking-[-0.035em] text-ink md:text-[42px]">
                Try a Real Decision, <span className="text-primary">Right Here.</span>
              </h1>
              <p className="mt-4 max-w-[470px] text-[12.5px] leading-[1.85] text-muted">
                This is a live SAW matrix with three laptops and five criteria. The weights are
                fixed so the example stays consistent — the app unlocks them for your own
                decisions.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <a
                  href="#builder"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-[11.5px] font-semibold text-white shadow-[0_14px_30px_-16px_rgba(124,58,237,0.9)] transition-colors hover:bg-primary-deep"
                >
                  See the Demo
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
                {APK_URL ? (
                  <a
                    href={APK_URL}
                    download
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-4 py-2.5 text-[11.5px] font-semibold text-primary transition-colors hover:bg-[#fbf8ff]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Get the App
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-4 py-2.5 text-[11.5px] font-semibold text-muted/70">
                    <Download className="h-3.5 w-3.5" />
                    App Coming Soon
                  </span>
                )}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[420px] animate-pop-in">
              <div className="pointer-events-none absolute inset-6 rounded-full bg-[#ece0ff] blur-2xl" />
              <img
                src={chobbyHi}
                alt="Chobby waving hello"
                className="relative mx-auto h-[300px] w-auto animate-float-slow object-contain drop-shadow-[0_30px_50px_rgba(76,29,149,0.2)] md:h-[340px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── Builder ────────────────────────────────────────────── */}
      <section id="builder" className="scroll-mt-24 py-12 md:py-16">
        <div className="mx-auto w-full max-w-[1180px] px-6 md:px-8">
          <div className="text-center">
            <p className="text-[8.5px] font-bold uppercase tracking-[0.2em] text-primary">
              Interactive Decision Matrix
            </p>
            <h2 className="mt-2.5 text-[24px] font-extrabold leading-[1.2] tracking-[-0.025em] text-ink md:text-[30px]">
              See How the Scoring Works
            </h2>
            <p className="mx-auto mt-2.5 max-w-[520px] text-[10.5px] leading-[1.8] text-muted">
              Pick a candidate to inspect its breakdown. The weighting panel is read-only in this
              preview.
            </p>
          </div>

          <div className="mt-8 grid gap-4 lg:grid-cols-[300px_1fr]">
            {/* Weights (static) */}
            <div className="lg:sticky lg:top-[86px] lg:self-start">
              <div className="rounded-2xl border border-line bg-white p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[12.5px] font-bold text-ink">Criteria Weights</h3>
                  <span className="flex items-center gap-1 rounded-full bg-[#faf7fe] px-2 py-1 text-[8px] font-semibold text-muted">
                    <Lock className="h-2.5 w-2.5" />
                    Locked
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {criteria.map((criterion) => (
                    <div key={criterion.id}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-medium text-ink">{criterion.name}</span>
                        <span className="text-[9.5px] font-semibold text-primary">
                          {weights[criterion.id]}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#efe7f8]">
                        <div
                          className="h-1.5 rounded-full bg-primary transition-[width] duration-700"
                          style={{ width: `${weights[criterion.id] * 2}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setPromoOpen(true)}
                  className="group mt-4 flex w-full items-center justify-between rounded-lg bg-[#f6f0fe] px-2.5 py-2 text-left transition-colors hover:bg-[#efe4fe]"
                >
                  <span className="flex items-center gap-1 text-[9.5px] font-semibold text-primary">
                    <RotateCcw className="h-2.5 w-2.5" />
                    Want to change the priority?
                  </span>
                  <ArrowRight className="h-3 w-3 text-primary transition-transform group-hover:translate-x-0.5" />
                </button>

                <div className="mt-3 flex items-center justify-between rounded-lg bg-[#eafaf0] px-2.5 py-2">
                  <span className="flex items-center gap-1 text-[9px] font-medium text-[#15803d]">
                    <Check className="h-2.5 w-2.5" />
                    Weights balanced
                  </span>
                  <span className="text-[10px] font-bold text-[#15803d]">{total}%</span>
                </div>
              </div>
            </div>

            {/* Results */}
            <div className="space-y-4">
              <div className="rounded-2xl border border-line bg-white p-4 md:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-[12.5px] font-bold text-ink">
                      Choose Your Programming Laptop
                    </h3>
                    <p className="mt-0.5 text-[9.5px] text-muted">
                      {options.length} candidates · 5 criteria · SAW scoring
                    </p>
                  </div>
                  <span className="flex items-center gap-1.5 text-[9px] font-semibold text-[#15803d]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
                    SAW Engine Active
                  </span>
                </div>

                <div className="mt-4 space-y-2">
                  {ranked.map((option, index) => {
                    const isSelected = option.name === selectedOption.name
                    return (
                      <button
                        key={option.name}
                        type="button"
                        onClick={() => setSelected(option.name)}
                        className={cn(
                          'w-full rounded-xl border px-3.5 py-3 text-left transition-all duration-300',
                          isSelected
                            ? 'border-[#c4a9f7] bg-[#faf7ff] shadow-[0_12px_30px_-24px_rgba(76,29,149,0.7)]'
                            : 'border-line bg-white hover:bg-[#fdfbff]'
                        )}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={cn(
                              'flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[9px] font-bold',
                              index === 0 ? 'bg-primary text-white' : 'bg-[#f1ebfa] text-muted'
                            )}
                          >
                            {index + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-ink">
                              {option.name}
                              {index === 0 && (
                                <span className="inline-flex items-center gap-0.5 rounded-full bg-[#f1e7ff] px-1.5 py-0.5 text-[7.5px] font-bold uppercase tracking-wide text-primary">
                                  <Crown className="h-2 w-2" />
                                  Best match
                                </span>
                              )}
                            </p>
                            <p className="mt-0.5 text-[9px] text-muted">
                              {option.price} · {option.specs[0]}
                            </p>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-[14px] font-bold leading-none text-primary">
                              {option.score.toFixed(1)}
                            </p>
                            <p className="mt-0.5 text-[7.5px] uppercase tracking-wide text-muted">
                              / 100
                            </p>
                          </div>
                        </div>
                        <div className="mt-2 h-1.5 w-full rounded-full bg-[#efe7f8]">
                          <div
                            className="h-1.5 rounded-full bg-[#6d28d9] transition-[width] duration-500"
                            style={{ width: `${option.score}%` }}
                          />
                        </div>
                      </button>
                    )
                  })}
                </div>

                <p className="mt-3 flex items-start gap-1.5 text-[9px] leading-[1.7] text-muted/80">
                  <Info className="mt-[1px] h-2.5 w-2.5 shrink-0" />
                  Scores are weighted averages of each candidate's criterion scores.
                </p>
              </div>

              {/* Selected detail */}
              <div className="rounded-2xl border border-line bg-[#fbf8ff] p-4 md:p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">
                      Selected Candidate
                    </p>
                    <h3 className="mt-1 text-[14px] font-bold text-ink">{selectedOption.name}</h3>
                  </div>
                  <span className="rounded-md bg-white px-2 py-1 text-[9px] font-semibold text-primary">
                    {selectedOption.score.toFixed(1)} pts
                  </span>
                </div>

                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">
                      Specifications
                    </p>
                    <ul className="mt-1.5 space-y-1">
                      <li className="flex items-start gap-1.5 text-[10px] text-ink">
                        <Check className="mt-[2px] h-2.5 w-2.5 shrink-0 text-[#16a34a]" />
                        {selectedOption.price}
                      </li>
                      {selectedOption.specs.map((spec) => (
                        <li key={spec} className="flex items-start gap-1.5 text-[10px] text-ink">
                          <Check className="mt-[2px] h-2.5 w-2.5 shrink-0 text-[#16a34a]" />
                          {spec}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">
                      Criterion Breakdown
                    </p>
                    <div className="mt-1.5 space-y-1.5">
                      {criteria.map((criterion) => (
                        <div key={criterion.id}>
                          <div className="flex items-center justify-between text-[9px]">
                            <span className="text-muted">{criterion.name}</span>
                            <span className="font-semibold text-ink">
                              {selectedOption.scores[criterion.id]}/100
                              <span className="ml-1 font-normal text-muted/70">
                                ×{weights[criterion.id]}%
                              </span>
                            </span>
                          </div>
                          <div className="mt-0.5 h-1 w-full rounded-full bg-[#efe7f8]">
                            <div
                              className="h-1 rounded-full bg-[#a78bfa] transition-[width] duration-500"
                              style={{ width: `${selectedOption.scores[criterion.id]}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────────── */}
      <section className="pb-14 pt-2">
        <div className="mx-auto w-full max-w-[1180px] px-6 md:px-8">
          <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#7c3aed] via-[#6d28d9] to-[#5b21b6] px-6 py-9 md:px-9 md:py-11">
            <div className="pointer-events-none absolute -left-12 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />

            <div className="relative grid items-center gap-7 md:grid-cols-[1fr_auto]">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[8.5px] font-bold uppercase tracking-[0.14em] text-white">
                  <Sparkles className="h-2.5 w-2.5" />
                  Your Own Decision
                </span>
                <h2 className="mt-3 max-w-[460px] text-[26px] font-extrabold leading-[1.16] tracking-[-0.03em] text-white md:text-[32px]">
                  Unlock Your Own Weights in the App.
                </h2>
                <p className="mt-2.5 max-w-[440px] text-[11px] leading-[1.8] text-white/80">
                  The demo keeps one fixed scenario. In the MyChoice app you build your own matrix:
                  your criteria, your priorities, your alternatives.
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  {APK_URL ? (
                    <a
                      href={APK_URL}
                      download
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2.5 text-[10.5px] font-bold text-primary transition-colors hover:bg-white/90"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download the App
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/70 px-4 py-2.5 text-[10.5px] font-bold text-primary/70">
                      <Download className="h-3.5 w-3.5" />
                      App Coming Soon
                    </span>
                  )}
                  <Link
                    to="/features"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-4 py-2.5 text-[10.5px] font-semibold text-white transition-colors hover:bg-white/25"
                  >
                    See All Features
                  </Link>
                </div>
              </div>

              <div className="flex justify-start md:justify-end">
                <img
                  src={chobbyVerify}
                  alt="Chobby celebrating a decision"
                  className="h-[140px] w-auto animate-float-slow object-contain drop-shadow-[0_24px_40px_rgba(0,0,0,0.25)]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {promoOpen && <PromoDialog onClose={() => setPromoOpen(false)} />}

      <Footer />
    </div>
  )
}
