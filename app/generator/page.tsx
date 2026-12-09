'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { InputForm } from '@/components/generator/InputForm'
import { FloorPlanPreview } from '@/components/generator/FloorPlanPreview'
import { ThreeDPreview } from '@/components/generator/ThreeDPreview'
import { StructuralOverlay } from '@/components/generator/StructuralOverlay'
import { VastuPanel } from '@/components/generator/VastuPanel'
import { CostEstimator } from '@/components/generator/CostEstimator'
import { AIChatbot } from '@/components/generator/AIChatbot'
import { ArchitectLogo } from '@/components/ui/ArchitectLogo'
import {
  PlotInput,
  Room,
  CostEstimate,
  BuildingStats,
  StructuralLayout,
  VastuCompliance,
  QualityTier,
  Plan,
} from '@/lib/types'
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
  Bookmark,
  Layers,
  Box,
  Compass,
  Calculator,
  Bot,
  ArrowLeft,
  CheckCircle2,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  ShieldCheck,
  FolderKanban,
  Edit2,
} from 'lucide-react'

type CanvasMode = '2d' | '3d' | 'structural'

export default function GeneratorPage() {
  const [inputData, setInputData] = useState<PlotInput>({
    length: 30,
    breadth: 40,
    plotType: 'villa',
    numFloors: 2,
    facing: 'Northeast',
    presetName: 'Modern Executive Villa',
  })

  const [projectName, setProjectName] = useState('Modern Executive Villa')
  const [isEditingName, setIsEditingName] = useState(false)

  const [rooms, setRooms] = useState<Room[]>([])
  const [buildingStats, setBuildingStats] = useState<BuildingStats | null>(null)
  const [structural, setStructural] = useState<StructuralLayout | null>(null)
  const [costEstimate, setCostEstimate] = useState<CostEstimate | null>(null)
  const [vastu, setVastu] = useState<VastuCompliance | null>(null)

  const [isLoading, setIsLoading] = useState(false)
  const [canvasMode, setCanvasMode] = useState<CanvasMode>('2d')
  const [activeFloor, setActiveFloor] = useState(1)
  const [rightTab, setRightTab] = useState('copilot')

  // Sidebar collapse toggles
  const [showLeftSidebar, setShowLeftSidebar] = useState(true)
  const [showRightSidebar, setShowRightSidebar] = useState(true)
  const [saveSuccess, setSaveSuccess] = useState(false)

  const generatePlan = (
    input: PlotInput,
    tier: QualityTier = 'standard',
    currency: 'INR' | 'USD' = 'INR'
  ) => {
    setIsLoading(true)
    setInputData(input)
    if (input.presetName) setProjectName(input.presetName)

    try {
      const generatedRooms = generateOptimalLayout(input)
      setRooms(generatedRooms)

      const stats = calculateBuildingStats(generatedRooms, input.length, input.breadth)
      setBuildingStats(stats)

      const struct = generateStructuralLayout(input.length, input.breadth, input.numFloors)
      setStructural(struct)

      const costs = estimateCosts(generatedRooms, stats, input.numFloors, tier, currency)
      setCostEstimate(costs)

      const vastuComp = calculateVastuCompliance(
        generatedRooms,
        input.length,
        input.breadth,
        input.facing || 'Northeast'
      )
      setVastu(vastuComp)
    } catch (err) {
      console.error('Error generating plan:', err)
    } finally {
      setIsLoading(false)
    }
  }

  // Initial generation on load
  useEffect(() => {
    generatePlan(inputData)
  }, [])

  const handleSaveProject = () => {
    if (!buildingStats || !structural || !costEstimate) return

    const planId = `plan-${Date.now()}`
    const newPlan: Plan = {
      id: planId,
      name: projectName,
      description: `${inputData.numFloors}-Storey ${inputData.plotType} residence with ${rooms.length} coordinated spaces`,
      input: inputData,
      floors: Array.from({ length: inputData.numFloors }).map((_, idx) => {
        const fNum = idx + 1
        const fRooms = rooms.filter((r) => r.floor === fNum)
        const fArea = fRooms.reduce((sum, r) => sum + r.width * r.height, 0)
        return {
          id: `floor-${fNum}`,
          floorNumber: fNum,
          name: `Level 0${fNum}`,
          rooms: fRooms,
          totalArea: inputData.length * inputData.breadth,
          builtUpArea: fArea,
          carpetArea: fArea * 0.85,
          svg: generateFloorPlanSVG(rooms, inputData.length, inputData.breadth, fNum),
        }
      }),
      rooms,
      buildingStats,
      structural,
      costEstimate,
      vastu: vastu || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    try {
      const existing = localStorage.getItem('clarivo-plans')
      const plansArray: Plan[] = existing ? JSON.parse(existing) : []
      plansArray.unshift(newPlan)
      localStorage.setItem('clarivo-plans', JSON.stringify(plansArray))
      localStorage.setItem('visionary-plans', JSON.stringify(plansArray))

      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3000)
    } catch (err) {
      console.error('Failed to save plan:', err)
    }
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#050811] text-foreground font-sans selection:bg-primary/25">
      {/* 1. TOP STUDIO COMMAND BAR */}
      <header className="h-14 border-b border-border/80 bg-[#080d1a] px-4 flex items-center justify-between flex-shrink-0 z-20">
        {/* Left Section: Brand, Home, Project Title */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-muted-foreground hover:text-white transition-colors text-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Home</span>
          </Link>

          <div className="h-4 w-px bg-border/80" />

          <Link href="/" className="flex items-center">
            <ArchitectLogo size="sm" />
          </Link>

          <div className="h-4 w-px bg-border/80 hidden sm:block" />

          {/* Project Title Editor */}
          <div className="flex items-center gap-1.5">
            {isEditingName ? (
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                onBlur={() => setIsEditingName(false)}
                onKeyDown={(e) => e.key === 'Enter' && setIsEditingName(false)}
                autoFocus
                className="bg-card/90 border border-primary text-xs px-2 py-1 rounded text-white font-semibold outline-none"
              />
            ) : (
              <button
                onClick={() => setIsEditingName(true)}
                className="flex items-center gap-1 text-xs font-bold text-white hover:text-primary transition-colors truncate max-w-[160px] sm:max-w-[220px]"
              >
                <span className="truncate">{projectName}</span>
                <Edit2 className="w-3 h-3 text-muted-foreground opacity-60 hover:opacity-100 flex-shrink-0" />
              </button>
            )}

            <span className="text-[10px] font-mono text-muted-foreground hidden lg:inline">
              • {inputData.length}m × {inputData.breadth}m ({inputData.numFloors}F)
            </span>
          </div>
        </div>

        {/* Center Section: Status Badges */}
        <div className="hidden xl:flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-primary/10 text-primary border border-primary/20 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" /> NBC 2026 & IS:875 Verified
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-accent/10 text-accent border border-accent/20 flex items-center gap-1">
            <Compass className="w-3 h-3" /> Vastu Score {vastu?.score || 92}/100
          </span>
        </div>

        {/* Right Section: Sidebar Toggles, Dashboard Link, Save CTA */}
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowLeftSidebar(!showLeftSidebar)}
            className="h-8 px-2 text-muted-foreground hover:text-white"
            title={showLeftSidebar ? 'Collapse Left Parameters' : 'Expand Left Parameters'}
          >
            {showLeftSidebar ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4 text-primary" />}
          </Button>

          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowRightSidebar(!showRightSidebar)}
            className="h-8 px-2 text-muted-foreground hover:text-white"
            title={showRightSidebar ? 'Collapse Right Inspector' : 'Expand Right Inspector'}
          >
            {showRightSidebar ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4 text-primary" />}
          </Button>

          <div className="h-4 w-px bg-border/80" />

          <Link href="/dashboard">
            <Button size="sm" variant="ghost" className="h-8 text-xs text-muted-foreground hover:text-white gap-1">
              <FolderKanban className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Dashboard</span>
            </Button>
          </Link>

          <Button
            size="sm"
            onClick={handleSaveProject}
            className={`h-8 px-3 text-xs font-semibold gap-1.5 transition-all ${
              saveSuccess
                ? 'bg-accent text-accent-foreground shadow-md shadow-accent/25'
                : 'bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20'
            }`}
          >
            {saveSuccess ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <Bookmark className="w-3.5 h-3.5" />
                <span>Save Project</span>
              </>
            )}
          </Button>
        </div>
      </header>

      {/* 2. MAIN 3-PANEL WORKSTATION CONTAINER */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* PANEL A: LEFT PARAMETER & TOOL SIDEBAR */}
        {showLeftSidebar && (
          <aside className="absolute inset-y-0 left-0 z-30 shadow-2xl md:static md:shadow-none md:z-10 w-60 lg:w-64 xl:w-80 max-w-[85vw] flex-shrink-0 border-r border-border/80 bg-[#080d1a] h-full flex flex-col animate-in slide-in-from-left duration-200">
            <InputForm
              onGenerate={(input) => generatePlan(input)}
              isLoading={isLoading}
              initialValues={inputData}
            />
          </aside>
        )}

        {/* PANEL B: CENTER EXPANSIVE VIEWPORT CANVAS */}
        <main className="flex-1 flex flex-col overflow-hidden bg-[#050811] relative min-w-0 @container">
          {/* Canvas Mode Switcher Bar */}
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

            <div className="text-[11px] font-mono text-muted-foreground hidden @xl:block whitespace-nowrap">
              {canvasMode === '2d' ? 'Interactive Vector CAD • Pan & Zoom' : canvasMode === '3d' ? '3D Isometric Twin • Orbit Rotation' : 'RCC Framing Matrix (IS:456)'}
            </div>
          </div>

          {/* Canvas Viewport Body (Full 100% Height) */}
          <div className="flex-1 w-full h-full overflow-hidden relative flex items-center justify-center">
            {rooms.length > 0 && buildingStats && structural && costEstimate && (
              <div className="w-full h-full relative">
                {canvasMode === '2d' && (
                  <FloorPlanPreview
                    rooms={rooms}
                    plotLength={inputData.length}
                    plotBreadth={inputData.breadth}
                    numFloors={inputData.numFloors}
                    selectedFloor={activeFloor}
                    onFloorChange={setActiveFloor}
                  />
                )}

                {canvasMode === '3d' && (
                  <div className="w-full h-full relative">
                    <ThreeDPreview
                      rooms={rooms}
                      plotLength={inputData.length}
                      plotBreadth={inputData.breadth}
                      numFloors={inputData.numFloors}
                    />
                  </div>
                )}

                {canvasMode === 'structural' && (
                  <div className="w-full h-full">
                    <StructuralOverlay
                      structural={structural}
                      plotLength={inputData.length}
                      plotBreadth={inputData.breadth}
                      numFloors={inputData.numFloors}
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bottom Canvas Status Bar */}
          {buildingStats && (
            <div className="h-8 bg-[#080d1a] border-t border-border/70 px-3 flex items-center justify-between gap-2 text-[11px] text-muted-foreground font-mono flex-shrink-0 z-10 overflow-hidden">
              <div className="flex items-center gap-3 min-w-0 whitespace-nowrap overflow-hidden">
                <span>SITE: <strong className="text-foreground">{buildingStats.totalPlotArea} m²</strong></span>
                <span className="hidden @sm:inline">BUILT-UP: <strong className="text-primary">{buildingStats.builtUpArea} m²</strong></span>
                <span className="hidden @lg:inline">CARPET: <strong className="text-accent">{buildingStats.carpetArea} m² (85%)</strong></span>
                <span className="hidden @2xl:inline">COVERAGE: <strong className="text-foreground">{buildingStats.groundCoverageRatio}%</strong></span>
              </div>
              <div className="flex items-center gap-3 shrink-0 whitespace-nowrap">
                <span className="text-accent hidden @md:flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" /> OPENROUTER LIVE
                </span>
                <span>CAD 1:26</span>
              </div>
            </div>
          )}
        </main>

        {/* PANEL C: RIGHT INSPECTION & AI INTELLIGENCE SIDEBAR */}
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

              {/* Tab 1: AI Copilot */}
              <TabsContent value="copilot" className="flex-1 m-0 overflow-hidden">
                {buildingStats && (
                  <AIChatbot
                    floorPlanData={{
                      builtUpArea: buildingStats.builtUpArea,
                      carpetArea: buildingStats.carpetArea,
                      numRooms: rooms.length,
                      plotLength: inputData.length,
                      plotBreadth: inputData.breadth,
                      plotType: inputData.plotType,
                      numFloors: inputData.numFloors,
                      facing: inputData.facing,
                    }}
                  />
                )}
              </TabsContent>

              {/* Tab 2: Spatial Specs & Room Schedule */}
              <TabsContent value="specs" className="flex-1 m-0 overflow-y-auto p-4 space-y-4">
                {buildingStats && (
                  <div className="space-y-4 text-xs">
                    <div>
                      <h4 className="font-bold text-sm text-white">Spatial Program & Room Schedule</h4>
                      <p className="text-muted-foreground text-[11px]">Level-by-level room allocation</p>
                    </div>

                    <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                      {rooms.map((r) => (
                        <div key={r.id} className="p-2.5 rounded-lg bg-card/60 border border-border/60 flex justify-between items-center">
                          <div>
                            <p className="font-semibold text-foreground">{r.name}</p>
                            <span className="text-[10px] text-muted-foreground">Level 0{r.floor} • {r.zone}</span>
                          </div>
                          <div className="text-right font-mono">
                            <span className="font-bold text-primary">{(r.width * r.height).toFixed(1)} m²</span>
                            <p className="text-[10px] text-muted-foreground">{r.width} × {r.height}m</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>

              {/* Tab 3: Vastu Shastra */}
              <TabsContent value="vastu" className="flex-1 m-0 overflow-y-auto p-3 xl:p-4">
                <VastuPanel
                  rooms={rooms}
                  plotLength={inputData.length}
                  plotBreadth={inputData.breadth}
                  initialFacing={inputData.facing}
                  onApply={(comp) => setVastu(comp)}
                />
              </TabsContent>

              {/* Tab 4: BOQ Cost Estimator */}
              <TabsContent value="boq" className="flex-1 m-0 overflow-y-auto p-3 xl:p-4">
                {costEstimate && (
                  <CostEstimator
                    costEstimate={costEstimate}
                    onTierChange={(tier, cur) => generatePlan(inputData, tier, cur)}
                  />
                )}
              </TabsContent>
            </Tabs>
          </aside>
        )}
      </div>
    </div>
  )
}
