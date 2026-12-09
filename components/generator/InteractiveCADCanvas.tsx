'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { Room, LayerVisibility } from '@/lib/types'
import {
  generateFloorPlanSVG,
  downloadSVG,
  downloadPNG,
  BlueprintTheme,
} from '@/lib/svg-generator'
import { Button } from '@/components/ui/button'
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize,
  Download,
  FileImage,
  Printer,
  Layers,
  Palette,
  Eye,
  EyeOff,
  Move,
  Sparkles,
} from 'lucide-react'

interface InteractiveCADCanvasProps {
  rooms: Room[]
  plotLength: number
  plotBreadth: number
  numFloors: number
  selectedFloor?: number
  onFloorChange?: (floor: number) => void
}

export function InteractiveCADCanvas({
  rooms,
  plotLength,
  plotBreadth,
  numFloors,
  selectedFloor = 1,
  onFloorChange,
}: InteractiveCADCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const isDraggingRef = useRef(false)
  const dragStartRef = useRef({ x: 0, y: 0 })

  const [activeFloor, setActiveFloor] = useState(selectedFloor)
  const [zoom, setZoom] = useState(1.0)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [currentTheme, setCurrentTheme] = useState<BlueprintTheme>('dark-neon')

  const [layers, setLayers] = useState<LayerVisibility>({
    walls: true,
    dimensions: true,
    roomNames: true,
    roomAreas: true,
    grid: true,
    setbacks: true,
    furniture: true,
    doorsWindows: true,
  })

  // Synchronize active floor
  useEffect(() => {
    if (selectedFloor) setActiveFloor(selectedFloor)
  }, [selectedFloor])

  const handleFloorSelect = (floor: number) => {
    setActiveFloor(floor)
    onFloorChange?.(floor)
  }

  const toggleLayer = (key: keyof LayerVisibility) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  // Generate SVG string
  const svgString = generateFloorPlanSVG(
    rooms,
    plotLength,
    plotBreadth,
    activeFloor,
    layers,
    currentTheme
  )

  // Fit to screen calculation
  const fitToScreen = useCallback(() => {
    if (!containerRef.current) return
    const containerWidth = containerRef.current.clientWidth
    const containerHeight = containerRef.current.clientHeight

    const scale = 26
    const svgWidth = plotLength * scale + 130
    const svgHeight = plotBreadth * scale + 180

    const scaleX = (containerWidth * 0.88) / svgWidth
    const scaleY = (containerHeight * 0.88) / svgHeight
    const targetScale = Math.min(scaleX, scaleY, 1.25)

    setZoom(Math.max(0.35, Math.min(2.0, targetScale)))
    setPan({ x: 0, y: 0 })
  }, [plotLength, plotBreadth])

  // Initial fit on load or plot change
  useEffect(() => {
    fitToScreen()
  }, [fitToScreen, activeFloor])

  // Mouse Drag Panning Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    // Only drag with left click or middle click
    if (e.button !== 0 && e.button !== 1) return
    isDraggingRef.current = true
    setIsDragging(true)
    dragStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return
    setPan({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y,
    })
  }

  const handleMouseUp = () => {
    isDraggingRef.current = false
    setIsDragging(false)
  }

  // Smooth Mouse Wheel Zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    const zoomFactor = e.deltaY < 0 ? 1.12 : 0.88
    setZoom((prevZoom) => Math.max(0.25, Math.min(4.0, prevZoom * zoomFactor)))
  }

  const handleZoomIn = () => setZoom((z) => Math.min(4.0, z * 1.2))
  const handleZoomOut = () => setZoom((z) => Math.max(0.25, z * 0.8))
  const handleResetZoom = () => {
    setZoom(1.0)
    setPan({ x: 0, y: 0 })
  }

  // Export handlers
  const handleDownloadSVG = () => {
    downloadSVG(svgString, `clarivo-blueprint-L0${activeFloor}-${currentTheme}.svg`)
  }

  const handleDownloadPNG = () => {
    const bg =
      currentTheme === 'light-paper'
        ? '#ffffff'
        : currentTheme === 'classic-blueprint'
        ? '#0a214d'
        : '#080d1a'
    downloadPNG(svgString, `clarivo-blueprint-L0${activeFloor}-${currentTheme}.png`, bg)
  }

  const handlePrint = () => {
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Level 0${activeFloor} Architectural CAD Blueprint</title>
            <style>
              body { background: #080d1a; margin: 0; padding: 20px; display: flex; justify-content: center; align-items: center; }
              svg { max-width: 100%; height: auto; }
            </style>
          </head>
          <body>${svgString}</body>
        </html>
      `)
      printWindow.document.close()
      printWindow.focus()
      setTimeout(() => printWindow.print(), 300)
    }
  }

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
      className={`relative w-full h-full overflow-hidden select-none bg-[#050811] flex items-center justify-center @container ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      style={{ touchAction: 'none' }}
    >
      {/* 1. TOP FLOATING CAD TOOLBAR (Floor levels, Theme, and Layers) */}
      <div
        className="absolute top-3 inset-x-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* Left: Floor Level Switcher Pills */}
        <div className="flex flex-wrap items-center gap-1 bg-[#080d1a]/90 backdrop-blur-md p-1 rounded-xl border border-border/80 shadow-xl pointer-events-auto max-w-full">
          {Array.from({ length: numFloors }).map((_, idx) => {
            const fNum = idx + 1
            const isActive = activeFloor === fNum
            return (
              <button
                key={fNum}
                onClick={() => handleFloorSelect(fNum)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25'
                    : 'text-muted-foreground hover:text-foreground hover:bg-card/60'
                }`}
              >
                Level 0{fNum}
                <span className="hidden @md:inline">
                  {fNum === 1 ? ' (Ground)' : fNum === 2 ? ' (First)' : ' (Penthouse)'}
                </span>
              </button>
            )
          })}
        </div>

        {/* Right: Theme Selector & Layer Toggles */}
        <div className="flex items-center gap-2 pointer-events-auto flex-wrap max-w-full">
          {/* Blueprint Theme Picker */}
          <div className="flex flex-wrap items-center gap-1 bg-[#080d1a]/90 backdrop-blur-md p-1 rounded-xl border border-border/80 shadow-xl max-w-full">
            {[
              { key: 'dark-neon' as BlueprintTheme, label: 'Dark Neon' },
              { key: 'classic-blueprint' as BlueprintTheme, label: 'Classic Blue' },
              { key: 'monochrome-cad' as BlueprintTheme, label: 'Charcoal CAD' },
              { key: 'light-paper' as BlueprintTheme, label: 'White Paper' },
            ].map((th) => (
              <button
                key={th.key}
                onClick={() => setCurrentTheme(th.key)}
                className={`px-2 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap transition-all ${
                  currentTheme === th.key
                    ? 'bg-primary text-primary-foreground font-bold shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {th.label}
              </button>
            ))}
          </div>

          {/* Layer Visibility Pills */}
          <div className="hidden @3xl:flex items-center gap-1 bg-[#080d1a]/90 backdrop-blur-md p-1 rounded-xl border border-border/80 shadow-xl text-[11px]">
            {[
              { key: 'furniture', label: 'Furniture' },
              { key: 'doorsWindows', label: 'Doors/Windows' },
              { key: 'dimensions', label: 'Dimensions' },
              { key: 'roomNames', label: 'Labels' },
              { key: 'roomAreas', label: 'Areas' },
              { key: 'setbacks', label: 'Setbacks' },
            ].map(({ key, label }) => {
              const active = layers[key as keyof LayerVisibility]
              return (
                <button
                  key={key}
                  onClick={() => toggleLayer(key as keyof LayerVisibility)}
                  className={`px-2 py-0.5 rounded text-[11px] transition-colors ${
                    active
                      ? 'bg-primary/20 text-primary font-semibold border border-primary/40'
                      : 'text-muted-foreground hover:text-foreground opacity-60'
                  }`}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* 2. THE CAD BLUEPRINT CANVAS (Transformed via Pan & Zoom) */}
      <div
        className="w-full h-full flex items-center justify-center will-change-transform transition-transform duration-75 ease-out pointer-events-none"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: 'center center',
        }}
      >
        <div
          className="max-w-none max-h-none flex items-center justify-center filter drop-shadow-2xl"
          dangerouslySetInnerHTML={{ __html: svgString }}
        />
      </div>

      {/* 3. BOTTOM FLOATING EXPORT, HINT & ZOOM HUD */}
      <div
        className="absolute bottom-3 inset-x-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* Export Toolbar */}
        <div className="flex items-center gap-1 bg-[#080d1a]/90 backdrop-blur-md p-1 rounded-xl border border-border/80 shadow-xl pointer-events-auto">
          <Button
            size="sm"
            variant="ghost"
            onClick={handleDownloadSVG}
            className="h-7 px-2 text-xs text-muted-foreground hover:text-primary gap-1"
            title="Download Vector SVG"
          >
            <Download className="w-3.5 h-3.5 text-primary" />
            <span>SVG</span>
          </Button>

          <Button
            size="sm"
            variant="ghost"
            onClick={handleDownloadPNG}
            className="h-7 px-2 text-xs text-muted-foreground hover:text-accent gap-1"
            title="Download High-Res PNG"
          >
            <FileImage className="w-3.5 h-3.5 text-accent" />
            <span>PNG</span>
          </Button>

          <Button
            size="sm"
            variant="ghost"
            onClick={handlePrint}
            className="h-7 px-2 text-xs text-muted-foreground hover:text-white gap-1 hidden @md:flex"
            title="Print CAD Drawing"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </Button>
        </div>

        {/* Navigation Hint Pill */}
        <div className="hidden @2xl:flex items-center gap-1.5 text-[10px] text-muted-foreground bg-background/60 backdrop-blur px-3 py-1 rounded-full border border-border/40 font-mono pointer-events-none">
          <Move className="w-3 h-3 text-primary animate-pulse" />
          <span>Click & Drag to Pan • Mouse Wheel to Zoom</span>
        </div>

        {/* Zoom & Pan HUD Controls */}
        <div className="flex items-center gap-1 bg-[#080d1a]/90 backdrop-blur-md p-1 rounded-xl border border-border/80 shadow-2xl pointer-events-auto ml-auto">
          <button
            onClick={handleZoomOut}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-white hover:bg-card/80 transition-colors"
            title="Zoom Out (Scroll Down)"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleResetZoom}
            className="px-1.5 py-1 text-xs font-mono font-bold text-primary hover:bg-card/80 rounded transition-colors"
            title="Reset to 100% Zoom"
          >
            {Math.round(zoom * 100)}%
          </button>

          <button
            onClick={handleZoomIn}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-white hover:bg-card/80 transition-colors"
            title="Zoom In (Scroll Up)"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <div className="h-4 w-px bg-border/80 mx-0.5" />

          <button
            onClick={fitToScreen}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-card/80 transition-colors flex items-center gap-1 text-xs font-semibold px-2"
            title="Fit Blueprint to Screen"
          >
            <Maximize className="w-3.5 h-3.5 text-primary" />
            <span className="hidden @sm:inline">Fit View</span>
          </button>

          <button
            onClick={fitToScreen}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-white hover:bg-card/80 transition-colors"
            title="Recenter Drawing"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
