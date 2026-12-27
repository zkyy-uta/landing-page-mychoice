import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  BarChart3,
  Check,
  CheckCircle2,
  Compass,
  Eye,
  History,
  Info,
  Laptop,
  LayoutGrid,
  Lightbulb,
  Minus,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trophy,
} from 'lucide-react'
import { Navbar } from '@/components/navbar/Navbar'
import { Footer } from '@/components/footer/Footer'
import { SignupCta } from '@/components/cta/SignupCta'
import { ReviewWall } from '@/components/reviews/ReviewWall'
import chobbyChecklist from '@/assets/chobby-checklist.webp'
import chobbyCurious from '@/assets/chobby-curious.webp'
import chobbyHi from '@/assets/chobby-hi.webp'
import chobbyVerify from '@/assets/chobby-verify.webp'
import { cn } from '@/lib/utils'
import { trackEvent } from '@/lib/metrics'
import { CountUp } from '@/components/motion/CountUp'

const criteria = [
  { label: 'Price', weight: '35%', bar: 100 },
  { label: 'Performance', weight: '30%', bar: 86 },
  { label: 'RAM (16GB+)', weight: '20%', bar: 58 },
  { label: 'Battery Life', weight: '15%', bar: 44 },
]

const ranking = [
  {
    rank: '#1',
    name: 'MacBook Air M3 16GB',
    sub: 'Top benchmark per dollar & 18h battery',
    score: '92.4',
    best: true,
  },
  {
    rank: '#2',
    name: 'ThinkPad T14s Gen 4',
    sub: 'Exceptional keyboard, 14h battery',
    score: '84.1',
  },
  {
    rank: '#3',
    name: 'Dell XPS 13 Plus',
    sub: 'Vibrant display, slightly higher cost',
    score: '79.8',
  },
]

const problems = [
  {
    img: chobbyCurious,
    title: 'Too Many Choices',
    desc: 'Comparing multiple alternatives can make it difficult to identify the option that truly fits your needs, resulting in analysis paralysis.',
    tag: 'Option saturation',
  },
  {
    img: chobbyChecklist,
    title: 'Unclear Priorities',
    desc: "Not every factor matters equally, but determining which criteria deserve more importance isn't always easy without objective weighting.",
    tag: 'Subjective trade-offs',
  },
  {
    img: chobbyHi,
    title: 'Time-Consuming Research',
    desc: 'Collecting information from different sources and comparing alternatives manually takes immense time, effort, and spreadsheet juggling.',
    tag: 'Fragmented data',
  },
]

const suggestedCriteria = [
  { label: '1. Price ($800 – $1,400)', weight: 35, bar: 100 },
  { label: '2. Processor Performance (Geekbench)', weight: 30, bar: 86 },
  { label: '3. RAM Capacity (16GB min)', weight: 20, bar: 58 },
  { label: '4. Storage & Battery Life (512GB / 12h+)', weight: 15, bar: 44 },
]

const assistantTiles = [
  {
    img: chobbyCurious,
    title: 'AI-Assisted Criteria',
    desc: 'Get relevant criteria suggestions based on your decision category and personal needs.',
  },
  {
    img: chobbyChecklist,
    title: 'Personalized Priorities',
    desc: 'Adjust the importance of each criterion according to your personal preferences.',
  },
  {
    img: chobbyVerify,
    title: 'Structured Comparison',
    desc: 'Evaluate alternatives through a systematic and weighted decision-making process.',
  },
  {
    img: chobbyHi,
    title: 'Explainable Results',
    desc: 'Understand your rankings through clear comparisons and AI-assisted explanations.',
  },
]

const features = [
  {
    icon: Lightbulb,
    title: 'AI Criteria Suggestions',
    desc: 'Get AI-assisted criteria recommendations based on your decision category and personal needs.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Weighted Criteria',
    desc: 'Assign importance levels to each criterion based on your personal priorities, with a total weight of 100%.',
  },
  {
    icon: ArrowUpDown,
    title: 'Alternative Comparison',
    desc: 'Compare multiple alternatives side by side using structured criteria and evaluation results.',
  },
  {
    icon: BarChart3,
    title: 'Smart Decision Ranking',
    desc: 'Discover ranked alternatives calculated using the Simple Additive Weighting (SAW) method.',
  },
  {
    icon: RefreshCw,
    title: 'What-If Simulation',
    desc: 'Experiment with different criteria weights and explore how your decision ranking changes dynamically.',
  },
  {
    icon: History,
    title: 'Decision History',
    desc: 'Review previous decisions and revisit your saved decision results with full rationale intact.',
  },
]

type OptionRow = { k: string; v: string; highlight?: boolean }

