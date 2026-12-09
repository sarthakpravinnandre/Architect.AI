'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { StructuralElement, StructuralLayout } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { generateStructuralSVG, downloadSVG } from '@/lib/svg-generator'
import {
  Download,
  Eye,
  EyeOff,
  ShieldCheck,
  Building2,
  CheckCircle2,
  ZoomIn,
  ZoomOut,
  Maximize,
  RotateCcw,
} from 'lucide-react'

interface StructuralOverlayProps {
  structural: StructuralLayout
  plotLength: number
  plotBreadth: number
  numFloors?: number
}

export function StructuralOverlay({
  structural,
  plotLength,
  plotBreadth,
  numFloors = 2,
}: StructuralOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const isDraggingRef = useRef(false)
  const dragStartRef = useRef({ x: 0, y: 0 })

  const [showColumns, setShowColumns] = useState(true)
  const [showBeams, setShowBeams] = useState(true)
  const [showWalls, setShowWalls] = useState(true)

  const [zoom, setZoom] = useState(1.0)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)

  const { columns, beams, walls, totalColumns, totalBeams, estimatedWeight } = structural

  const filteredElements: StructuralElement[] = [
    ...(showColumns ? columns : []),
    ...(showBeams ? beams : []),
    ...(showWalls ? walls : []),
  ]

  const svg = generateStructuralSVG(filteredElements, plotLength, plotBreadth)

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

  useEffect(() => {
    fitToScreen()
  }, [fitToScreen])

  // Drag Panning
  const handleMouseDown = (e: React.MouseEvent) => {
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

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    const factor = e.deltaY < 0 ? 1.12 : 0.88
    setZoom((z) => Math.max(0.25, Math.min(4.0, z * factor)))
  }

  const handleDownload = () => {
    downloadSVG(svg, `clarivo-structural-framing-${Date.now()}.svg`)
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
      {/* Top Floating Controls */}
      <div
        className="absolute top-3 inset-x-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center gap-1.5 bg-[#080d1a]/90 backdrop-blur-md p-1.5 rounded-xl border border-border/80 shadow-xl pointer-events-auto max-w-full">
          <Button
            variant={showColumns ? 'default' : 'outline'}
            size="sm"
            onClick={() => setShowColumns(!showColumns)}
            className="h-7 text-xs gap-1"
          >
            {showColumns ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
            Columns ({columns.length})
          </Button>

          <Button
            variant={showBeams ? 'default' : 'outline'}
            size="sm"
            onClick={() => setShowBeams(!showBeams)}
            className="h-7 text-xs gap-1"
          >
            {showBeams ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
            Beams ({beams.length})
          </Button>

          <Button
            variant={showWalls ? 'default' : 'outline'}
            size="sm"
            onClick={() => setShowWalls(!showWalls)}
            className="h-7 text-xs gap-1"
          >
            {showWalls ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
            Walls ({walls.length})
          </Button>
        </div>

        <div className="pointer-events-auto">
          <Button
            size="sm"
            variant="outline"
            onClick={handleDownload}
            className="h-8 gap-1.5 text-xs bg-[#080d1a]/90 backdrop-blur-md border-border/80 shadow-xl"
          >
            <Download className="w-3.5 h-3.5 text-primary" /> Export CAD (SVG)
          </Button>
        </div>
      </div>

      {/* Canvas Viewport */}
      <div
        className="w-full h-full flex items-center justify-center will-change-transform transition-transform duration-75 ease-out pointer-events-none"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: 'center center',
        }}
      >
        <div
          className="max-w-none max-h-none flex items-center justify-center filter drop-shadow-2xl"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </div>

      {/* Bottom Floating Zoom Controls */}
      <div
        className="absolute bottom-4 right-4 z-20 flex items-center gap-1 bg-[#080d1a]/90 backdrop-blur-md p-1 rounded-xl border border-border/80 shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => setZoom((z) => Math.max(0.25, z * 0.8))}
          className="p-1.5 rounded-lg text-muted-foreground hover:text-white hover:bg-card/80 transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>

        <button
          onClick={() => {
            setZoom(1.0)
            setPan({ x: 0, y: 0 })
          }}
          className="px-2 py-1 text-xs font-mono font-bold text-primary hover:bg-card/80 rounded transition-colors"
          title="Reset Zoom"
        >
          {Math.round(zoom * 100)}%
        </button>

        <button
          onClick={() => setZoom((z) => Math.min(4.0, z * 1.2))}
          className="p-1.5 rounded-lg text-muted-foreground hover:text-white hover:bg-card/80 transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        <div className="h-4 w-px bg-border/80 mx-0.5" />

        <button
          onClick={fitToScreen}
          className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-card/80 transition-colors flex items-center gap-1 text-xs font-semibold px-2"
          title="Fit View"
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
  )
}
