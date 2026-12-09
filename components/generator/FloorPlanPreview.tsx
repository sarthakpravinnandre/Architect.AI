'use client'

import { Room } from '@/lib/types'
import { InteractiveCADCanvas } from './InteractiveCADCanvas'

interface FloorPlanPreviewProps {
  rooms: Room[]
  plotLength: number
  plotBreadth: number
  numFloors: number
  selectedFloor?: number
  onFloorChange?: (floor: number) => void
}

export function FloorPlanPreview(props: FloorPlanPreviewProps) {
  return <InteractiveCADCanvas {...props} />
}
