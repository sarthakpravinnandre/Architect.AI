'use client'

import { useState } from 'react'
import { Room, VastuCompliance, Direction } from '@/lib/types'
import { calculateVastuCompliance, VASTU_ZONES } from '@/lib/vastu-calculator'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Compass,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Droplets,
  Wind,
  Mountain,
  Sun,
  ShieldCheck,
} from 'lucide-react'

interface VastuPanelProps {
  rooms: Room[]
  plotLength: number
  plotBreadth: number
  initialFacing?: Direction
  onApply?: (compliance: VastuCompliance) => void
}

export function VastuPanel({
  rooms,
  plotLength,
  plotBreadth,
  initialFacing = 'Northeast',
  onApply,
}: VastuPanelProps) {
  const [entrance, setEntrance] = useState<Direction>(initialFacing)
  const [selectedZone, setSelectedZone] = useState<Direction>('Northeast')

  const compliance = calculateVastuCompliance(rooms, plotLength, plotBreadth, entrance)

  const handleDirectionChange = (val: Direction) => {
    setEntrance(val)
    const newComp = calculateVastuCompliance(rooms, plotLength, plotBreadth, val)
    onApply?.(newComp)
  }

  const scoreColor =
    compliance.score >= 80
      ? 'text-accent border-accent/40 bg-accent/10'
      : compliance.score >= 65
      ? 'text-primary border-primary/40 bg-primary/10'
      : 'text-[#ffd700] border-[#ffd700]/40 bg-[#ffd700]/10'

  const activeZoneInfo = VASTU_ZONES[selectedZone]
  const occupyingRooms = rooms.filter((r) => r.zone === selectedZone)

  return (
    <div className="space-y-4 @container">
      {/* Top Header */}
      <div className="flex flex-col @xl:flex-row justify-between items-start @xl:items-center gap-3 bg-card/60 p-3.5 @lg:p-4 rounded-xl border border-border/80">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Compass className="w-4 h-4 @lg:w-5 @lg:h-5 text-primary shrink-0" />
            <h3 className="text-sm @lg:text-lg font-bold text-white tracking-tight leading-snug">
              Vastu Shastra Spatial Orientation Engine
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-accent/10 text-accent border border-accent/20 inline-flex items-center gap-1 whitespace-nowrap">
              <ShieldCheck className="w-3 h-3 shrink-0" /> Vedic Energy Harmony
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Real-time compliance analysis against traditional 8-cardinal directional energy nodes
          </p>
        </div>

        {/* Entrance Selector */}
        <div className="flex flex-wrap items-center justify-between gap-2 w-full @xl:w-auto shrink-0">
          <span className="text-xs text-muted-foreground whitespace-nowrap">Main Entrance:</span>
          <Select value={entrance} onValueChange={(val) => handleDirectionChange(val as Direction)}>
            <SelectTrigger className="w-full @sm:w-44 bg-background/80 border-border/80 text-xs h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border text-xs">
              <SelectItem value="Northeast">Northeast (Ishanya)</SelectItem>
              <SelectItem value="North">North (Kuber)</SelectItem>
              <SelectItem value="East">East (Indra)</SelectItem>
              <SelectItem value="West">West (Varuna)</SelectItem>
              <SelectItem value="Northwest">Northwest (Vayu)</SelectItem>
              <SelectItem value="Southeast">Southeast (Agni)</SelectItem>
              <SelectItem value="South">South (Yama)</SelectItem>
              <SelectItem value="Southwest">Southwest (Nirriti)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Main Score & Compass Grid */}
      <div className="grid grid-cols-1 @2xl:grid-cols-3 gap-4">
        {/* Score Card */}
        <div className="glass-panel p-4 rounded-xl border border-border/80 flex flex-col justify-between min-w-0">
          <div>
            <span className="text-xs uppercase font-semibold text-muted-foreground">Overall Vastu Score</span>
            <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl @lg:text-4xl font-extrabold font-mono text-white">{compliance.score}</span>
                <span className="text-sm text-muted-foreground font-mono">/ 100</span>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border shrink-0 ${scoreColor}`}>
                {compliance.score >= 80 ? 'EXCELLENT' : compliance.score >= 65 ? 'GOOD' : 'BALANCED'}
              </span>
            </div>

            {/* Score Progress Bar */}
            <div className="w-full bg-background/80 rounded-full h-2 mt-3.5 overflow-hidden border border-border/40">
              <div
                className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500 rounded-full"
                style={{ width: `${compliance.score}%` }}
              />
            </div>

            {/* Checklist summary */}
            <div className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between items-center gap-2 p-2 rounded bg-background/40">
                <span className="text-muted-foreground min-w-0 truncate">Entrance Direction</span>
                <span className={`shrink-0 whitespace-nowrap ${compliance.details.entranceDirection ? 'text-accent font-semibold' : 'text-muted-foreground'}`}>
                  {compliance.details.entranceDirection ? '✓ Auspicious' : 'Neutral'}
                </span>
              </div>
              <div className="flex justify-between items-center gap-2 p-2 rounded bg-background/40">
                <span className="text-muted-foreground min-w-0 truncate">Kitchen (Agni Node)</span>
                <span className={`shrink-0 whitespace-nowrap ${compliance.details.kitchenPlacement ? 'text-accent font-semibold' : 'text-[#ffd700]'}`}>
                  {compliance.details.kitchenPlacement ? '✓ Southeast Aligned' : 'Review Location'}
                </span>
              </div>
              <div className="flex justify-between items-center gap-2 p-2 rounded bg-background/40">
                <span className="text-muted-foreground min-w-0 truncate">Master Suite (Earth Node)</span>
                <span className={`shrink-0 whitespace-nowrap ${compliance.details.bedroomPlacement ? 'text-accent font-semibold' : 'text-muted-foreground'}`}>
                  {compliance.details.bedroomPlacement ? '✓ Southwest Aligned' : 'Standard'}
                </span>
              </div>
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground pt-3 mt-3 border-t border-border/40">
            Harmonizes architectural spatial layout with 5 natural elements (Pancha Bhoota).
          </p>
        </div>

        {/* Interactive 8-Directional Compass Wheel */}
        <div className="@2xl:col-span-2 glass-panel p-3.5 @lg:p-4 rounded-xl border border-border/80 flex flex-col justify-between min-w-0">
          <div>
            <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
              <span className="text-[11px] uppercase font-semibold text-muted-foreground">
                8-Directional Energy Matrix (Click to inspect zone)
              </span>
              <span className="text-xs font-mono text-primary font-bold whitespace-nowrap">{selectedZone} Corner</span>
            </div>

            {/* 8 Direction Grid Buttons */}
            <div className="grid grid-cols-3 gap-1.5 @sm:gap-2">
              {[
                { zone: 'Northwest' as Direction, element: 'Air (Vayu)', icon: Wind },
                { zone: 'North' as Direction, element: 'Water (Jal)', icon: Droplets },
                { zone: 'Northeast' as Direction, element: 'Water/Ether', icon: Sparkles },
                { zone: 'West' as Direction, element: 'Water/Wind', icon: Compass },
                { zone: 'Northeast' as Direction, element: 'Brahmasthana', icon: Mountain, center: true },
                { zone: 'East' as Direction, element: 'Sun (Surya)', icon: Sun },
                { zone: 'Southwest' as Direction, element: 'Earth (Prithvi)', icon: Mountain },
                { zone: 'South' as Direction, element: 'Discipline', icon: ShieldCheck },
                { zone: 'Southeast' as Direction, element: 'Fire (Agni)', icon: Flame },
              ].map((item, idx) => {
                if (item.center) {
                  return (
                    <div key="center" className="flex flex-col items-center justify-center p-1.5 @sm:p-2 rounded-lg bg-[#050811] border border-primary/20 text-center min-w-0 overflow-hidden">
                      <span className="text-[8px] @sm:text-[9px] font-bold text-primary font-mono leading-tight break-words w-full">BRAHMASTHAN</span>
                      <span className="text-[8px] @sm:text-[9px] text-muted-foreground leading-tight mt-0.5">Central Core</span>
                    </div>
                  )
                }

                const isSelected = selectedZone === item.zone
                const Icon = item.icon
                const zoneRooms = rooms.filter((r) => r.zone === item.zone)

                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedZone(item.zone)}
                    className={`p-2 @sm:p-2.5 rounded-lg border text-left transition-all flex flex-col justify-between min-w-0 overflow-hidden ${
                      isSelected
                        ? 'border-primary bg-primary/15 text-white shadow-md shadow-primary/20'
                        : 'border-border/60 bg-card/40 hover:border-border text-foreground/80'
                    }`}
                  >
                    <div className="flex justify-between items-center gap-1 w-full">
                      <span className="font-bold text-[10px] @sm:text-[11px] truncate">{item.zone}</span>
                      <Icon className={`w-3 h-3 @sm:w-3.5 @sm:h-3.5 shrink-0 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`} />
                    </div>
                    <span className="text-[9px] @sm:text-[10px] text-muted-foreground mt-1 truncate w-full">
                      {zoneRooms.length > 0 ? zoneRooms[0].name.split(' ')[0] : item.element}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Selected Zone Detail Callout */}
          <div className="mt-3 p-3 rounded-lg bg-background/50 border border-border/60 text-xs">
            <div className="flex flex-wrap justify-between items-center gap-1">
              <span className="font-bold text-primary">{selectedZone}: {activeZoneInfo.element}</span>
              <span className="text-[11px] text-muted-foreground">Governed by {activeZoneInfo.deity}</span>
            </div>
            <p className="text-muted-foreground text-[11px] mt-1">{activeZoneInfo.description}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-semibold text-foreground">Current Spaces:</span>
              <span className="text-accent font-medium">
                {occupyingRooms.length > 0 ? occupyingRooms.map((r) => r.name).join(', ') : 'Open Corridor'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Actionable Vastu Recommendations */}
      <div className="glass-panel p-4 rounded-xl border border-border/80 space-y-3">
        <h4 className="text-xs uppercase font-semibold text-muted-foreground flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-primary" /> Actionable Architectural Recommendations
        </h4>

        <div className="grid grid-cols-1 @xl:grid-cols-2 gap-2.5">
          {compliance.recommendations.map((rec, idx) => (
            <div key={idx} className="p-3 rounded-lg bg-background/50 border border-border/40 flex items-start gap-2.5 text-xs">
              <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
              <span className="text-foreground/90">{rec}</span>
            </div>
          ))}
          {compliance.recommendations.length === 0 && (
            <div className="p-3 rounded-lg bg-background/50 border border-border/40 text-xs text-accent">
              ✓ All major spatial zones are in optimal alignment with traditional Vastu Shastra principles.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
