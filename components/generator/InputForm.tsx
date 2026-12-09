'use client'

import { useState } from 'react'
import { PlotInput, PlotType, Direction } from '@/lib/types'
import { PLOT_PRESETS, calculateSetbacks } from '@/lib/layout-algorithms'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Slider } from '@/components/ui/slider'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Building2,
  Compass,
  Layers,
  Sparkles,
  RefreshCw,
  Maximize2,
  CheckCircle2,
  Sliders,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'

interface InputFormProps {
  onGenerate: (input: PlotInput) => void
  isLoading?: boolean
  initialValues?: Partial<PlotInput>
}

export function InputForm({
  onGenerate,
  isLoading = false,
  initialValues = {},
}: InputFormProps) {
  const [length, setLength] = useState<number>(initialValues.length || 30)
  const [breadth, setBreadth] = useState<number>(initialValues.breadth || 40)
  const [plotType, setPlotType] = useState<PlotType>(initialValues.plotType || 'villa')
  const [numFloors, setNumFloors] = useState<number>(initialValues.numFloors || 2)
  const [facing, setFacing] = useState<Direction>(initialValues.facing || 'Northeast')
  const [selectedPreset, setSelectedPreset] = useState<string>(initialValues.presetName || 'Modern Executive Villa')

  const totalAreaSqm = length * breadth
  const totalAreaSqft = Math.round(totalAreaSqm * 10.7639)
  const setbacks = calculateSetbacks(length, breadth)
  const buildableLength = Math.max(0, length - setbacks.front - setbacks.rear)
  const buildableBreadth = Math.max(0, breadth - setbacks.left - setbacks.right)
  const buildableArea = Math.round(buildableLength * buildableBreadth)

  const handleApplyPreset = (preset: typeof PLOT_PRESETS[0]) => {
    setSelectedPreset(preset.name)
    setLength(preset.input.length)
    setBreadth(preset.input.breadth)
    setPlotType(preset.input.plotType)
    setNumFloors(preset.input.numFloors)
    if (preset.input.facing) setFacing(preset.input.facing)

    onGenerate({
      length: preset.input.length,
      breadth: preset.input.breadth,
      plotType: preset.input.plotType,
      numFloors: preset.input.numFloors,
      facing: preset.input.facing || 'Northeast',
      presetName: preset.name,
    })
  }

  const handleLengthChange = (val: number) => {
    const valid = Math.max(5, val)
    setLength(valid)
    setSelectedPreset('Custom')
  }

  const handleBreadthChange = (val: number) => {
    const valid = Math.max(5, val)
    setBreadth(valid)
    setSelectedPreset('Custom')
  }

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    onGenerate({
      length,
      breadth,
      plotType,
      numFloors,
      facing,
      presetName: selectedPreset,
    })
  }

  // Dynamic slider range calculation (no artificial upper limits)
  const lengthSliderMax = Math.max(100, Math.ceil(length * 1.4))
  const breadthSliderMax = Math.max(100, Math.ceil(breadth * 1.4))

  return (
    <form onSubmit={handleSubmit} className="flex flex-col h-full bg-[#080d1a] text-foreground">
      {/* Sidebar Header */}
      <div className="p-3.5 border-b border-border/80 bg-[#0b1322] flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-primary" />
          <h3 className="font-bold text-xs text-white uppercase tracking-wider">Site Parameters</h3>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
          {totalAreaSqm.toLocaleString()} m²
        </span>
      </div>

      {/* Scrollable Controls */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4 text-xs">
        {/* 1. Architectural Presets */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold text-primary flex items-center gap-1.5 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-primary" /> Architectural Presets
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {PLOT_PRESETS.map((preset) => {
              const isSelected = selectedPreset === preset.name
              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className={`p-2.5 rounded-lg border text-left transition-all ${
                    isSelected
                      ? 'border-primary bg-primary/15 text-white shadow-sm shadow-primary/20'
                      : 'border-border/60 bg-card/40 hover:border-border text-foreground/80'
                  }`}
                >
                  <p className="font-bold text-[11px] truncate leading-tight">{preset.name}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 font-mono">
                    {preset.input.length}m×{preset.input.breadth}m • {preset.input.numFloors}F
                  </p>
                </button>
              )
            })}
          </div>
        </div>

        {/* 2. Site Footprint Aspect Box */}
        <div className="p-3 rounded-xl bg-[#050811] border border-border/80 space-y-2">
          <div className="flex justify-between items-center text-[11px]">
            <span className="text-muted-foreground">Plot Footprint</span>
            <span className="font-mono text-primary font-bold">{totalAreaSqm.toLocaleString()} m² ({totalAreaSqft.toLocaleString()} sq.ft)</span>
          </div>

          {/* Scaled Preview Box */}
          <div className="w-full h-24 bg-[#0b1322] rounded-lg border border-border/60 flex items-center justify-center p-2 relative">
            <div
              className="border-2 border-primary bg-primary/10 rounded flex flex-col items-center justify-center transition-all duration-300 relative"
              style={{
                width: `${Math.min(100, Math.max(35, (length / Math.max(length, breadth)) * 85))}%`,
                height: `${Math.min(100, Math.max(35, (breadth / Math.max(length, breadth)) * 85))}%`,
              }}
            >
              <span className="text-[9px] font-mono text-primary font-bold">{numFloors} STOREY</span>
              <span className="text-[8px] text-muted-foreground font-mono">{buildableArea.toLocaleString()} m²</span>
            </div>
            <span className="absolute top-1 text-[8px] text-muted-foreground font-mono">NORTH ({length}m)</span>
            <span className="absolute right-1 text-[8px] text-muted-foreground font-mono rotate-90">EAST ({breadth}m)</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[10px] text-muted-foreground pt-1 border-t border-border/30">
            <div>Buildable: <span className="font-bold text-foreground">{buildableArea.toLocaleString()} m²</span></div>
            <div>Coverage: <span className="font-bold text-accent">{totalAreaSqm > 0 ? Math.round((buildableArea / totalAreaSqm) * 100) : 0}%</span></div>
          </div>
        </div>

        {/* 3. Manual Number Inputs & Dynamic Sliders (No Limits) */}
        <div className="space-y-3.5 p-3 rounded-xl bg-card/40 border border-border/60">
          {/* Plot Length Control */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs text-muted-foreground">Plot Length (North–South)</label>
              <div className="flex items-center gap-1">
                <Input
                  type="number"
                  min="5"
                  max="2000"
                  step="1"
                  value={length}
                  onChange={(e) => handleLengthChange(parseFloat(e.target.value) || 5)}
                  className="w-20 h-7 text-right font-mono font-bold text-primary bg-[#050811] border-border/80 text-xs px-2 focus-visible:ring-primary"
                />
                <span className="text-[11px] font-mono text-muted-foreground">m</span>
              </div>
            </div>

            <Slider
              value={[length]}
              onValueChange={(val) => handleLengthChange(val[0])}
              min={5}
              max={lengthSliderMax}
              step={1}
              className="py-1"
            />

            {/* Quick jump pills */}
            <div className="flex flex-wrap items-center gap-1 text-[10px] text-muted-foreground justify-end">
              <span>Quick:</span>
              {[20, 30, 50, 100, 200].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => handleLengthChange(v)}
                  className={`px-1.5 py-0.5 rounded border transition-colors ${
                    length === v ? 'bg-primary/20 text-primary border-primary/40 font-bold' : 'border-border/60 hover:bg-card'
                  }`}
                >
                  {v}m
                </button>
              ))}
            </div>
          </div>

          <div className="h-px bg-border/40" />

          {/* Plot Breadth Control */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs text-muted-foreground">Plot Breadth (East–West)</label>
              <div className="flex items-center gap-1">
                <Input
                  type="number"
                  min="5"
                  max="2000"
                  step="1"
                  value={breadth}
                  onChange={(e) => handleBreadthChange(parseFloat(e.target.value) || 5)}
                  className="w-20 h-7 text-right font-mono font-bold text-primary bg-[#050811] border-border/80 text-xs px-2 focus-visible:ring-primary"
                />
                <span className="text-[11px] font-mono text-muted-foreground">m</span>
              </div>
            </div>

            <Slider
              value={[breadth]}
              onValueChange={(val) => handleBreadthChange(val[0])}
              min={5}
              max={breadthSliderMax}
              step={1}
              className="py-1"
            />

            {/* Quick jump pills */}
            <div className="flex flex-wrap items-center gap-1 text-[10px] text-muted-foreground justify-end">
              <span>Quick:</span>
              {[20, 40, 60, 100, 200].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => handleBreadthChange(v)}
                  className={`px-1.5 py-0.5 rounded border transition-colors ${
                    breadth === v ? 'bg-primary/20 text-primary border-primary/40 font-bold' : 'border-border/60 hover:bg-card'
                  }`}
                >
                  {v}m
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4. Building Typology & Storeys */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Typology</label>
            <Select
              value={plotType}
              onValueChange={(val) => {
                setPlotType(val as PlotType)
                setSelectedPreset('Custom')
              }}
            >
              <SelectTrigger className="bg-card/60 border-border/80 text-xs h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border text-xs">
                <SelectItem value="villa">Luxury Villa</SelectItem>
                <SelectItem value="residential">Modern Residence</SelectItem>
                <SelectItem value="commercial">Commercial Hub</SelectItem>
                <SelectItem value="townhouse">Townhouse</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Storeys</label>
            <Select
              value={numFloors.toString()}
              onValueChange={(val) => {
                setNumFloors(parseInt(val))
                setSelectedPreset('Custom')
              }}
            >
              <SelectTrigger className="bg-card/60 border-border/80 text-xs h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border text-xs">
                <SelectItem value="1">G (1 Storey)</SelectItem>
                <SelectItem value="2">G + 1 (2 Storeys)</SelectItem>
                <SelectItem value="3">G + 2 (3 Storeys)</SelectItem>
                <SelectItem value="4">G + 3 (4 Storeys)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* 5. Entrance Facing Direction */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
            <Compass className="w-3 h-3 text-primary" /> Entrance Direction (Vastu)
          </label>
          <Select value={facing} onValueChange={(val) => setFacing(val as Direction)}>
            <SelectTrigger className="bg-card/60 border-border/80 text-xs h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border text-xs">
              <SelectItem value="Northeast">Northeast (Ishanya — Auspicious)</SelectItem>
              <SelectItem value="North">North (Kuber — Wealth)</SelectItem>
              <SelectItem value="East">East (Indra — Solar Prana)</SelectItem>
              <SelectItem value="West">West (Varuna — Stability)</SelectItem>
              <SelectItem value="Northwest">Northwest (Vayu — Air)</SelectItem>
              <SelectItem value="Southeast">Southeast (Agni — Fire)</SelectItem>
              <SelectItem value="South">South (Yama)</SelectItem>
              <SelectItem value="Southwest">Southwest (Nirriti)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Generate Button at Bottom */}
      <div className="p-3 border-t border-border/80 bg-[#0b1322] flex-shrink-0">
        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs h-10 shadow-lg shadow-primary/20 gap-2"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Synthesizing Model...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>Update Workspace Model</span>
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
