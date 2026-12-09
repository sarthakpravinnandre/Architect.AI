'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Building2,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Lightbulb,
  ShieldCheck,
  BarChart3,
  Compass,
  Sparkles,
  Bot,
  CheckCircle2,
  Layers,
} from 'lucide-react'
import { ArchitectLogo } from '@/components/ui/ArchitectLogo'

export default function AIDemoPage() {
  const [selectedScenario, setSelectedScenario] = useState('optimization')

  const scenarios = {
    optimization: {
      title: 'Space & Circulation Optimization',
      badge: 'SPATIAL INTELLIGENCE',
      description: 'AI spatial analysis optimizing usable carpet area and circulation corridors',
      query: 'How can I optimize circulation and maximize usable carpet area on a 30m × 40m plot?',
      response: `### 📐 Spatial Optimization Analysis (30m × 40m Plot — G+1 Villa)

#### Baseline Model Metrics:
- **Total Site Footprint:** 1,200 m² (12,916 sq.ft)
- **Current Space Utilization:** 64.2%
- **Target Spatial Efficiency:** 75.0%

#### Strategic Moves & Optimization:
1. **Corridor Reduction:** Streamline circulation corridors from 18% to 13.5% → **+36.0 m² usable area**.
2. **Open-Plan Living & Dining:** Eliminate non-load-bearing partitions to create an unbroken 11m visual sightline with cross-breezes.
3. **Compact L-Shaped Stairwell:** Optimized tread-riser ratio saves **4.5 m²** per floor while exceeding NBC safety clearances.
4. **Stacked Wet Cores:** Align kitchen utility directly under upper-level master en-suite to minimize plumbing friction.

#### Estimated Project Impact:
- **Net Usable Area Gain:** **+58.5 m² (630 sq.ft)**
- **Material Savings:** **₹12.8 Lakhs** through reduction in unnecessary partition masonry.
- **Natural Daylighting:** 92% of inhabited spaces achieve Daylight Factor > 2.0.`,
      icon: Lightbulb,
    },
    compliance: {
      title: 'NBC & IS:875 Statutory Code Audit',
      badge: 'REGULATORY COMPLIANCE',
      description: 'Automated verification against National Building Code and Indian Standards',
      query: 'Does this residential design comply with IS:875 setbacks, fire egress, and ground coverage?',
      response: `### 🏛️ Statutory Compliance Verification Report (NBC & IS:875)

#### 1. Setbacks & Open Site Margins:
- **Front Setback (North):** 4.5m provided *(Required: 4.5m)* — **COMPLIANT ✓**
- **Rear Setback (South):** 2.5m provided *(Required: 2.0m)* — **COMPLIANT ✓**
- **Side Margins (East/West):** 3.0m provided *(Required: 2.0m)* — **COMPLIANT ✓**

#### 2. Density & Coverage Limits:
- **Ground Coverage Ratio (GCR):** 48.2% *(Permissible Max: 60%)* — **COMPLIANT ✓**
- **Floor Space Index (FSI/FAR):** 1.45 *(Permissible Max: 2.50)* — **COMPLIANT ✓**

#### 3. Room Dimension Standards (NBC Minimums):
- **Master Suite:** 4.5m × 5.0m *(NBC Min: 3.6m × 4.2m)* — **EXCEEDED ✓**
- **Living Lounge:** 6.0m × 5.5m *(NBC Min: 4.2m × 4.5m)* — **EXCEEDED ✓**
- **Kitchen & Pantry:** 3.8m × 3.2m *(NBC Min: 2.4m × 3.0m)* — **EXCEEDED ✓**

#### 4. Fire Egress & Life Safety:
- **Staircase Width:** 2.4m *(NBC Min: 1.5m)* — **COMPLIANT ✓**
- **Maximum Travel Distance:** 18m to nearest exit *(NBC Max: 30m)* — **COMPLIANT ✓**

**Overall Status:** **✓ 100% STATUTORY COMPLIANCE** — Ready for municipal submission.`,
      icon: ShieldCheck,
    },
    cost: {
      title: 'Construction Cost & BOQ Forecast',
      badge: 'CAPITAL PLANNING',
      description: 'Real-time itemized cost breakdown based on 2026 material and labor indices',
      query: 'What is the complete construction cost breakdown for this 2-storey luxury villa?',
      response: `### 💰 Construction Cost & BOQ Analysis (Tier-1 City Index 2026)

**Total Built-Up Area:** 880 m² (9,472 sq.ft)
**Carpet Area:** 748 m² (8,051 sq.ft)

#### Itemized Expenditure Breakdown:
1. **Civil & Structural Framework (38%):**
   - RCC M25 Columns, Beams, Footings & Slabs: **₹98.5 Lakhs**
2. **Masonry & AAC Enclosures (14%):**
   - 230mm AAC Block / Brick walls with lintels: **₹36.2 Lakhs**
3. **Doors, Glazing & Soundproof Windows (11%):**
   - Teak main door, UPVC double-glazed windows: **₹28.5 Lakhs**
4. **Electrical & Smart Home Automation (12%):**
   - FRLS copper wiring, modular switchgear, solar conduit: **₹31.0 Lakhs**
5. **Plumbing, CPVC & Sanitary Fixtures (9%):**
   - Pressurized dual-flush lines & rainwater recharge: **₹23.4 Lakhs**
6. **Vitrified Tiling & Wooden Finishes (10%):**
   - Italian finish vitrified slabs & anti-skid wet areas: **₹26.0 Lakhs**
7. **Labor & Site Engineering Supervision (6%):**
   - Project management & craftsmanship: **₹15.6 Lakhs**

**Subtotal:** ₹259.2 Lakhs
**Contingency Buffer (8%):** ₹20.7 Lakhs
**Statutory Taxes & Municipal Fees (5%):** ₹13.0 Lakhs

**TOTAL ESTIMATED INVESTMENT:** **₹292.9 Lakhs (₹2.93 Cr)**
**Unit Cost:** **₹3,092 / sq.ft (₹33,284 / m²)**`,
      icon: BarChart3,
    },
    vastu: {
      title: 'Vastu Shastra Energy Node Evaluation',
      badge: 'VEDIC ARCHITECTURE',
      description: '8-cardinal directional orientation based on Pancha Bhoota elements',
      query: 'Evaluate this floor plan for Vastu Shastra directional alignment and energy harmony.',
      response: `### 🧭 Vastu Shastra Spatial Harmony Analysis

**Overall Alignment Score:** **92 / 100 (Exceptional Alignment)**

#### Directional Nodes Evaluation:
- **Main Entrance (Ishanya / North-East):** Direct positive pranic energy inflow. *(Status: Optimal ✓)*
- **Kitchen (Agni / South-East):** Located in the sacred fire quadrant; enhances prosperity. *(Status: Optimal ✓)*
- **Master Suite (Nirriti / South-West):** Positioned in the earth element anchor; ensures leadership and stability. *(Status: Optimal ✓)*
- **Living Lounge (North / East):** Welcomes morning solar vitality. *(Status: Optimal ✓)*
- **Pooja Meditation (North-East):** Purest vibration corner; promotes mental peace. *(Status: Optimal ✓)*

#### Actionable Enhancement Advice:
1. Incorporate a shallow reflecting pool in the North-East garden margin to amplify water element prosperity.
2. Maintain solid South and West perimeter walls with lighter openings along North and East.`,
      icon: Compass,
    },
  }

  const active = scenarios[selectedScenario as keyof typeof scenarios]
  const Icon = active.icon

  return (
    <div className="min-h-screen bg-[#080d1a] text-foreground selection:bg-primary/25">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 border-b border-border/80 bg-[#080d1a]/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4" />
              <span className="text-xs hidden sm:inline font-medium">Home</span>
            </Link>

            <div className="h-4 w-px bg-border/80" />

            <Link href="/" className="flex items-center">
              <ArchitectLogo size="sm" />
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <Button size="sm" variant="ghost" className="text-xs text-muted-foreground hover:text-white">
                Dashboard
              </Button>
            </Link>

            <Link href="/generator">
              <Button size="sm" className="h-9 px-4 text-xs font-bold gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20">
                <span>Launch Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/25">
            <Sparkles className="w-3.5 h-3.5" /> Context-Aware Architectural Intelligence
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
            See Architect.ai Copilot in Action
          </h1>
          <p className="text-base text-muted-foreground">
            Explore simulated design audits covering statutory code compliance, space optimization, structural framing, and Vastu Shastra.
          </p>
        </div>

        {/* Interactive Scenario Studio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Scenario Selector (4 cols) */}
          <div className="lg:col-span-4 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
              Select Demonstration Scenario
            </span>

            {Object.entries(scenarios).map(([key, item]) => {
              const isSelected = selectedScenario === key
              const ItemIcon = item.icon

              return (
                <button
                  key={key}
                  onClick={() => setSelectedScenario(key)}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-start gap-3.5 ${
                    isSelected
                      ? 'bg-primary/15 border-primary text-white shadow-lg shadow-primary/10 scale-[1.01]'
                      : 'bg-card/40 border-border/60 hover:border-primary/40 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${isSelected ? 'bg-primary text-primary-foreground' : 'bg-background/80 text-primary'}`}>
                    <ItemIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-bold text-primary block">{item.badge}</span>
                    <p className="font-bold text-sm text-foreground mt-0.5">{item.title}</p>
                    <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">{item.description}</p>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Right Column: AI Output Viewer (8 cols) */}
          <div className="lg:col-span-8">
            <Card className="glass-panel p-6 border border-border/80 rounded-2xl space-y-5">
              {/* Header */}
              <div className="flex justify-between items-start pb-4 border-b border-border/60">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white tracking-tight">{active.title}</h2>
                    <p className="text-xs text-muted-foreground">{active.description}</p>
                  </div>
                </div>

                <Link href="/generator">
                  <Button size="sm" className="h-8 text-xs font-bold gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground">
                    <span>Test on My Plot</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>

              {/* User Prompt Box */}
              <div className="p-3.5 rounded-xl bg-background/60 border border-border/40 text-xs">
                <span className="text-[10px] uppercase font-bold text-primary font-mono block mb-1">PROMPT SIMULATION</span>
                <p className="italic text-foreground/90 font-sans">"{active.query}"</p>
              </div>

              {/* Simulated AI Output */}
              <div className="p-5 rounded-xl bg-[#050811] border border-border/60 text-xs text-foreground/90 leading-relaxed font-sans prose-invert max-h-[380px] overflow-y-auto whitespace-pre-wrap">
                {active.response}
              </div>

              {/* Bottom Card CTA */}
              <div className="flex justify-between items-center pt-3 border-t border-border/40 text-xs">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-accent" /> Verified on NBC 2026 guidelines
                </span>

                <Link href="/generator" className="text-primary font-bold hover:underline flex items-center gap-1">
                  Launch full workspace studio →
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
