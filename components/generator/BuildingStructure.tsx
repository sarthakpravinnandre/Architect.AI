'use client'

import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Building2, Layers, Zap, Droplet, ShieldCheck } from 'lucide-react'

interface BuildingStructureProps {
  numFloors?: number
  plotLength?: number
  plotBreadth?: number
}

export function BuildingStructure({
  numFloors = 2,
  plotLength = 30,
  plotBreadth = 40,
}: BuildingStructureProps) {
  const gridSpacing = 5.0
  const colsL = Math.floor(plotLength / gridSpacing) + 1
  const colsB = Math.floor(plotBreadth / gridSpacing) + 1
  const totalColumns = colsL * colsB

  return (
    <Card className="glass-panel p-6 border border-border/80 rounded-2xl space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <Building2 className="w-5 h-5 text-primary" />
          <h3 className="text-xl font-bold text-white tracking-tight">Building Material & MEP Specifications</h3>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">
          Engineering guidelines for structural components, flooring finishes, and building services
        </p>
      </div>

      <Tabs defaultValue="structural" className="w-full">
        <TabsList className="bg-card/80 border border-border/60 p-1 rounded-lg">
          <TabsTrigger value="structural" className="text-xs gap-1.5">
            <Layers className="w-3.5 h-3.5" /> Framework
          </TabsTrigger>
          <TabsTrigger value="flooring" className="text-xs gap-1.5">
            <Building2 className="w-3.5 h-3.5" /> Finishes
          </TabsTrigger>
          <TabsTrigger value="mep" className="text-xs gap-1.5">
            <Zap className="w-3.5 h-3.5" /> Electrical & MEP
          </TabsTrigger>
          <TabsTrigger value="plumbing" className="text-xs gap-1.5">
            <Droplet className="w-3.5 h-3.5" /> Plumbing & HVAC
          </TabsTrigger>
        </TabsList>

        <TabsContent value="structural" className="mt-4 space-y-3 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-lg bg-background/50 border border-border/40 space-y-1">
              <span className="font-semibold text-primary">Concrete Grade & Mix</span>
              <p className="text-muted-foreground">M25 Grade Ready-Mix Concrete for Columns and Beams</p>
              <p className="text-muted-foreground">M20 Grade Concrete for Floor Slabs (150mm thickness)</p>
            </div>
            <div className="p-3.5 rounded-lg bg-background/50 border border-border/40 space-y-1">
              <span className="font-semibold text-accent">Reinforcement Steel</span>
              <p className="text-muted-foreground">High-strength Fe500D TMT corrosion-resistant rebars</p>
              <p className="text-muted-foreground">Minimum clear concrete cover: 40mm for columns, 25mm for beams</p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="flooring" className="mt-4 space-y-3 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-lg bg-background/50 border border-border/40 space-y-1">
              <span className="font-semibold text-primary">Living & Lounge Areas</span>
              <p className="text-muted-foreground">Italian vitrified slabs (1200×600mm) with acoustic underlay</p>
              <p className="text-muted-foreground">High-gloss nano polish with stain-resistant epoxy grouting</p>
            </div>
            <div className="p-3.5 rounded-lg bg-background/50 border border-border/40 space-y-1">
              <span className="font-semibold text-[#ffd700]">Wet Areas & Balconies</span>
              <p className="text-muted-foreground">R10 anti-skid ceramic tiles with waterproofing membrane</p>
              <p className="text-muted-foreground">Minimum 1:50 slope towards drainage scuppers</p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="mep" className="mt-4 space-y-3 text-xs">
          <div className="p-3.5 rounded-lg bg-background/50 border border-border/40 space-y-2">
            <span className="font-semibold text-primary">Electrical Distribution & Safety</span>
            <p className="text-muted-foreground">• 3-Phase 415V incoming power with dual source DG backup</p>
            <p className="text-muted-foreground">• FRLS (Fire-Retardant Low Smoke) copper conduits</p>
            <p className="text-muted-foreground">• Dedicated MCB distribution per floor with 30mA RCBO protection</p>
            <p className="text-muted-foreground">• EV Charger 7.4kW provision in covered parking bay</p>
          </div>
        </TabsContent>

        <TabsContent value="plumbing" className="mt-4 space-y-3 text-xs">
          <div className="p-3.5 rounded-lg bg-background/50 border border-border/40 space-y-2">
            <span className="font-semibold text-accent">Water Supply & Drainage</span>
            <p className="text-muted-foreground">• Hydro-pneumatic pressurized water supply system</p>
            <p className="text-muted-foreground">• CPVC hot/cold lines with thermal insulation</p>
            <p className="text-muted-foreground">• Dual-pipe greywater recycling for landscaping & flushing</p>
            <p className="text-muted-foreground">• Rooftop rainwater harvesting recharge pit connection</p>
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  )
}
