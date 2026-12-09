import { Link } from 'react-router-dom'
import { ArrowRight, Download, LockKeyhole, ShieldCheck, Smartphone } from 'lucide-react'
import { Navbar } from '@/components/navbar/Navbar'
import { Footer } from '@/components/footer/Footer'
import chobbyChecklist from '@/assets/chobby-checklist.webp'
import chobbyCurious from '@/assets/chobby-curious.webp'
import { APK_URL } from '@/lib/links'

export function Login() {
  return (
    <div className="bg-white">
      <Navbar />

      <section className="relative overflow-hidden bg-gradient-to-b from-[#f6f0fe] via-[#faf6ff] to-white px-6 pb-16 pt-12 md:px-8 md:pb-24 md:pt-16">
        <div className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] animate-glow-pulse rounded-full bg-[#ece0ff] blur-[110px]" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-[320px] w-[320px] rounded-full bg-[#f3ecfe] blur-[100px]" />

        <div className="relative mx-auto w-full max-w-[920px]">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-primary">
              <LockKeyhole className="h-3 w-3" />
              Sign in
            </span>
            <h1 className="mx-auto mt-4 max-w-[620px] text-[30px] font-extrabold leading-[1.14] tracking-[-0.035em] text-ink md:text-[42px]">
              Choose How You Want to Sign In.
            </h1>
            <p className="mx-auto mt-3 max-w-[520px] text-[12.5px] leading-[1.8] text-muted">
              The website account is for the MyChoice admin team only. If you are a MyChoice user,
              your account lives in the mobile app.
            </p>
          </div>

          <div className="mt-9 grid gap-4 md:grid-cols-2">
            {/* Admin */}
            <div className="animate-pop-in rounded-3xl border border-line bg-white p-5 shadow-[0_26px_70px_-52px_rgba(76,29,149,0.6)] md:p-6">
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <span className="rounded-full bg-[#faf7fe] px-2.5 py-1 text-[8.5px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Admin only
                </span>
              </div>
              <h2 className="mt-4 text-[17px] font-bold tracking-[-0.01em] text-ink">
                Admin Console Login
              </h2>
              <p className="mt-2 text-[11px] leading-[1.8] text-muted">
                For the MyChoice team. Manage users, the catalogue, reports and feedback from one
                dashboard.
              </p>
              <Link
                to="/admin/login"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-[12px] font-semibold text-white shadow-md shadow-primary/25 transition-colors hover:bg-primary-deep"
              >
                Continue as Admin
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <p className="mt-3 text-center text-[9px] text-muted/70">
                You need an admin account to enter.
              </p>
            </div>

            {/* App user */}
            <div className="relative animate-pop-in overflow-hidden rounded-3xl border border-[#e7d9fb] bg-gradient-to-br from-[#faf6ff] to-[#f3ecfe] p-5 md:p-6">
              <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/60 blur-2xl" />
              <div className="relative flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-primary">
                  <Smartphone className="h-4 w-4" />
                </span>
                <img
                  src={chobbyChecklist}
                  alt=""
                  className="h-12 w-12 animate-float-slow rounded-full object-contain"
                />
              </div>
              <h2 className="relative mt-4 text-[17px] font-bold tracking-[-0.01em] text-ink">
                MyChoice App User
              </h2>
              <p className="relative mt-2 text-[11px] leading-[1.8] text-muted">
                User accounts, decisions and history are in the Android app. Download MyChoice and
                sign in there with your user account.
              </p>
              {APK_URL ? (
                <a
                  href={APK_URL}
                  download
                  className="relative mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2b1b3d] py-2.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#3b2653]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download the App (APK)
                </a>
              ) : (
                <span className="relative mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2b1b3d]/45 py-2.5 text-[12px] font-semibold text-white">
                  <Download className="h-3.5 w-3.5" />
                  App Coming Soon
                </span>
              )}
              <p className="relative mt-3 text-center text-[9px] text-muted/70">
                {APK_URL
                  ? 'Android build · free on the Basic plan'
                  : 'The Android build is not out yet. Use Try MyChoice below for now.'}
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-line bg-white/70 px-4 py-3">
            <img
              src={chobbyCurious}
              alt=""
              className="h-9 w-9 shrink-0 rounded-full bg-[#f3ecfe] object-contain"
            />
            <p className="text-[10.5px] leading-[1.75] text-muted">
              <span className="font-semibold text-ink">Why this split?</span> The website manages the
              product. Decisions belong to the mobile experience, so the website sends users to the
              app instead of showing a login box they cannot use.
            </p>
          </div>

          <p className="mt-6 text-center text-[10.5px] text-muted">
            Just want to try it?{' '}
            <Link to="/explore" className="font-semibold text-primary hover:underline">
              Open Try MyChoice
            </Link>{' '}
            — no account needed.
          </p>
        </div>
      </section>

      <Footer />
    </div>
  )
}
