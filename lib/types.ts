// Architectural Intelligence Platform Types

export type PlotType = 'residential' | 'commercial' | 'mixed' | 'villa' | 'townhouse';
export type Direction = 'North' | 'South' | 'East' | 'West' | 'Northeast' | 'Northwest' | 'Southeast' | 'Southwest';
export type QualityTier = 'budget' | 'standard' | 'premium' | 'luxury';

export interface PlotInput {
  length: number; // in meters (North-South)
  breadth: number; // in meters (East-West)
  plotType: PlotType;
  numFloors: number;
  facing?: Direction;
  carpet_area?: number;
  presetName?: string;
}

export type RoomType =
  | 'bedroom'
  | 'master_bedroom'
  | 'kitchen'
  | 'bathroom'
  | 'toilet'
  | 'living'
  | 'dining'
  | 'hallway'
  | 'foyer'
  | 'parking'
  | 'storage'
  | 'balcony'
  | 'terrace'
  | 'staircase'
  | 'pooja'
  | 'utility';

export interface Room {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: RoomType;
  floor: number;
  zone?: Direction;
  color?: string;
  borderColor?: string;
}

export interface FloorPlan {
  id: string;
  floorNumber: number;
  name: string;
  rooms: Room[];
  totalArea: number;
  builtUpArea: number;
  carpetArea: number;
  svg: string;
}

export interface StructuralElement {
  id: string;
  type: 'column' | 'beam' | 'wall' | 'foundation';
  x: number;
  y: number;
  width: number;
  height: number;
  material: string;
  size?: string;
  load?: number; // in tonnes
}

export interface StructuralLayout {
  columns: StructuralElement[];
  beams: StructuralElement[];
  walls: StructuralElement[];
  foundation: StructuralElement[];
  totalColumns: number;
  totalBeams: number;
  estimatedWeight: number; // in tonnes
}

export interface CostItem {
  category: string;
  description: string;
  quantity: number;
  unit: string;
  rate: number;
  total: number;
}

export interface CostEstimate {
  items: CostItem[];
  materialCost: number;
  laborCost: number;
  contingency: number;
  taxes: number;
  totalCost: number;
  costPerSqft: number;
  costPerSqm: number;
  currency: 'INR' | 'USD';
  tier: QualityTier;
}

export interface VastuCompliance {
  score: number; // 0 - 100
  isCompliant: boolean;
  entranceDirection: Direction;
  recommendations: string[];
  details: {
    entranceDirection: boolean;
    kitchenPlacement: boolean;
    bedroomPlacement: boolean;
    bathroomPlacement: boolean;
    livingPlacement?: boolean;
    poojaPlacement?: boolean;
  };
  zoneBreakdown: {
    zone: Direction;
    element: string;
    status: 'optimal' | 'moderate' | 'non-compliant';
    roomType?: string;
    advice: string;
  }[];
}

export interface BuildingStats {
  totalPlotArea: number;
  usableArea: number;
  builtUpArea: number;
  carpetArea: number;
  fsi: number;
  groundCoverageRatio: number;
  efficiency: number;
}

export interface Plan {
  id: string;
  name: string;
  description?: string;
  input: PlotInput;
  floors: FloorPlan[];
  rooms: Room[];
  buildingStats: BuildingStats;
  structural: StructuralLayout;
  costEstimate: CostEstimate;
  vastu?: VastuCompliance;
  validation?: { isValid: boolean; errors: string[] };
  createdAt: string;
  updatedAt: string;
  exportedAt?: string;
}

export interface LayerVisibility {
  walls: boolean;
  dimensions: boolean;
  roomNames: boolean;
  roomAreas: boolean;
  grid: boolean;
  setbacks: boolean;
  furniture: boolean;
  doorsWindows: boolean;
}