type Option = {
  name: string
  sub: string
  score: string
  rows: OptionRow[]
  note: string
  best: boolean
  focus?: string
}

const options: Option[] = [
  {
    name: 'MacBook Air M3',
    sub: 'Apple Silicon 16GB',
    score: '92.4',
    rows: [
      { k: 'Price', v: '$1,199' },
      { k: 'Performance', v: '9.6 / 10' },
      { k: 'RAM Capacity', v: '16 GB Unified' },
      { k: 'Battery Life', v: '18 Hours' },
    ],
    note: 'Optimal trade-off for speed & battery',
    best: true,
  },
  {
    name: 'ThinkPad T14s',
    sub: 'Intel Core i7 16GB',
    score: '84.1',
    rows: [
      { k: 'Price', v: '$999 (Lowest)', highlight: true },
      { k: 'Performance', v: '8.8 / 10' },
      { k: 'RAM Capacity', v: '16 GB DDR5' },
      { k: 'Battery Life', v: '14 Hours' },
    ],
    note: 'Great price, slightly lower battery',
    best: false,
    focus: 'Value Focus',
  },
  {
    name: 'Dell XPS 13 Plus',
    sub: 'Intel Core i7 OLED',
    score: '79.8',
    rows: [
      { k: 'Price', v: '$1,349' },
      { k: 'Performance', v: '9.1 / 10' },
      { k: 'RAM Capacity', v: '16 GB LPDDR5' },
      { k: 'Battery Life', v: '11 Hours' },
    ],
    note: 'Highest display score, higher cost',
    best: false,
    focus: 'Design Focus',
  },
]

/* ─── Interactive cockpit views ──────────────────────────────── */
type CockpitView = 'analysis' | 'comparison' | 'whatif'

const cockpitTabs: { id: CockpitView; label: string; icon: typeof BarChart3 }[] = [
  { id: 'comparison', label: 'View Comparison', icon: Eye },
  { id: 'whatif', label: 'What-If Simulation', icon: SlidersHorizontal },
  { id: 'analysis', label: 'View Analysis', icon: BarChart3 },
]

const comparisonRows = [
  { label: 'Price', values: ['$1,199', '$999', '$1,349'], best: 1 },
  { label: 'Performance', values: ['9.6 / 10', '8.8 / 10', '9.1 / 10'], best: 0 },
  { label: 'RAM Capacity', values: ['16 GB Unified', '16 GB DDR5', '16 GB LPDDR5'], best: -1 },
  { label: 'Battery Life', values: ['18 Hours', '14 Hours', '11 Hours'], best: 0 },
]

const whatIfCriteria = [
  { id: 'price', label: 'Price', type: 'cost' as const, weight: 35 },
  { id: 'performance', label: 'Performance', type: 'benefit' as const, weight: 30 },
  { id: 'ram', label: 'RAM', type: 'benefit' as const, weight: 20 },
  { id: 'battery', label: 'Battery Life', type: 'benefit' as const, weight: 15 },
]

const whatIfValues: Record<string, Record<string, number>> = {
  'MacBook Air M3': { price: 1199, performance: 9.6, ram: 16, battery: 18 },
  'ThinkPad T14s': { price: 999, performance: 8.8, ram: 16, battery: 14 },
  'Dell XPS 13 Plus': { price: 1349, performance: 9.1, ram: 16, battery: 11 },
}

const baseOrder = options.map((opt) => opt.name)

const defaultWhatIf = whatIfCriteria.reduce<Record<string, number>>((acc, item) => {
  acc[item.id] = item.weight
  return acc
}, {})

