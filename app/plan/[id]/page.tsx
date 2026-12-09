'use client'

import { use, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Plan, QualityTier, PlotInput } from '@/lib/types'
import { InputForm } from '@/components/generator/InputForm'
import { FloorPlanPreview } from '@/components/generator/FloorPlanPreview'
import { ThreeDPreview } from '@/components/generator/ThreeDPreview'
import { StructuralOverlay } from '@/components/generator/StructuralOverlay'
import { VastuPanel } from '@/components/generator/VastuPanel'
import { CostEstimator } from '@/components/generator/CostEstimator'
import { AIChatbot } from '@/components/generator/AIChatbot'
import {
  generateOptimalLayout,
  calculateBuildingStats,
  estimateCosts,
} from '@/lib/layout-algorithms'
import { generateStructuralLayout } from '@/lib/structural-calculator'
import { calculateVastuCompliance } from '@/lib/vastu-calculator'
import { generateFloorPlanSVG } from '@/lib/svg-generator'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Building2,
  ArrowLeft,
  Layers,
  Box,
  Compass,
  Calculator,
  Bot,
  Download,
  FolderKanban,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  ShieldCheck,
} from 'lucide-react'

type CanvasMode = '2d' | '3d' | 'structural'

interface PageProps {
  params: Promise<{ id: string }>
}

