'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { Room } from '@/lib/types'
import { Button } from '@/components/ui/button'
import {
  RotateCw,
  Maximize,
  Layers,
  Box,
  Eye,
  Sparkles,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Move,
} from 'lucide-react'

interface ThreeDPreviewProps {
  rooms: Room[]
  plotLength: number
  plotBreadth: number
  numFloors: number
}

type ViewPreset = 'iso' | 'front' | 'side' | 'top'

export function ThreeDPreview({
  rooms,
  plotLength,
  plotBreadth,
  numFloors,
}: ThreeDPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isDraggingRef = useRef(false)
  const dragModeRef = useRef<'orbit' | 'pan'>('orbit')
  const lastMousePosRef = useRef({ x: 0, y: 0 })

  const [rotation, setRotation] = useState({ x: 0.55, y: 0.78 })
  const [zoom, setZoom] = useState(1.0)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [exploded, setExploded] = useState(false)
  const [renderMode, setRenderMode] = useState<'solid' | 'wireframe'>('solid')
  const [preset, setPreset] = useState<ViewPreset>('iso')
  const [isDragging, setIsDragging] = useState(false)

  const FLOOR_HEIGHT_M = 3.2

  // Reset to presets
  const applyPreset = (p: ViewPreset) => {
    setPreset(p)
    if (p === 'iso') setRotation({ x: 0.55, y: 0.78 })
    else if (p === 'front') setRotation({ x: 0.05, y: 0.0 })
    else if (p === 'side') setRotation({ x: 0.05, y: Math.PI / 2 })
    else if (p === 'top') setRotation({ x: Math.PI / 2 - 0.05, y: 0.0 })
  }

  const fitToView = useCallback(() => {
    setZoom(1.0)
    setPan({ x: 0, y: 0 })
    setRotation({ x: 0.55, y: 0.78 })
    setPreset('iso')
  }, [])

  // Auto-resize canvas on mount & window resize
  useEffect(() => {
    const handleResize = () => {
      if (!containerRef.current || !canvasRef.current) return
      canvasRef.current.width = containerRef.current.clientWidth
      canvasRef.current.height = containerRef.current.clientHeight
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Draw 3D Isometric View on Canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    if (width === 0 || height === 0) return

    // Clear with Dark Navy Canvas Background
    ctx.fillStyle = '#050811'
    ctx.fillRect(0, 0, width, height)

    // Background CAD Grid
    ctx.strokeStyle = 'rgba(0, 217, 255, 0.04)'
    ctx.lineWidth = 1
    const gridSize = 28
    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
      ctx.stroke()
    }
    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
      ctx.stroke()
    }

    const centerX = width / 2 + pan.x
    const centerY = height / 2 + 20 + pan.y

    // Scale calculation with dynamic Zoom
    const maxDim = Math.max(plotLength, plotBreadth, numFloors * 5)
    const baseScale = (Math.min(width, height) * 0.38) / maxDim
    const scale = baseScale * zoom

    const rotX = rotation.x
    const rotY = rotation.y

    // 3D Isometric Projection Helper
    const project = (x: number, y: number, z: number) => {
      const cx = (x - plotLength / 2) * scale
      const cz = (y - plotBreadth / 2) * scale
      const cy = -z * scale

      // Rotate Y
      const cosY = Math.cos(rotY)
      const sinY = Math.sin(rotY)
      const x1 = cx * cosY + cz * sinY
      const z1 = -cx * sinY + cz * cosY

      // Rotate X
      const cosX = Math.cos(rotX)
      const sinX = Math.sin(rotX)
      const y2 = cy * cosX - z1 * sinX
      const z2 = cy * sinX + z1 * cosX

      return {
        px: centerX + x1,
        py: centerY + y2,
        depth: z2,
      }
    }

    // 1. Draw Ground Plane
    const groundP1 = project(0, 0, 0)
    const groundP2 = project(plotLength, 0, 0)
    const groundP3 = project(plotLength, plotBreadth, 0)
    const groundP4 = project(0, plotBreadth, 0)

    ctx.beginPath()
    ctx.moveTo(groundP1.px, groundP1.py)
    ctx.lineTo(groundP2.px, groundP2.py)
    ctx.lineTo(groundP3.px, groundP3.py)
    ctx.lineTo(groundP4.px, groundP4.py)
    ctx.closePath()
    ctx.fillStyle = 'rgba(11, 19, 34, 0.9)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(0, 217, 255, 0.35)'
    ctx.lineWidth = 1.5
    ctx.stroke()

    // 2. Draw Floor Slabs & Extruded Volumes
    const explodeGap = exploded ? 4.8 : 0

    for (let f = 1; f <= numFloors; f++) {
      const baseZ = (f - 1) * (FLOOR_HEIGHT_M + explodeGap)
      const topZ = baseZ + FLOOR_HEIGHT_M

      const floorRooms = rooms.filter((r) => r.floor === f)

      // Draw Floor Slab Base
      const slabP1 = project(0, 0, baseZ)
      const slabP2 = project(plotLength, 0, baseZ)
      const slabP3 = project(plotLength, plotBreadth, baseZ)
      const slabP4 = project(0, plotBreadth, baseZ)

      ctx.beginPath()
      ctx.moveTo(slabP1.px, slabP1.py)
      ctx.lineTo(slabP2.px, slabP2.py)
      ctx.lineTo(slabP3.px, slabP3.py)
      ctx.lineTo(slabP4.px, slabP4.py)
      ctx.closePath()
      ctx.fillStyle = f === 1 ? 'rgba(15, 25, 45, 0.95)' : 'rgba(12, 20, 38, 0.85)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(0, 217, 255, 0.5)'
      ctx.lineWidth = 1.5
      ctx.stroke()

      // Draw Room Extruded Boxes
      floorRooms.forEach((room) => {
        const rx = room.x
        const ry = room.y
        const rw = room.width
        const rh = room.height

        const p1 = project(rx, ry, baseZ)
        const p2 = project(rx + rw, ry, baseZ)
        const p3 = project(rx + rw, ry + rh, baseZ)
        const p4 = project(rx, ry + rh, baseZ)

        const t1 = project(rx, ry, topZ)
        const t2 = project(rx + rw, ry, topZ)
        const t3 = project(rx + rw, ry + rh, topZ)
        const t4 = project(rx, ry + rh, topZ)

        // Color coding by room type
        let wallFill = 'rgba(0, 217, 255, 0.12)'
        let roofFill = 'rgba(0, 217, 255, 0.22)'
        let edgeStroke = 'rgba(0, 217, 255, 0.7)'

        if (room.type === 'master_bedroom' || room.type === 'bedroom') {
          wallFill = 'rgba(168, 85, 247, 0.15)'
          roofFill = 'rgba(168, 85, 247, 0.25)'
          edgeStroke = 'rgba(168, 85, 247, 0.8)'
        } else if (room.type === 'kitchen' || room.type === 'dining') {
          wallFill = 'rgba(234, 179, 8, 0.15)'
          roofFill = 'rgba(234, 179, 8, 0.25)'
          edgeStroke = 'rgba(234, 179, 8, 0.8)'
        } else if (room.type === 'living') {
          wallFill = 'rgba(0, 255, 136, 0.15)'
          roofFill = 'rgba(0, 255, 136, 0.25)'
          edgeStroke = 'rgba(0, 255, 136, 0.8)'
        } else if (room.type === 'parking' || room.type === 'balcony' || room.type === 'terrace') {
          wallFill = 'rgba(59, 130, 246, 0.10)'
          roofFill = 'rgba(59, 130, 246, 0.18)'
          edgeStroke = 'rgba(59, 130, 246, 0.6)'
        }

        if (renderMode === 'wireframe') {
          wallFill = 'transparent'
          roofFill = 'transparent'
        }

        // Draw Side Walls
        const drawQuad = (
          a: { px: number; py: number },
          b: { px: number; py: number },
          c: { px: number; py: number },
          d: { px: number; py: number }
        ) => {
          ctx.beginPath()
          ctx.moveTo(a.px, a.py)
          ctx.lineTo(b.px, b.py)
          ctx.lineTo(c.px, c.py)
          ctx.lineTo(d.px, d.py)
          ctx.closePath()
          if (renderMode === 'solid') {
            ctx.fillStyle = wallFill
            ctx.fill()
          }
          ctx.strokeStyle = edgeStroke
          ctx.lineWidth = 1.2
          ctx.stroke()
        }

        drawQuad(p1, p2, t2, t1)
        drawQuad(p2, p3, t3, t2)
        drawQuad(p3, p4, t4, t3)
        drawQuad(p4, p1, t1, t4)

        // Draw Top Roof Plane
        ctx.beginPath()
        ctx.moveTo(t1.px, t1.py)
        ctx.lineTo(t2.px, t2.py)
        ctx.lineTo(t3.px, t3.py)
        ctx.lineTo(t4.px, t4.py)
        ctx.closePath()
        if (renderMode === 'solid') {
          ctx.fillStyle = roofFill
          ctx.fill()
        }
        ctx.strokeStyle = edgeStroke
        ctx.lineWidth = 1.5
        ctx.stroke()

        // Room Label in 3D
        if (zoom >= 0.7) {
          const centerTop = project(rx + rw / 2, ry + rh / 2, topZ + 0.1)
          ctx.fillStyle = '#ffffff'
          ctx.font = 'bold 9px Inter, sans-serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(room.name, centerTop.px, centerTop.py)
        }
      })
    }
  }, [rooms, plotLength, plotBreadth, numFloors, rotation, zoom, pan, exploded, renderMode])

  // Mouse Orbit & Pan Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true
    setIsDragging(true)
    dragModeRef.current = e.button === 2 || e.shiftKey ? 'pan' : 'orbit'
    lastMousePosRef.current = { x: e.clientX, y: e.clientY }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return
    const dx = e.clientX - lastMousePosRef.current.x
    const dy = e.clientY - lastMousePosRef.current.y
    lastMousePosRef.current = { x: e.clientX, y: e.clientY }

    if (dragModeRef.current === 'pan') {
      setPan((p) => ({ x: p.x + dx, y: p.y + dy }))
    } else {
      setRotation((r) => ({
        x: Math.max(0.05, Math.min(Math.PI / 2 - 0.05, r.x + dy * 0.008)),
        y: r.y + dx * 0.008,
      }))
    }
  }

  const handleMouseUp = () => {
    isDraggingRef.current = false
    setIsDragging(false)
  }

  // Smooth Mouse Wheel Zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    const factor = e.deltaY < 0 ? 1.12 : 0.88
    setZoom((z) => Math.max(0.25, Math.min(4.0, z * factor)))
  }

  const handleZoomIn = () => setZoom((z) => Math.min(4.0, z * 1.2))
  const handleZoomOut = () => setZoom((z) => Math.max(0.25, z * 0.8))

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onContextMenu={(e) => e.preventDefault()}
      onWheel={handleWheel}
      className={`relative w-full h-full select-none overflow-hidden bg-[#050811] flex items-center justify-center @container ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      style={{ touchAction: 'none' }}
    >
      {/* 3D Canvas */}
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* 1. TOP FLOATING 3D TOOLBAR */}
      <div
        className="absolute top-3 inset-x-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* Elevation Angle Presets */}
        <div className="flex flex-wrap items-center gap-1 bg-[#080d1a]/90 backdrop-blur-md p-1 rounded-xl border border-border/80 shadow-xl pointer-events-auto max-w-full">
          {[
            { key: 'iso' as ViewPreset, label: 'Isometric' },
            { key: 'top' as ViewPreset, label: 'Top-Down' },
            { key: 'front' as ViewPreset, label: 'Front Elevation' },
            { key: 'side' as ViewPreset, label: 'Side Elevation' },
          ].map((p) => (
            <button
              key={p.key}
              onClick={() => applyPreset(p.key)}
              className={`px-2 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                preset === p.key
                  ? 'bg-primary text-primary-foreground font-bold shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Exploded View & Render Mode Toggles */}
        <div className="flex flex-wrap items-center gap-2 pointer-events-auto max-w-full">
          <Button
            size="sm"
            variant={exploded ? 'default' : 'outline'}
            onClick={() => setExploded(!exploded)}
            className="h-8 text-xs gap-1.5 bg-[#080d1a]/90 backdrop-blur-md border-border/80 shadow-xl"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{exploded ? 'Collapse Floors' : 'Explode Slabs'}</span>
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={() => setRenderMode(renderMode === 'solid' ? 'wireframe' : 'solid')}
            className="h-8 text-xs gap-1.5 bg-[#080d1a]/90 backdrop-blur-md border-border/80 shadow-xl"
          >
            <Box className="w-3.5 h-3.5 text-accent" />
            <span>{renderMode === 'solid' ? 'Wireframe Mode' : 'Solid Mode'}</span>
          </Button>
        </div>
      </div>

      {/* 2. BOTTOM FLOATING ZOOM HUD & HINT */}
      <div
        className="absolute bottom-3 inset-x-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* Navigation Hint Pill */}
        <div className="hidden @2xl:flex items-center gap-2 text-[10px] text-muted-foreground bg-background/60 backdrop-blur px-3 py-1 rounded-full border border-border/40 font-mono pointer-events-none">
          <RotateCw className="w-3 h-3 text-primary animate-pulse" />
          <span>Left Click: Orbit • Right Click / Shift: Pan • Mouse Wheel: Zoom</span>
        </div>

        <div className="flex items-center gap-1 bg-[#080d1a]/90 backdrop-blur-md p-1 rounded-xl border border-border/80 shadow-2xl pointer-events-auto ml-auto">
          <button
            onClick={handleZoomOut}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-white hover:bg-card/80 transition-colors"
            title="Zoom Out (Scroll Down)"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => {
              setZoom(1.0)
              setPan({ x: 0, y: 0 })
            }}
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
            onClick={fitToView}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-card/80 transition-colors flex items-center gap-1 text-xs font-semibold px-2"
            title="Fit 3D Model to View"
          >
            <Maximize className="w-3.5 h-3.5 text-primary" />
            <span className="hidden @sm:inline">Fit View</span>
          </button>

          <button
            onClick={fitToView}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-white hover:bg-card/80 transition-colors"
            title="Recenter Camera"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