export function Home() {
  const navigate = useNavigate()
  const [view, setView] = useState<CockpitView>('analysis')
  const [simWeights, setSimWeights] = useState<Record<string, number>>(defaultWhatIf)

  // Recalculate the ranking with the simulated weights. Nothing is saved.
  const simRanking = useMemo(() => {
    const total = whatIfCriteria.reduce((sum, item) => sum + (simWeights[item.id] ?? 0), 0) || 1
    const ranges: Record<string, { min: number; max: number }> = {}
    whatIfCriteria.forEach((item) => {
      const values = baseOrder.map((name) => whatIfValues[name][item.id])
      ranges[item.id] = { min: Math.min(...values), max: Math.max(...values) }
    })
    return baseOrder
      .map((name) => {
        const score =
          whatIfCriteria.reduce((sum, item) => {
            const value = whatIfValues[name][item.id]
            const { min, max } = ranges[item.id]
            const norm = item.type === 'cost' ? min / value : value / max
            return sum + norm * (simWeights[item.id] ?? 0)
          }, 0) / total
        return {
          name,
          score: score * 100,
          sub: options.find((opt) => opt.name === name)?.sub ?? '',
        }
      })
      .sort((a, b) => b.score - a.score)
  }, [simWeights])

  const topSimCriterion = whatIfCriteria
    .slice()
    .sort((a, b) => (simWeights[b.id] ?? 0) - (simWeights[a.id] ?? 0))[0]

  return (
    <div className="text-ink antialiased">
      <Navbar />

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden px-6 pb-20 pt-14 md:px-8 md:pb-24 md:pt-28">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-[#efe4ff] opacity-70 blur-[110px]" />
        <div className="pointer-events-none absolute -left-32 top-24 h-[360px] w-[360px] rounded-full bg-[#f1e8ff] opacity-60 blur-[100px]" />

        <div className="relative mx-auto grid w-full max-w-[1180px] grid-cols-1 items-start gap-14 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] lg:gap-10">
          {/* Left copy */}
          <div className="max-w-[440px]">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-primary">
              <Compass className="h-3 w-3" />
              AI-Powered Decision Support
            </span>

            <h1 className="mt-6 text-[34px] font-extrabold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[44px] lg:text-[56px]">
              <span className="block">Make</span>
              <span className="block text-primary">Better Decisions,</span>
              <span className="block">With Confidence.</span>
            </h1>

            <p className="mt-6 max-w-[400px] text-[15px] leading-[1.75] text-muted">
              Stop overthinking your options. MyChoice helps you compare alternatives, prioritize
              what matters, and find the right choice based on your personal needs.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                onClick={() => {
                  void trackEvent('hero_try_click', { label: 'Try MyChoice' })
                  navigate('/explore')
                }}
                className="btn-interactive group inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/25 hover:bg-primary-deep hover:shadow-xl hover:shadow-primary/35"
              >
                Try MyChoice
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
              <Link
                to="/features"
                className="btn-interactive inline-flex items-center gap-2 rounded-xl border border-line bg-white px-6 py-3 text-sm font-semibold text-ink hover:border-primary-tint hover:bg-primary-soft/40"
              >
                Explore Features
              </Link>
            </div>

          </div>

          {/* Right: comparison preview */}
          <div className="relative mx-auto w-full max-w-[520px] lg:ml-auto">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 left-5 z-10 hidden items-center gap-1.5 rounded-xl border border-white/70 bg-white/80 px-3 py-2 text-[9px] font-semibold text-primary shadow-[0_14px_32px_-20px_rgba(76,29,149,0.5)] backdrop-blur-xl motion-safe:animate-float-sm lg:inline-flex"
            >
              <BarChart3 className="h-3 w-3" />
              Weighted Ranking
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-6 right-8 z-10 hidden items-center gap-1.5 rounded-xl border border-white/70 bg-white/80 px-3 py-2 text-[9px] font-semibold text-[#15803d] shadow-[0_14px_32px_-20px_rgba(76,29,149,0.5)] backdrop-blur-xl motion-safe:animate-float-slower lg:inline-flex"
              style={{ animationDelay: '1.2s' }}
            >
              <CheckCircle2 className="h-3 w-3" />
              Best Match Found
            </span>
            <div className="motion-safe:animate-float-slow">
            <div className="rounded-[22px] border border-white/70 bg-white/70 p-5 shadow-[0_24px_60px_-32px_rgba(76,29,149,0.35)] backdrop-blur-xl">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-primary-soft px-2.5 py-1 text-[9px] font-semibold text-primary">
                  Technology
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#e9f9ee] px-2.5 py-1 text-[9px] font-semibold text-[#16a34a]">
                  <Check className="h-2.5 w-2.5" />
                  SAW Evaluated
                </span>
              </div>

              <h2 className="mt-3 text-[18px] font-bold leading-snug tracking-[-0.01em] text-ink">
                Choose Your Programming Laptop
              </h2>

              <p className="mt-4 text-[8.5px] font-bold uppercase tracking-[0.14em] text-muted/80">
                Criteria &amp; Importance Weights
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {criteria.map((c) => (
                  <div
                    key={c.label}
                    className="rounded-lg border border-[#f1eafc] bg-[#fbf8fe] px-2 py-1.5"
                  >
                    <p className="truncate text-[8.5px] text-muted">{c.label}</p>
                    <p className="mt-1 text-[11px] font-bold text-ink">{c.weight}</p>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-[8.5px] font-bold uppercase tracking-[0.14em] text-muted/80">
                Ranking Analysis (SAW Score)
              </p>
              <div className="mt-2 space-y-2">
                {ranking.map((item) => (
                  <div
                    key={item.rank}
                    className={cn(
                      'flex items-center gap-2.5 rounded-xl border px-2.5 py-2',
                      item.best ? 'border-primary-tint bg-[#faf6ff]' : 'border-line bg-white'
                    )}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[9px] font-bold text-primary">
                      {item.rank}
                    </span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-white text-primary">
                      <Laptop className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-[11.5px] font-bold text-ink">{item.name}</p>
                        {item.best && (
                          <span className="shrink-0 rounded bg-primary-soft px-1.5 py-[1px] text-[7.5px] font-bold text-primary">
                            Best Match
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[8.5px] text-muted">{item.sub}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5 pl-1">
                      <div className="text-right leading-none">
                        <CountUp value={Number(item.score)} decimals={1} className="text-[17px] font-bold tabular-nums text-ink" />
                        <span className="ml-0.5 text-[8px] text-muted/70">/ 100</span>
                      </div>
                      {item.best && (
                        <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#16a34a] text-white">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                      )}
                    </div>
                  </div>
                ))}
                            </div>
            </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Cognitive overload ───────────────────────────────── */}
      <section className="px-6 py-20 md:px-8 md:py-24">
        <div className="mx-auto w-full max-w-[1180px]">
          <div className="mx-auto max-w-[660px] text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
              Cognitive Overload
            </p>
            <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.025em] text-ink md:text-[32px]">
              Choosing Isn't Always Easy.
            </h2>
            <p className="mx-auto mt-3 max-w-[540px] text-[13.5px] leading-relaxed text-muted">
              With so many options available, making the right decision can become overwhelming.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {problems.map((p, index) => (
              <div
                key={p.title}
                className="glass-card glass-hover group flex flex-col p-6"
              >
                <div
                  className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f6efff] to-white ring-1 ring-[#f1eafc] motion-safe:animate-float-sm"
                  style={{ animationDelay: `${index * 0.6}s` }}
                >
                  <img
                    src={p.img}
                    alt=""
                    className="h-14 w-14 object-contain transition-transform duration-300 group-hover:scale-110"
                  />
                </div>
                <h3 className="mt-5 text-[18px] font-bold leading-snug tracking-[-0.015em] text-ink">
                  {p.title}
                </h3>
                <p className="mt-2.5 flex-1 text-[12.5px] leading-[1.75] text-muted">{p.desc}</p>
                <div className="mt-8 flex items-center gap-1.5 text-[9.5px] font-semibold text-primary/80">
                  <span className="h-1 w-1 rounded-full bg-primary/60" />
                  <span>{p.tag}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Solution ─────────────────────────────────────────── */}
      <section className="px-6 pb-20 md:px-8 md:pb-24">
        <div className="mx-auto grid w-full max-w-[1180px] items-start gap-10 lg:grid-cols-[1fr_1.05fr]">
          {/* Setup mock */}
          <div className="glass-card p-5 md:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[8.5px] font-bold uppercase tracking-[0.16em] text-muted/80">
                  Step 01 / Setup
                </p>
                <h3 className="mt-1 text-[19px] font-bold tracking-[-0.02em] text-ink">
                  Create Your Decision
                </h3>
              </div>
              <span className="mt-2 shrink-0 rounded-full bg-[#faf7fe] px-2.5 py-1 text-[9px] font-medium text-muted">
                Technology Category
              </span>
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-xl border border-line bg-[#fbf9fd] px-3 py-2.5">
              <Search className="h-3.5 w-3.5 shrink-0 text-muted/70" />
              <div>
                <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted/70">
                  Decision Scope
                </p>
                <p className="mt-0.5 text-[11.5px] font-medium text-ink">
                  "Find the best laptop for programming"
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[12.5px] font-semibold text-ink">
                <Lightbulb className="h-3.5 w-3.5 text-primary" />
                AI Suggested Criteria
              </span>
              <span className="rounded-full bg-primary-soft px-2 py-1 text-[8.5px] font-semibold text-primary">
                Auto-Calibrated
              </span>
            </div>

            <div className="mt-3 space-y-2">
              {suggestedCriteria.map((c) => (
                <div key={c.label} className="rounded-lg border border-[#f1eafc] bg-white px-3 py-2">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[10.5px] font-medium text-ink">{c.label}</span>
                    <span className="shrink-0 text-[9px] font-semibold text-muted">
                      Weight: <span className="text-primary">{c.weight}%</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-[3px] w-full overflow-hidden rounded-full bg-[#f1eafc]">
                    <div
                      className="h-[3px] rounded-full bg-primary"
                      style={{ width: `${c.bar}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#d9f0e2] bg-[#f2fbf5] px-3 py-2">
              <span className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#15803d]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Total Weight: 100% Validated
              </span>
              <span className="shrink-0 rounded-full border border-line bg-white px-3 py-1 text-[9px] font-semibold text-ink">
                SAW Ready
              </span>
            </div>
          </div>

          {/* Copy + tiles */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
              The MyChoice Solution
            </p>
            <h2 className="mt-3 text-[30px] font-extrabold leading-[1.15] tracking-[-0.03em] text-ink md:text-[36px]">
              Your Personal Decision Assistant.
            </h2>
            <p className="mt-4 max-w-[440px] text-[13px] leading-[1.75] text-muted">
              MyChoice combines AI-assisted suggestions with structured decision analysis, helping
              you evaluate alternatives based on what matters most to you.
            </p>

            <div className="mt-7 grid gap-3.5 sm:grid-cols-2">
              {assistantTiles.map((tile, index) => (
                <div
                  key={tile.title}
                  className="glass-chip group rounded-xl p-4 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/85 hover:shadow-[0_18px_40px_-30px_rgba(76,29,149,0.45)]"
                >
                  <span
                    className="inline-flex motion-safe:animate-float-sm"
                    style={{ animationDelay: `${index * 0.4}s` }}
                  >
                    <img
                      src={tile.img}
                      alt=""
                      className="h-10 w-10 rounded-lg bg-white object-contain p-0.5 shadow-[0_1px_2px_rgba(60,20,120,0.06)] transition-transform duration-300 group-hover:scale-110"
                    />
                  </span>
                  <h3 className="mt-3 text-[13px] font-bold text-ink">{tile.title}</h3>
                  <p className="mt-1.5 text-[10.5px] leading-[1.7] text-muted">{tile.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Steps ────────────────────────────────────────────── */}
      <section className="border-y border-white/60 bg-white/25 px-6 py-20 md:px-8 md:py-24">
        <div className="mx-auto w-full max-w-[1180px]">
          <div className="mx-auto max-w-[660px] text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
              Step-by-Step Guidance
            </p>
            <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.025em] text-ink md:text-[32px]">
              Simple Steps to Your Best Choice.
            </h2>
            <p className="mx-auto mt-3 max-w-[520px] text-[13px] leading-relaxed text-muted">
              From defining your needs to understanding your results, MyChoice makes every step
              easier.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {/* 01 */}
            <div className="glass-card glass-hover group flex flex-col p-5">
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-primary-soft text-[10.5px] font-bold text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
                  01
                </span>
                <Compass className="h-4 w-4 text-muted/40 transition-colors duration-300 group-hover:text-primary" />
              </div>
              <h3 className="mt-4 text-[14px] font-bold text-ink">Create Your Decision</h3>
              <p className="mt-1.5 text-[11px] leading-[1.7] text-muted">
                Choose a category and describe what you need to decide.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-1.5">
                <span className="rounded-md bg-primary px-2 py-1.5 text-center text-[9.5px] font-semibold text-white">
                  Laptop
                </span>
                <span className="rounded-md bg-[#faf7fe] px-2 py-1.5 text-center text-[9.5px] font-medium text-muted ring-1 ring-line">
                  Internship
                </span>
                <span className="rounded-md bg-[#faf7fe] px-2 py-1.5 text-center text-[9.5px] font-medium text-muted ring-1 ring-line">
                  Course
                </span>
                <span className="rounded-md bg-[#faf7fe] px-2 py-1.5 text-center text-[9.5px] font-medium text-muted ring-1 ring-line">
                  Phone
                </span>
              </div>
            </div>

            {/* 02 */}
            <div className="glass-card glass-hover group flex flex-col p-5">
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-primary-soft text-[10.5px] font-bold text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
                  02
                </span>
                <SlidersHorizontal className="h-4 w-4 text-muted/40 transition-colors duration-300 group-hover:text-primary" />
              </div>
              <h3 className="mt-4 text-[14px] font-bold text-ink">Set Your Criteria</h3>
              <p className="mt-1.5 text-[11px] leading-[1.7] text-muted">
                Review AI-generated criteria suggestions and customize your priorities.
              </p>
              <div className="mt-4">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-medium text-muted">Importance Weight</span>
                  <span className="text-[8.5px] font-bold text-primary">100% Total</span>
                </div>
                <div className="mt-1.5 h-[3px] w-full overflow-hidden rounded-full bg-[#f1eafc]">
                  <div className="h-[3px] w-full rounded-full bg-primary" />
                </div>
                <p className="mt-1.5 text-[8px] text-muted/70">
                  Price (35%) · Perf (30%) · Battery (35%)
                </p>
              </div>
            </div>

            {/* 03 */}
            <div className="glass-card glass-hover group flex flex-col p-5">
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-primary-soft text-[10.5px] font-bold text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
                  03
                </span>
                <LayoutGrid className="h-4 w-4 text-muted/40 transition-colors duration-300 group-hover:text-primary" />
              </div>
              <h3 className="mt-4 text-[14px] font-bold text-ink">Compare Alternatives</h3>
              <p className="mt-1.5 text-[11px] leading-[1.7] text-muted">
                Add your options and evaluate them using your selected criteria.
              </p>
              <table className="mt-4 w-full text-left">
                <thead>
                  <tr className="text-[8px] uppercase tracking-wide text-muted/60">
                    <th className="pb-1 font-medium">Option</th>
                    <th className="pb-1 font-medium">Spec</th>
                    <th className="pb-1 text-right font-medium">Val</th>
                  </tr>
                </thead>
                <tbody className="text-[9.5px] text-ink">
                  <tr>
                    <td className="py-[3px] font-medium">MacBook</td>
                    <td className="py-[3px] text-muted">M3</td>
                    <td className="py-[3px] text-right font-semibold text-primary">$1.1k</td>
                  </tr>
                  <tr>
                    <td className="py-[3px] font-medium">ThinkPad</td>
                    <td className="py-[3px] text-muted">i7</td>
                    <td className="py-[3px] text-right font-semibold text-ink">$999</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* 04 */}
            <div className="glass-card glass-hover group flex flex-col p-5">
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-primary-soft text-[10.5px] font-bold text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
                  04
                </span>
                <Trophy className="h-4 w-4 text-muted/40 transition-colors duration-300 group-hover:text-primary" />
              </div>
              <h3 className="mt-4 text-[14px] font-bold text-ink">Get Your Best Match</h3>
              <p className="mt-1.5 text-[11px] leading-[1.7] text-muted">
                Explore ranked results, understand the analysis, and make your final choice.
              </p>
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-[#faf7fe] px-2.5 py-2 ring-1 ring-line">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[8px] font-bold text-white">
                  1
                </span>
                <span className="text-[10px] font-semibold text-ink">MacBook Air</span>
                <span className="ml-auto text-[10px] font-bold text-primary">92.4</span>
                <Check className="h-3 w-3 shrink-0 text-[#16a34a]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────── */}
      <section className="px-6 py-20 md:px-8 md:py-24">
        <div className="mx-auto w-full max-w-[1180px]">
          <div className="mx-auto max-w-[660px] text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
              Powerful Features
            </p>
            <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.025em] text-ink md:text-[32px]">
              Everything You Need to Decide Smarter.
            </h2>
            <p className="mx-auto mt-3 max-w-[520px] text-[13px] leading-relaxed text-muted">
              Explore the tools that make your decision-making process more organized, personalized,
              and insightful.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="glass-card glass-hover group p-6">
                <div className="icon-tile h-9 w-9 group-hover:bg-primary-tint">
                  <f.icon className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
                </div>
                <h3 className="mt-4 text-[14px] font-bold text-ink">{f.title}</h3>
                <p className="mt-1.5 text-[11px] leading-[1.75] text-muted">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Interactive interface ────────────────────────────── */}
      <section className="px-6 py-20 md:px-8 md:py-24">
        <div className="mx-auto w-full max-w-[1180px]">
          <div className="mx-auto max-w-[660px] text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
              Interactive Interface
            </p>
            <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.025em] text-ink md:text-[32px]">
              See MyChoice in Action.
            </h2>
            <p className="mx-auto mt-3 max-w-[520px] text-[13px] leading-relaxed text-muted">
              An intuitive interface designed to make complex decisions easier to understand.
            </p>
          </div>

          <div className="mt-9 rounded-2xl border border-white/70 bg-white/65 p-4 shadow-[0_20px_60px_-40px_rgba(76,29,149,0.45)] backdrop-blur-2xl md:p-5">
            <div className="flex flex-col gap-3 border-b border-[#f3edfb] pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#f87171]" />
                  <span className="h-2 w-2 rounded-full bg-[#fbbf24]" />
                  <span className="h-2 w-2 rounded-full bg-[#34d399]" />
                </div>
                <div>
                  <p className="text-[11.5px] font-bold text-ink">
                    Decision: Choose Your Programming Laptop
                  </p>
                  <p className="mt-0.5 text-[8.5px] text-muted/70">
                    SAW Calculation Complete • 3 Alternatives Analyzed
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {cockpitTabs.map((tab) => {
                  const Icon = tab.icon
                  const active = view === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setView(tab.id)}
                      className={cn(
                        'btn-interactive inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[9.5px] font-semibold transition-colors',
                        active
                          ? 'bg-primary text-white shadow-md shadow-primary/25 hover:bg-primary-deep'
                          : 'glass-chip text-muted hover:bg-white hover:text-primary'
                      )}
                    >
                      <Icon className="h-2.5 w-2.5" />
                      {tab.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div key={view} className="mt-6 motion-safe:animate-pop-in">
              {view === 'comparison' && (
                <div className="overflow-x-auto rounded-xl border border-white/70 bg-white/60 backdrop-blur-md">
                  <table className="w-full min-w-[620px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-white/70">
                        <th className="px-4 py-3 text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                          Criteria
                        </th>
                        {options.map((opt) => (
                          <th key={opt.name} className="px-4 py-3">
                            <span className="block text-[11.5px] font-bold text-ink">{opt.name}</span>
                            <span className="block text-[8.5px] font-normal text-muted">{opt.sub}</span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {comparisonRows.map((row) => (
                        <tr key={row.label} className="border-b border-white/60">
                          <td className="px-4 py-2.5 text-[9.5px] font-semibold text-muted">{row.label}</td>
                          {row.values.map((value, index) => (
                            <td
                              key={index}
                              className={cn(
                                'px-4 py-2.5 text-[10px] font-semibold',
                                index === row.best ? 'text-[#15803d]' : 'text-ink'
                              )}
                            >
                              {value}
                              {index === row.best && (
                                <span className="ml-1.5 rounded bg-[#e9f9ee] px-1 py-0.5 text-[7.5px] font-bold uppercase text-[#15803d]">
                                  Best
                                </span>
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                      <tr>
                        <td className="px-4 py-3 text-[9.5px] font-semibold text-muted">SAW Score</td>
                        {options.map((opt) => (
                          <td key={opt.name} className="px-4 py-3">
                            <span className="text-[15px] font-extrabold tabular-nums text-primary">
                              {opt.score}
                            </span>
                            <span className="ml-1 text-[8px] text-muted">/ 100</span>
                            {opt.best && (
                              <span className="ml-2 inline-flex items-center gap-0.5 rounded-full bg-primary-soft px-1.5 py-0.5 text-[7.5px] font-bold text-primary">
                                <Trophy className="h-2 w-2" />
                                Best Match
                              </span>
                            )}
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {view === 'whatif' && (
                <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
                  <div className="rounded-xl border border-white/70 bg-white/60 p-4 backdrop-blur-md">
                    <div className="flex items-center justify-between gap-2">
                      <p className="flex items-center gap-1.5 text-[10px] font-bold text-ink">
                        <SlidersHorizontal className="h-3 w-3 text-primary" />
                        Adjust Weights
                      </p>
                      <button
                        type="button"
                        onClick={() => setSimWeights(defaultWhatIf)}
                        className="inline-flex items-center gap-1 rounded-full border border-white/70 bg-white/70 px-2 py-1 text-[8.5px] font-semibold text-muted transition-colors hover:text-primary"
                      >
                        <RotateCcw className="h-2.5 w-2.5" />
                        Reset
                      </button>
                    </div>
                    <div className="mt-3 space-y-3">
                      {whatIfCriteria.map((item) => (
                        <label key={item.id} className="block">
                          <span className="flex items-center justify-between text-[9.5px] font-medium text-muted">
                            <span>{item.label}</span>
                            <span className="font-bold tabular-nums text-primary">
                              {simWeights[item.id] ?? 0}%
                            </span>
                          </span>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            step={5}
                            value={simWeights[item.id] ?? 0}
                            aria-label={`${item.label} weight`}
                            onChange={(event) =>
                              setSimWeights((prev) => ({
                                ...prev,
                                [item.id]: Number(event.target.value),
                              }))
                            }
                            className="mt-1.5 w-full cursor-pointer accent-[#7652CB]"
                          />
                        </label>
                      ))}
                    </div>
                    <p className="mt-3 text-[8.5px] leading-[1.6] text-muted/80">
                      The simulation normalises your weights and recalculates the ranking. It does
                      not change the saved decision.
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/70 bg-white/60 p-4 backdrop-blur-md">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-bold text-ink">Simulated Ranking</p>
                      <span className="rounded-full bg-[#f3ecfe] px-2 py-0.5 text-[8px] font-semibold text-primary">
                        Live preview
                      </span>
                    </div>
                    <ol className="mt-3 space-y-2">
                      {simRanking.map((item, index) => {
                        const movement = baseOrder.indexOf(item.name) - index
                        return (
                          <li
                            key={item.name}
                            className={cn(
                              'rounded-xl border px-3 py-2.5',
                              index === 0
                                ? 'border-primary-tint bg-white/85'
                                : 'border-white/70 bg-white/55'
                            )}
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={cn(
                                  'flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[8.5px] font-bold',
                                  index === 0 ? 'bg-primary text-white' : 'bg-[#f1ebfa] text-muted'
                                )}
                              >
                                {index + 1}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[10.5px] font-semibold text-ink">
                                  {item.name}
                                </p>
                                <p className="truncate text-[8.5px] text-muted">{item.sub}</p>
                              </div>
                              <span
                                className={cn(
                                  'flex shrink-0 items-center gap-0.5 text-[8.5px] font-semibold',
                                  movement > 0
                                    ? 'text-[#15803d]'
                                    : movement < 0
                                      ? 'text-[#b91c1c]'
                                      : 'text-muted/70'
                                )}
                              >
                                {movement > 0 ? (
                                  <ArrowUp className="h-2.5 w-2.5" />
                                ) : movement < 0 ? (
                                  <ArrowDown className="h-2.5 w-2.5" />
                                ) : (
                                  <Minus className="h-2.5 w-2.5" />
                                )}
                                {movement === 0 ? 'Same' : Math.abs(movement)}
                              </span>
                              <span className="w-[52px] shrink-0 text-right text-[13px] font-bold tabular-nums text-primary">
                                {item.score.toFixed(1)}
                                <span className="text-[8px] font-medium text-muted"> /100</span>
                              </span>
                            </div>
                            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#f1ebfa]">
                              <div
                                className={cn(
                                  'h-1.5 rounded-full transition-[width] duration-300',
                                  index === 0 ? 'bg-primary' : 'bg-[#b18cf0]'
                                )}
                                style={{ width: `${item.score}%` }}
                              />
                            </div>
                          </li>
                        )
                      })}
                    </ol>
                    <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-[#f6efff] px-2.5 py-2 text-[8.5px] leading-[1.6] text-muted">
                      <Lightbulb className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
                      Chobby: {simRanking[0].name} leads with these weights. {topSimCriterion.label}{' '}
                      has the largest share at {simWeights[topSimCriterion.id] ?? 0}%.
                    </p>
                  </div>
                </div>
              )}

              {view === 'analysis' && (
            <div className="grid gap-4 md:grid-cols-3">
              {options.map((opt, i) => (
                <div
                  key={opt.name}
                  className={cn(
                    'relative flex flex-col rounded-xl bg-white p-4 pt-5',
                    opt.best ? 'border-2 border-primary' : 'border border-line'
                  )}
                >
                  {opt.best ? (
                    <span className="absolute -top-[11px] left-1/2 inline-flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-primary px-2.5 py-1 text-[7.5px] font-bold uppercase tracking-[0.08em] text-white">
                      <Trophy className="h-2.5 w-2.5" />
                      Rank #1 Best Match
                    </span>
                  ) : (
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[9px] font-bold text-primary">Rank #{i + 1}</span>
                      <span className="text-[8px] text-muted/70">{opt.focus}</span>
                    </div>
                  )}

                  <div className={cn('text-center', !opt.best && 'mt-1')}>
                    <h3 className="text-[13.5px] font-bold text-ink">{opt.name}</h3>
                    <p className="mt-0.5 text-[9px] text-muted">{opt.sub}</p>
                    <div className="mt-2 flex items-baseline justify-center gap-1">
                      <CountUp
                        value={Number(opt.score)}
                        decimals={1}
                        delay={i * 120}
                        className="text-[26px] font-extrabold leading-none tracking-[-0.02em] tabular-nums text-primary"
                      />
                      <span className="text-[8.5px] text-muted">SAW Score</span>
                    </div>
                  </div>

                  <div className="mt-4">
                    {opt.rows.map((row) => (
                      <div
                        key={row.k}
                        className="flex items-center justify-between border-t border-[#f5effc] py-[7px] text-[9.5px]"
                      >
                        <span className="text-muted">{row.k}</span>
                        <span
                          className={cn(
                            'font-semibold',
                            row.highlight ? 'text-[#15803d]' : 'text-ink'
                          )}
                        >
                          {row.v}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div
                    className={cn(
                      'mt-auto flex items-center gap-1.5 rounded-lg px-2 py-2 text-[8.5px] font-medium leading-snug',
                      opt.best ? 'bg-[#f1fbf4] text-[#15803d]' : 'bg-[#f8f4fd] text-muted'
                    )}
                  >
                    {opt.best ? (
                      <CheckCircle2 className="h-3 w-3 shrink-0" />
                    ) : (
                      <Info className="h-3 w-3 shrink-0" />
                    )}
                    {opt.note}
                  </div>
                </div>
              ))}
            </div>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* ── Reviews ──────────────────────────────────────────── */}
      <ReviewWall />

      {/* ── Signup CTA ───────────────────────────────────────── */}
      <SignupCta />

      <Footer />
    </div>
  )
}
