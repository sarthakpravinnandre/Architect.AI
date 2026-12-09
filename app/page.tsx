'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { ArchitectLogo } from '@/components/ui/ArchitectLogo'
import {
  Layers,
  Box,
  Compass,
  Calculator,
  ShieldCheck,
  Sparkles,
  ArrowUpRight,
  ChevronRight,
  Menu,
  X,
  Check,
} from 'lucide-react'

const heroImage = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80'
const explodedImage = '/images/architect_exploded_bim.jpg'
const assistantImage = '/images/architect_ai_copilot.jpg'

const features = [
  { icon: Layers, label: 'Generative CAD Drafting', text: 'Generate precise, dimensioned architectural floor plans with continuous partition walls and multi-theme support.' },
  { icon: Box, label: '3D Digital Twin Canvas', text: 'Interact with real-time isometric building models, floor slicing, pan, and volumetric lighting simulations.' },
  { icon: ShieldCheck, label: 'Structural BIM Coordination', text: 'Automated 5m×5m column grids, beam spans, footing schedules, and IS:875 load distribution analysis.' },
  { icon: Compass, label: 'Vastu Shastra Engine', text: 'Audit directional energy nodes (Pancha Bhoota), orientation scores, and actionable Vedic recommendations.' },
]

export default function LandingPage() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { data: session, status } = useSession()

  return (
    <main className="min-h-screen overflow-hidden bg-[#080d1a] text-[#eef6ff] selection:bg-[#00d9ff]/30">
      {/* Top Navbar */}
      <nav className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.08] bg-[#080d1a]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link href="/" aria-label="Architect.ai Home">
            <ArchitectLogo size="md" />
          </Link>

          <div className="hidden items-center gap-8 text-sm text-[#9eafc3] md:flex">
            <Link href="#platform" className="transition-colors hover:text-white">Platform</Link>
            <Link href="#workflow" className="transition-colors hover:text-white">Workflow</Link>
            <Link href="#intelligence" className="transition-colors hover:text-white">Intelligence</Link>
            <Link href="/dashboard" className="transition-colors hover:text-white">Projects</Link>
            <Link href="/generator" className="text-primary font-medium transition-colors hover:text-white">Studio Workspace</Link>
          </div>

          <div className="hidden items-center gap-4 md:flex">
            <Link href="/ai-demo" className="text-sm text-[#b5c5d6] hover:text-white transition-colors">
              AI Demo Hub
            </Link>
            {status === 'authenticated' ? (
              <>
                <span className="text-sm text-[#9eafc3]">{session?.user?.name}</span>
                <Button
                  onClick={() => signOut({ callbackUrl: '/' })}
                  variant="outline"
                  className="h-10 rounded-lg border-white/15 bg-transparent px-4 text-xs font-semibold text-[#eef6ff] hover:bg-white/5"
                >
                  Sign Out
                </Button>
              </>
            ) : (
              <Link href="/login" className="text-sm text-[#b5c5d6] hover:text-white transition-colors">
                Log In
              </Link>
            )}
            <Link href="/generator">
              <Button className="h-10 rounded-lg bg-primary px-5 text-xs font-bold text-[#040914] hover:bg-[#76d5ff] shadow-lg shadow-primary/25">
                Launch Studio <ArrowUpRight size={15} />
              </Button>
            </Link>
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="text-white md:hidden p-2"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-b border-white/10 bg-[#080d1a] px-6 py-6 md:hidden space-y-4">
            <Link href="#platform" onClick={() => setMobileOpen(false)} className="block text-sm text-[#9eafc3]">Platform</Link>
            <Link href="#workflow" onClick={() => setMobileOpen(false)} className="block text-sm text-[#9eafc3]">Workflow</Link>
            <Link href="#intelligence" onClick={() => setMobileOpen(false)} className="block text-sm text-[#9eafc3]">Intelligence</Link>
            <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="block text-sm text-[#9eafc3]">Projects</Link>
            <Link href="/generator" onClick={() => setMobileOpen(false)} className="block text-sm text-primary font-bold">Studio Workspace</Link>
            {status === 'authenticated' ? (
              <button
                onClick={() => {
                  setMobileOpen(false)
                  signOut({ callbackUrl: '/' })
                }}
                className="block text-sm text-[#9eafc3]"
              >
                Sign Out ({session?.user?.name})
              </button>
            ) : (
              <Link href="/login" onClick={() => setMobileOpen(false)} className="block text-sm text-[#9eafc3]">Log In</Link>
            )}
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-32">
        <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[600px] w-[900px] bg-[radial-gradient(ellipse_at_center,rgba(0,217,255,0.18),transparent_70%)]" />

        <div className="mx-auto grid max-w-7xl gap-14 px-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-8">
          <div>
            <div className="mb-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.24em] text-[#00d9ff]">
              <span className="h-px w-8 bg-[#00d9ff]" /> AI Architecture & CAD Studio
            </div>

            <h1 className="max-w-2xl text-balance text-5xl font-extrabold leading-[1.04] tracking-[-0.045em] text-white sm:text-6xl lg:text-[72px]">
              Design with clarity.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00d9ff] to-[#00ff88]">
                Build with confidence.
              </span>
            </h1>

            <p className="mt-8 max-w-xl text-pretty text-lg leading-8 text-[#9eafc3]">
              Architect.ai connects generative 2D CAD drafting, 3D volumetric digital twins, structural BIM framing, and Vastu compliance in one unified workspace.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link href="/generator">
                <Button className="h-12 rounded-lg bg-primary px-7 font-bold text-[#040914] hover:bg-[#76d5ff] shadow-xl shadow-primary/25">
                  Open Design Studio <ArrowUpRight size={18} />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="outline" className="h-12 rounded-lg border-white/15 bg-white/[0.04] px-6 text-white hover:bg-white/10">
                  Explore Project Library <ChevronRight size={18} />
                </Button>
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-xs text-[#8297b0]">
              <span className="flex items-center gap-2"><Check size={15} className="text-[#00d9ff]" /> Instant CAD to BOQ</span>
              <span className="flex items-center gap-2"><Check size={15} className="text-[#00ff88]" /> IS:875 & NBC Standards</span>
              <span className="flex items-center gap-2"><Check size={15} className="text-[#00d9ff]" /> Interactive 3D Digital Twin</span>
            </div>
          </div>

          {/* Hero Visual Card */}
          <div className="relative lg:translate-y-2">
            <div className="absolute -inset-5 rounded-3xl bg-[#00d9ff]/15 blur-3xl" />
            <div className="relative overflow-hidden rounded-2xl border border-[#00d9ff]/30 bg-[#0e1726] p-2.5 shadow-2xl shadow-[#00d9ff]/10">
              <div className="mb-2 flex items-center justify-between px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-[#7890a8]">
                <span className="flex items-center gap-2 font-mono">
                  <span className="h-2 w-2 rounded-full bg-accent animate-pulse" /> LIVE MODEL / NORTHLINE COMMONS
                </span>
                <span className="text-[#00d9ff] font-mono">IS:875 VALIDATED</span>
              </div>

              <img
                src={heroImage}
                alt="Contemporary commercial building visualization"
                className="h-[300px] w-full rounded-xl object-cover sm:h-[380px]"
              />

              <div className="grid grid-cols-3 gap-2 p-2 mt-1">
                <div className="rounded-lg bg-background/60 p-3 border border-border/40">
                  <p className="text-[10px] text-[#71859d] uppercase">Buildable Area</p>
                  <p className="mt-1 text-lg font-bold font-mono text-white">2,198 <span className="text-xs font-normal text-[#71859d]">m²</span></p>
                </div>
                <div className="rounded-lg bg-background/60 p-3 border border-border/40">
                  <p className="text-[10px] text-[#71859d] uppercase">Efficiency Score</p>
                  <p className="mt-1 text-lg font-bold font-mono text-primary">94.8%</p>
                </div>
                <div className="rounded-lg bg-background/60 p-3 border border-border/40">
                  <p className="text-[10px] text-[#71859d] uppercase">Vastu Rating</p>
                  <p className="mt-1 text-lg font-bold font-mono text-accent">92/100</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="border-y border-white/[0.08] bg-[#0b1322]" id="platform">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-white/[0.08] px-5 py-7 lg:grid-cols-4 lg:px-8">
          {[
            ['01 Model', 'Unified 2D CAD, 3D & BIM Framing'],
            ['04 Layers', 'Architecture, Structure, Vastu & BOQ'],
            ['< 2.0s', 'Instant Spatial Layout Synthesis'],
            ['100%', 'Local Browser Privacy & OpenRouter AI'],
          ].map(([val, label]) => (
            <div key={label} className="px-4 first:pl-0 last:pr-0 lg:px-8">
              <p className="text-2xl font-extrabold font-mono text-white">{val}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.13em] text-[#71859d]">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-32">
        <div className="grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#00d9ff]">One platform, every layer</p>
            <h2 className="mt-4 max-w-lg text-4xl font-extrabold leading-tight tracking-[-0.04em] text-white lg:text-5xl">
              From initial site brief to coordinated construction blueprint.
            </h2>
          </div>
          <p className="max-w-xl text-base leading-7 text-[#8fa3b8]">
            Architect.ai equips architects, structural engineers, and property developers with a shared visual intelligence environment for making rapid, code-compliant decisions.
          </p>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, label, text }) => (
            <article
              key={label}
              className="group rounded-xl border border-white/10 bg-white/[0.025] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#00d9ff]/50 hover:bg-[#10243a]"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                <Icon size={20} />
              </div>
              <h3 className="mt-8 text-lg font-bold text-white">{label}</h3>
              <p className="mt-2.5 text-xs leading-6 text-[#8195aa]">{text}</p>
              <div className="mt-6 h-px w-8 bg-[#00d9ff] transition-all group-hover:w-full" />
            </article>
          ))}
        </div>
      </section>

      {/* Workflow Exploded Model Section */}
      <section className="border-y border-white/[0.08] bg-[#0e1726]" id="workflow">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-[1fr_1fr] lg:items-center lg:px-8 lg:py-28">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#00d9ff]">A clearer way to design</p>
            <h2 className="mt-4 max-w-xl text-4xl font-extrabold leading-tight tracking-[-0.04em] text-white lg:text-5xl">
              See the building before the first stone is laid.
            </h2>
            <p className="mt-5 max-w-lg text-base leading-7 text-[#8fa3b8]">
              Generate and communicate design decisions through layered spatial models that your entire project team and clients can immediately grasp.
            </p>

            <div className="mt-8 space-y-4">
              {[
                ['01', 'Generate', 'Input dimensions, choose typologies, and generate coordinated 2D CAD floor plans.'],
                ['02', 'Coordinate', 'Examine 3D isometric twin, 5m column framing grids, and Vastu directional nodes.'],
                ['03', 'Estimate & Export', 'Obtain real-time itemized BOQ estimates, SVG blueprints, and printable PDF packets.'],
              ].map(([num, title, text]) => (
                <div key={num} className="flex gap-4 border-t border-border/60 pt-4">
                  <span className="font-mono text-sm font-bold text-[#00d9ff]">{num}</span>
                  <div>
                    <h3 className="font-bold text-white text-sm">{title}</h3>
                    <p className="mt-0.5 text-xs text-[#8195aa]">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-[#00d9ff]/20 bg-[#080d1a] p-3 shadow-2xl shadow-[#00d9ff]/10">
            <img src={explodedImage} alt="Exploded axonometric building model" className="h-[400px] w-full rounded-xl object-cover" />
            <div className="absolute bottom-6 left-6 rounded-lg border border-white/20 bg-[#080d1a]/90 px-4 py-2.5 text-xs text-white backdrop-blur">
              <span className="text-[#00d9ff] font-mono font-bold">BIM MODEL VIEW</span>
              <p className="text-[11px] text-muted-foreground">Exploded Multi-Floor Coordination</p>
            </div>
          </div>
        </div>
      </section>

      {/* AI Assistant Section */}
      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-32" id="intelligence">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div className="relative overflow-hidden rounded-2xl border border-[#00d9ff]/25 bg-[#0e1726] p-3 shadow-2xl">
            <img src={assistantImage} alt="AI architectural assistant interface" className="h-[380px] w-full rounded-xl object-cover" />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#00d9ff]">Context-Aware Architectural AI</p>
            <h2 className="mt-4 text-4xl font-extrabold leading-tight tracking-[-0.04em] text-white lg:text-5xl">
              Ask better questions. Build stronger structures.
            </h2>
            <p className="mt-5 text-base leading-7 text-[#8fa3b8]">
              Your AI copilot understands plot setbacks, National Building Code standards, and construction cost indices. Test layout options, find spatial conflicts, and accelerate municipal approvals.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-3">
              {[
                'Audit IS:875 Compliance',
                'Optimize Circulation & Carpet Area',
                'Verify Vastu Directional Nodes',
                'Generate BOQ Material Breakdown',
              ].map((item) => (
                <Link
                  href="/ai-demo"
                  key={item}
                  className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-3 text-xs text-[#b7c8d8] hover:border-[#00d9ff]/50 hover:text-white transition-all"
                >
                  <span className="truncate mr-2">{item}</span>
                  <ArrowUpRight size={14} className="text-[#00d9ff] flex-shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Bottom Banner */}
      <section className="relative border-t border-white/[0.08] px-5 py-24 text-center lg:py-32">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,217,255,0.14),transparent_60%)]" />
        <div className="relative mx-auto max-w-3xl">
          <div className="w-12 h-12 mx-auto rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center text-primary mb-6">
            <Sparkles size={22} />
          </div>
          <h2 className="text-4xl font-extrabold tracking-[-0.04em] text-white lg:text-6xl">
            Make every square metre count.
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-[#8fa3b8]">
            Accelerate your next architectural project with an AI-native workspace for generative design, structural coordination, and cost planning.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link href="/generator">
              <Button className="h-12 rounded-lg bg-primary px-8 font-bold text-[#040914] hover:bg-[#76d5ff] shadow-xl shadow-primary/25">
                Launch Architect.ai Studio <ArrowUpRight size={18} />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.08] bg-[#050811] px-5 py-8 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between items-center gap-5 text-xs text-[#71859d] sm:flex-row">
          <div className="flex items-center gap-3">
            <ArchitectLogo size="sm" />
            <span>— Architecture Intelligence Platform</span>
          </div>

          <div className="flex gap-6">
            <Link href="/generator" className="hover:text-white transition-colors">Studio Workspace</Link>
            <Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
            <Link href="/ai-demo" className="hover:text-white transition-colors">AI Demo Hub</Link>
            <span>© 2026 Architect.ai</span>
          </div>
        </div>
      </footer>
    </main>
  )
}