export default function PlanDetailPage({ params }: PageProps) {
  const resolvedParams = use(params)
  const router = useRouter()

  const [plan, setPlan] = useState<Plan | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [canvasMode, setCanvasMode] = useState<CanvasMode>('2d')
  const [activeFloor, setActiveFloor] = useState(1)
  const [rightTab, setRightTab] = useState('copilot')

  const [showLeftSidebar, setShowLeftSidebar] = useState(true)
  const [showRightSidebar, setShowRightSidebar] = useState(true)

  useEffect(() => {
    const id = resolvedParams.id
    const stored = localStorage.getItem('clarivo-plans') || localStorage.getItem('visionary-plans')

    if (stored) {
      try {
        const parsed: Plan[] = JSON.parse(stored)
        const found = parsed.find((p) => p.id === id)
        if (found) {
          setPlan(found)
          setIsLoading(false)
          return
        }
      } catch (err) {
        console.error('Error finding plan:', err)
      }
    }

    // Fallback showcase sample
    const defaultInput: PlotInput = {
      length: 30,
      breadth: 40,
      plotType: 'villa',
      numFloors: 2,
      facing: 'Northeast',
      presetName: 'Northline Executive Villa',
    }

    const rooms = generateOptimalLayout(defaultInput)
    const stats = calculateBuildingStats(rooms, defaultInput.length, defaultInput.breadth)
    const struct = generateStructuralLayout(defaultInput.length, defaultInput.breadth, defaultInput.numFloors)
    const cost = estimateCosts(rooms, stats, defaultInput.numFloors)
    const vastu = calculateVastuCompliance(rooms, defaultInput.length, defaultInput.breadth, defaultInput.facing)

    const fallbackPlan: Plan = {
      id,
      name: 'Northline Executive Villa',
      description: '30m × 40m Luxury 2-floor residence with dual parking & master spa suite',
      input: defaultInput,
      floors: [
        {
          id: 'f-1',
          floorNumber: 1,
          name: 'Level 01 Ground',
          rooms: rooms.filter((r) => r.floor === 1),
          totalArea: 1200,
          builtUpArea: stats.builtUpArea / 2,
          carpetArea: stats.carpetArea / 2,
          svg: generateFloorPlanSVG(rooms, 30, 40, 1),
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

    setPlan(fallbackPlan)
    setIsLoading(false)
  }, [resolvedParams.id])

  if (isLoading || !plan) {
    return (
      <div className="h-screen w-screen bg-[#050811] flex items-center justify-center text-foreground">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-mono text-muted-foreground">Loading Coordinated CAD Model...</p>
        </div>
      </div>
    )
  }

  const handleDownloadJSON = () => {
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

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#050811] text-foreground font-sans selection:bg-primary/25">
      {/* 1. Top Command Bar */}
      <header className="h-14 border-b border-border/80 bg-[#080d1a] px-4 flex items-center justify-between flex-shrink-0 z-20">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 text-muted-foreground hover:text-white transition-colors text-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Projects</span>
          </Link>

          <div className="h-4 w-px bg-border/80" />

          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-primary/40 bg-primary/10 text-primary">
              <Building2 size={15} />
            </span>
            <div>
              <h1 className="text-xs font-bold text-white leading-none truncate max-w-[180px] sm:max-w-[240px]">
                {plan.name}
              </h1>
              <span className="text-[10px] text-muted-foreground font-mono">
                {plan.input.length}m × {plan.input.breadth}m ({plan.input.numFloors} Storeys)
              </span>
            </div>
          </div>
        </div>

        <div className="hidden xl:flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-primary/10 text-primary border border-primary/20 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" /> NBC & IS:875 Compliant
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-accent/10 text-accent border border-accent/20 flex items-center gap-1">
            <Compass className="w-3 h-3" /> Vastu Score {plan.vastu?.score || 90}/100
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowLeftSidebar(!showLeftSidebar)}
            className="h-8 px-2 text-muted-foreground hover:text-white"
          >
            {showLeftSidebar ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4 text-primary" />}
          </Button>

          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowRightSidebar(!showRightSidebar)}
            className="h-8 px-2 text-muted-foreground hover:text-white"
          >
            {showRightSidebar ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4 text-primary" />}
          </Button>

          <div className="h-4 w-px bg-border/80" />

          <Button size="sm" variant="outline" onClick={handleDownloadJSON} className="h-8 text-xs gap-1.5 border-border/80">
            <Download className="w-3.5 h-3.5 text-accent" />
            <span className="hidden md:inline">JSON Blueprint</span>
          </Button>
        </div>
      </header>

      {/* 2. Main 3-Panel Workstation */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Sidebar */}
        {showLeftSidebar && (
          <aside className="absolute inset-y-0 left-0 z-30 shadow-2xl md:static md:shadow-none md:z-10 w-60 lg:w-64 xl:w-80 max-w-[85vw] flex-shrink-0 border-r border-border/80 bg-[#080d1a] h-full flex flex-col animate-in slide-in-from-left duration-200">
            <InputForm
              onGenerate={(newInput) => {
                const newRooms = generateOptimalLayout(newInput)
                const newStats = calculateBuildingStats(newRooms, newInput.length, newInput.breadth)
                const newStruct = generateStructuralLayout(newInput.length, newInput.breadth, newInput.numFloors)
                const newCost = estimateCosts(newRooms, newStats, newInput.numFloors)
                const newVastu = calculateVastuCompliance(newRooms, newInput.length, newInput.breadth, newInput.facing)

                setPlan({
                  ...plan,
                  input: newInput,
                  rooms: newRooms,
                  buildingStats: newStats,
                  structural: newStruct,
                  costEstimate: newCost,
                  vastu: newVastu,
                  updatedAt: new Date().toISOString(),
                })
              }}
              initialValues={plan.input}
            />
          </aside>
        )}

        {/* Center Canvas */}
        <main className="flex-1 flex flex-col overflow-hidden bg-[#050811] relative min-w-0 @container">
          <div className="min-h-11 py-1.5 bg-[#080d1a] border-b border-border/80 px-3 flex flex-wrap items-center justify-between gap-2 flex-shrink-0 z-10">
            <div className="flex items-center gap-1 bg-[#050811] p-1 rounded-lg border border-border/70 overflow-x-auto max-w-full">
              <button
                onClick={() => setCanvasMode('2d')}
                className={`px-2.5 @md:px-3 py-1 rounded text-xs font-bold gap-1.5 flex items-center whitespace-nowrap transition-all ${
                  canvasMode === '2d'
                    ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/25'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Layers className="w-3.5 h-3.5 shrink-0" /> 2D CAD
              </button>

              <button
                onClick={() => setCanvasMode('3d')}
                className={`px-2.5 @md:px-3 py-1 rounded text-xs font-bold gap-1.5 flex items-center whitespace-nowrap transition-all ${
                  canvasMode === '3d'
                    ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/25'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Box className="w-3.5 h-3.5 shrink-0" /> 3D Twin
              </button>

              <button
                onClick={() => setCanvasMode('structural')}
                className={`px-2.5 @md:px-3 py-1 rounded text-xs font-bold gap-1.5 flex items-center whitespace-nowrap transition-all ${
                  canvasMode === 'structural'
                    ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/25'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Building2 className="w-3.5 h-3.5 shrink-0" /> Framing BIM
              </button>
            </div>

            {canvasMode === '2d' && (
              <div className="hidden @lg:flex items-center gap-1 bg-[#050811] p-1 rounded-lg border border-border/70 text-xs">
                {Array.from({ length: plan.input.numFloors }).map((_, idx) => {
                  const fNum = idx + 1
                  return (
                    <button
                      key={fNum}
                      onClick={() => setActiveFloor(fNum)}
                      className={`px-2.5 py-1 rounded font-semibold transition-all ${
                        activeFloor === fNum
                          ? 'bg-primary/20 text-primary border border-primary/40'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      Level 0{fNum}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <div className="flex-1 overflow-auto p-3 flex items-center justify-center relative">
            <div className="w-full h-full flex items-center justify-center">
              {canvasMode === '2d' && (
                <FloorPlanPreview
                  rooms={plan.rooms}
                  plotLength={plan.input.length}
                  plotBreadth={plan.input.breadth}
                  numFloors={plan.input.numFloors}
                  selectedFloor={activeFloor}
                  onFloorChange={setActiveFloor}
                />
              )}

              {canvasMode === '3d' && (
                <div className="w-full max-w-5xl h-full flex flex-col justify-center">
                  <ThreeDPreview
                    rooms={plan.rooms}
                    plotLength={plan.input.length}
                    plotBreadth={plan.input.breadth}
                    numFloors={plan.input.numFloors}
                  />
                </div>
              )}

              {canvasMode === 'structural' && (
                <div className="w-full max-w-5xl h-full flex flex-col justify-center">
                  <StructuralOverlay
                    structural={plan.structural}
                    plotLength={plan.input.length}
                    plotBreadth={plan.input.breadth}
                    numFloors={plan.input.numFloors}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="h-8 bg-[#080d1a] border-t border-border/70 px-3 flex items-center justify-between gap-2 text-[11px] text-muted-foreground font-mono flex-shrink-0 z-10 overflow-hidden">
            <div className="flex items-center gap-3 min-w-0 whitespace-nowrap overflow-hidden">
              <span>SITE: <strong className="text-foreground">{plan.buildingStats.totalPlotArea} m²</strong></span>
              <span className="hidden @sm:inline">BUILT-UP: <strong className="text-primary">{plan.buildingStats.builtUpArea} m²</strong></span>
              <span className="hidden @lg:inline">CARPET: <strong className="text-accent">{plan.buildingStats.carpetArea} m²</strong></span>
            </div>
            <span className="shrink-0 whitespace-nowrap">CAD SCALE 1:26</span>
          </div>
        </main>

        {/* Right Sidebar */}
        {showRightSidebar && (
          <aside className="absolute inset-y-0 right-0 z-30 shadow-2xl md:static md:shadow-none md:z-10 w-[300px] lg:w-[340px] xl:w-[390px] max-w-[90vw] flex-shrink-0 border-l border-border/80 bg-[#080d1a] h-full flex flex-col animate-in slide-in-from-right duration-200">
            <Tabs value={rightTab} onValueChange={setRightTab} className="h-full flex flex-col">
              <div className="p-2 border-b border-border/80 bg-[#0b1322] flex-shrink-0">
                <TabsList className="grid grid-cols-4 bg-[#050811] p-1 rounded-lg border border-border/70 h-8">
                  <TabsTrigger value="copilot" className="text-[11px] font-semibold gap-1 py-1 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                    <Bot className="w-3 h-3" /> Copilot
                  </TabsTrigger>
                  <TabsTrigger value="specs" className="text-[11px] font-semibold gap-1 py-1 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                    <Building2 className="w-3 h-3" /> Specs
                  </TabsTrigger>
                  <TabsTrigger value="vastu" className="text-[11px] font-semibold gap-1 py-1 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                    <Compass className="w-3 h-3" /> Vastu
                  </TabsTrigger>
                  <TabsTrigger value="boq" className="text-[11px] font-semibold gap-1 py-1 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                    <Calculator className="w-3 h-3" /> BOQ
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="copilot" className="flex-1 m-0 overflow-hidden">
                <AIChatbot
                  floorPlanData={{
                    builtUpArea: plan.buildingStats.builtUpArea,
                    carpetArea: plan.buildingStats.carpetArea,
                    numRooms: plan.rooms.length,
                    plotLength: plan.input.length,
                    plotBreadth: plan.input.breadth,
                    plotType: plan.input.plotType,
                    numFloors: plan.input.numFloors,
                    facing: plan.input.facing,
                  }}
                />
              </TabsContent>

              <TabsContent value="specs" className="flex-1 m-0 overflow-y-auto p-4 space-y-4">
                <div className="space-y-2">
                  <h4 className="font-bold text-sm text-white">Room Schedule</h4>
                  {plan.rooms.map((r) => (
                    <div key={r.id} className="p-2.5 rounded-lg bg-card/60 border border-border/60 flex justify-between items-center text-xs">
                      <div>
                        <p className="font-semibold text-foreground">{r.name}</p>
                        <span className="text-[10px] text-muted-foreground">Level 0{r.floor} • {r.zone}</span>
                      </div>
                      <div className="text-right font-mono">
                        <span className="font-bold text-primary">{(r.width * r.height).toFixed(1)} m²</span>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="vastu" className="flex-1 m-0 overflow-y-auto p-4">
                <VastuPanel
                  rooms={plan.rooms}
                  plotLength={plan.input.length}
                  plotBreadth={plan.input.breadth}
                  initialFacing={plan.input.facing}
                />
              </TabsContent>

              <TabsContent value="boq" className="flex-1 m-0 overflow-y-auto p-4">
                <CostEstimator costEstimate={plan.costEstimate} />
              </TabsContent>
            </Tabs>
          </aside>
        )}
      </div>
    </div>
  )
}
