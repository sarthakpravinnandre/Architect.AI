'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Building2,
  Plus,
  Trash2,
  Download,
  Eye,
  Search,
  ArrowLeft,
  Sparkles,
  Layers,
  ArrowUpRight,
  Compass,
  Calendar,
} from 'lucide-react'
import { ArchitectLogo } from '@/components/ui/ArchitectLogo'
import type { Plan } from '@/lib/types'
import { generateOptimalLayout, calculateBuildingStats, estimateCosts } from '@/lib/layout-algorithms'
import { generateStructuralLayout } from '@/lib/structural-calculator'
import { calculateVastuCompliance } from '@/lib/vastu-calculator'
import { generateFloorPlanSVG } from '@/lib/svg-generator'

// Default Curated Showcase Projects for Instant Immersion
function getSampleShowcasePlans(): Plan[] {
  const samples = [
    {
      id: 'showcase-villa-01',
      name: 'Northline Executive Villa',
      description: '30m × 40m Luxury 2-floor residence with dual parking portico & master spa suite',
      input: { length: 30, breadth: 40, plotType: 'villa' as const, numFloors: 2, facing: 'Northeast' as const, presetName: 'Modern Executive Villa' },
    },
    {
      id: 'showcase-commercial-02',
      name: 'Emerald Heights Commercial Hub',
      description: '35m × 45m 3-floor workspace facility with reception, offices & rooftop garden',
      input: { length: 35, breadth: 45, plotType: 'commercial' as const, numFloors: 3, facing: 'North' as const, presetName: 'Commercial Workspace Hub' },
    },
    {
      id: 'showcase-urban-03',
      name: 'Aura Compact Urban Residence',
      description: '20m × 30m Space-efficient 2-floor modern home with 3 bedrooms & sunset deck',
      input: { length: 20, breadth: 30, plotType: 'residential' as const, numFloors: 2, facing: 'East' as const, presetName: 'Urban Compact Residence' },
    },
  ]

  return samples.map((sample) => {
    const rooms = generateOptimalLayout(sample.input)
    const stats = calculateBuildingStats(rooms, sample.input.length, sample.input.breadth)
    const struct = generateStructuralLayout(sample.input.length, sample.input.breadth, sample.input.numFloors)
    const cost = estimateCosts(rooms, stats, sample.input.numFloors)
    const vastu = calculateVastuCompliance(rooms, sample.input.length, sample.input.breadth, sample.input.facing)

    return {
      id: sample.id,
      name: sample.name,
      description: sample.description,
      input: sample.input,
      floors: [
        {
          id: 'f-1',
          floorNumber: 1,
          name: 'Level 01 Ground',
          rooms: rooms.filter((r) => r.floor === 1),
          totalArea: sample.input.length * sample.input.breadth,
          builtUpArea: stats.builtUpArea / sample.input.numFloors,
          carpetArea: stats.carpetArea / sample.input.numFloors,
          svg: generateFloorPlanSVG(rooms, sample.input.length, sample.input.breadth, 1),
        },
      ],
      rooms,
      buildingStats: stats,
      structural: struct,
      costEstimate: cost,
      vastu,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  })
}

export default function DashboardPage() {
  const [plans, setPlans] = useState<Plan[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')

  useEffect(() => {
    const stored = localStorage.getItem('clarivo-plans') || localStorage.getItem('visionary-plans')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPlans(parsed)
          return
        }
      } catch (err) {
        console.error('Error loading plans:', err)
      }
    }

    // Initialize with default showcase projects if empty
    const defaultSamples = getSampleShowcasePlans()
    setPlans(defaultSamples)
    localStorage.setItem('clarivo-plans', JSON.stringify(defaultSamples))
  }, [])

  const handleDelete = (id: string) => {
    const updated = plans.filter((p) => p.id !== id)
    setPlans(updated)
    localStorage.setItem('clarivo-plans', JSON.stringify(updated))
    localStorage.setItem('visionary-plans', JSON.stringify(updated))
  }

  const handleDownloadJSON = (plan: Plan) => {
    const dataStr = JSON.stringify(plan, null, 2)
    const blob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${plan.name.toLowerCase().replace(/\s+/g, '-')}-blueprint.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const filteredPlans = plans.filter((plan) => {
    const matchesSearch =
      plan.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plan.input.plotType.toLowerCase().includes(searchQuery.toLowerCase())
    if (activeFilter === 'all') return matchesSearch
    return matchesSearch && plan.input.plotType === activeFilter
  })

  // Cumulative Metrics
  const totalProjects = plans.length
  const totalSiteArea = plans.reduce((sum, p) => sum + p.input.length * p.input.breadth, 0)
  const totalInvestment = plans.reduce((sum, p) => sum + (p.costEstimate?.totalCost || 0), 0)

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
            <Link href="/generator">
              <Button size="sm" className="h-9 px-4 text-xs font-bold gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20">
                <Plus className="w-3.5 h-3.5" />
                <span>New Project Workspace</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Header & Metrics Strip */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
              <Sparkles className="w-3.5 h-3.5" /> Project Portfolio Management
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight mt-1">
              Architectural Blueprints & Digital Twins
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage your generative CAD plans, structural schedules, and construction budgets
            </p>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects..."
                className="pl-9 bg-card/60 border-border/80 text-xs h-9"
              />
            </div>
          </div>
        </div>

        {/* Aggregate Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="glass-panel p-5 rounded-2xl border border-border/80">
            <p className="text-xs uppercase font-semibold text-muted-foreground">Total Projects Managed</p>
            <p className="text-3xl font-extrabold font-mono text-white mt-1">{totalProjects}</p>
            <span className="text-[11px] text-muted-foreground mt-1 block">Active architectural workspaces</span>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-border/80">
            <p className="text-xs uppercase font-semibold text-muted-foreground">Total Site Footprint</p>
            <p className="text-3xl font-extrabold font-mono text-primary mt-1">
              {totalSiteArea.toLocaleString()} <span className="text-base font-normal text-muted-foreground">m²</span>
            </p>
            <span className="text-[11px] text-muted-foreground mt-1 block">
              {(totalSiteArea * 10.764).toLocaleString(undefined, { maximumFractionDigits: 0 })} sq.ft combined area
            </span>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-border/80">
            <p className="text-xs uppercase font-semibold text-muted-foreground">Combined Capital Index</p>
            <p className="text-3xl font-extrabold font-mono text-accent mt-1">
              ₹{(totalInvestment / 10000000).toFixed(2)} Cr
            </p>
            <span className="text-[11px] text-muted-foreground mt-1 block">Calculated construction BOQ valuation</span>
          </div>
        </div>

        {/* Filter Tabs & Project Grid */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-border/60 pb-3 overflow-x-auto">
            {[
              { key: 'all', label: 'All Projects' },
              { key: 'villa', label: 'Villas & Estates' },
              { key: 'residential', label: 'Residential' },
              { key: 'commercial', label: 'Commercial' },
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setActiveFilter(f.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeFilter === f.key
                    ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                    : 'text-muted-foreground hover:text-white hover:bg-card'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Projects Cards Grid */}
          {filteredPlans.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredPlans.map((plan) => {
                const pArea = plan.input.length * plan.input.breadth
                const estCost = plan.costEstimate?.totalCost || 0

                return (
                  <div
                    key={plan.id}
                    className="group glass-panel rounded-2xl border border-border/80 hover:border-primary/50 transition-all duration-300 p-5 flex flex-col justify-between hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10"
                  >
                    <div>
                      {/* Card Top */}
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
                            {plan.input.plotType}
                          </span>
                          <h3 className="text-base font-bold text-white group-hover:text-primary transition-colors mt-2">
                            {plan.name}
                          </h3>
                        </div>
                        <span className="text-[11px] font-mono text-muted-foreground">
                          G + {plan.input.numFloors - 1} Levels
                        </span>
                      </div>

                      <p className="text-xs text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                        {plan.description || `${plan.input.length}m × ${plan.input.breadth}m plot with coordinated spaces`}
                      </p>

                      {/* Specs Matrix */}
                      <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-border/40 text-xs">
                        <div className="bg-background/50 p-2 rounded border border-border/30">
                          <span className="text-[10px] text-muted-foreground uppercase">Plot Footprint</span>
                          <p className="font-mono font-bold text-foreground mt-0.5">{pArea} m²</p>
                        </div>

                        <div className="bg-background/50 p-2 rounded border border-border/30">
                          <span className="text-[10px] text-muted-foreground uppercase">Est. Investment</span>
                          <p className="font-mono font-bold text-primary mt-0.5">
                            {estCost >= 10000000
                              ? `₹${(estCost / 10000000).toFixed(2)} Cr`
                              : `₹${(estCost / 100000).toFixed(1)} L`}
                          </p>
                        </div>
                      </div>

                      {/* Vastu & Code Badges */}
                      <div className="flex items-center gap-2 mt-3 text-[10px]">
                        <span className="flex items-center gap-1 text-accent font-semibold">
                          <Compass className="w-3 h-3" /> Vastu {plan.vastu?.score || 88}/100
                        </span>
                        <span className="text-border">•</span>
                        <span className="text-muted-foreground flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {new Date(plan.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 mt-5 pt-3 border-t border-border/40">
                      <Link href={`/plan/${plan.id}`} className="flex-1">
                        <Button size="sm" className="w-full h-8 text-xs font-bold gap-1 bg-primary/15 hover:bg-primary text-primary hover:text-primary-foreground border border-primary/30">
                          <Eye className="w-3.5 h-3.5" />
                          <span>Open Workspace</span>
                        </Button>
                      </Link>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDownloadJSON(plan)}
                        className="h-8 px-2 text-muted-foreground hover:text-foreground"
                        title="Download JSON Blueprint"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(plan.id)}
                        className="h-8 px-2 text-muted-foreground hover:text-destructive hover:border-destructive/40"
                        title="Delete Plan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="glass-panel p-12 rounded-2xl border border-border/80 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center text-primary mx-auto">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">No Matching Architectural Plans</h3>
                <p className="text-xs text-muted-foreground mt-1">Start by synthesizing your first building design in the Studio</p>
              </div>
              <Link href="/generator">
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs h-9">
                  Launch Design Studio <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
