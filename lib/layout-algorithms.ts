// Professional Architectural Layout & Optimization Algorithms
// Follows National Building Code (NBC) & Indian Standards (IS:875 / IS:456)

import { Room, PlotInput, CostEstimate, BuildingStats, QualityTier, Direction } from './types';

// Standard Room Specifications with minimum and preferred dimensions (in meters)
export const ROOM_SPECS: Record<string, { minW: number; minH: number; prefW: number; prefH: number; label: string }> = {
  living: { minW: 4.2, minH: 4.5, prefW: 5.5, prefH: 6.0, label: 'Living Room' },
  dining: { minW: 3.2, minH: 3.6, prefW: 4.0, prefH: 4.5, label: 'Dining Hall' },
  kitchen: { minW: 2.4, minH: 3.0, prefW: 3.2, prefH: 3.8, label: 'Kitchen & Pantry' },
  master_bedroom: { minW: 3.6, minH: 4.2, prefW: 4.5, prefH: 5.0, label: 'Master Suite' },
  bedroom: { minW: 3.0, minH: 3.6, prefW: 3.8, prefH: 4.2, label: 'Bedroom' },
  bathroom: { minW: 1.8, minH: 2.1, prefW: 2.2, prefH: 2.6, label: 'Bathroom' },
  toilet: { minW: 1.2, minH: 1.8, prefW: 1.5, prefH: 2.0, label: 'Powder Room' },
  foyer: { minW: 2.0, minH: 2.4, prefW: 2.5, prefH: 3.0, label: 'Entry Foyer' },
  parking: { minW: 2.6, minH: 5.2, prefW: 3.0, prefH: 5.5, label: 'Covered Parking' },
  balcony: { minW: 1.5, minH: 3.0, prefW: 2.0, prefH: 4.0, label: 'Balcony' },
  terrace: { minW: 3.0, minH: 4.0, prefW: 5.0, prefH: 6.0, label: 'Open Terrace' },
  staircase: { minW: 2.0, minH: 3.2, prefW: 2.4, prefH: 3.6, label: 'Stairwell & Lift' },
  storage: { minW: 1.8, minH: 2.0, prefW: 2.2, prefH: 2.5, label: 'Utility & Store' },
  pooja: { minW: 1.5, minH: 1.8, prefW: 2.0, prefH: 2.2, label: 'Pooja Room' },
  utility: { minW: 1.8, minH: 2.4, prefW: 2.2, prefH: 2.8, label: 'Utility Yard' },
};

// Preset Plot Configurations
export const PLOT_PRESETS: { name: string; description: string; input: PlotInput }[] = [
  {
    name: 'Modern Executive Villa',
    description: '30m × 40m (1,200 m²) luxury 2-floor residence with dual parking & master suite',
    input: { length: 30, breadth: 40, plotType: 'villa', numFloors: 2, facing: 'Northeast', presetName: 'Modern Executive Villa' },
  },
  {
    name: 'Urban Compact Residence',
    description: '20m × 30m (600 m²) space-efficient 2-floor modern home with 3 bedrooms',
    input: { length: 20, breadth: 30, plotType: 'residential', numFloors: 2, facing: 'North', presetName: 'Urban Compact Residence' },
  },
  {
    name: 'Grand Luxury Estate',
    description: '40m × 50m (2,000 m²) 3-floor estate with lounge, terrace gardens & triple garage',
    input: { length: 40, breadth: 50, plotType: 'villa', numFloors: 3, facing: 'East', presetName: 'Grand Luxury Estate' },
  },
  {
    name: 'Commercial Workspace Hub',
    description: '35m × 45m (1,575 m²) 3-floor commercial facility with conference, offices & reception',
    input: { length: 35, breadth: 45, plotType: 'commercial', numFloors: 3, facing: 'Northeast', presetName: 'Commercial Workspace Hub' },
  },
];

export function calculateSetbacks(length: number, breadth: number): { front: number; rear: number; left: number; right: number } {
  let front = 3.5;
  let rear = 2.0;
  let left = 2.0;
  let right = 2.0;

  if (length >= 35) {
    front = 4.5;
    rear = 2.5;
  }
  if (breadth >= 35) {
    left = 3.0;
    right = 3.0;
  }
  if (length >= 50 || breadth >= 50) {
    front = 6.0;
    rear = 3.5;
    left = 3.5;
    right = 3.5;
  }

  return { front, rear, left, right };
}

export function generateOptimalLayout(input: PlotInput): Room[] {
  const setbacks = calculateSetbacks(input.length, input.breadth);
  const buildableLength = input.length - setbacks.front - setbacks.rear;
  const buildableBreadth = input.breadth - setbacks.left - setbacks.right;
  const rooms: Room[] = [];

  for (let floor = 1; floor <= input.numFloors; floor++) {
    const floorRooms = generateFloorRooms(input, floor, setbacks, buildableLength, buildableBreadth);
    rooms.push(...floorRooms);
  }

  return rooms;
}

function generateFloorRooms(
  input: PlotInput,
  floor: number,
  setbacks: { front: number; rear: number; left: number; right: number },
  buildableL: number,
  buildableB: number
): Room[] {
  const rooms: Room[] = [];
  const startX = setbacks.left;
  const startY = setbacks.front;

  // Seamless architectural zoning: Divide buildable footprint cleanly into 3 structural bays along Y
  const h1 = Number((buildableB * 0.28).toFixed(1));
  const h2 = Number((buildableB * 0.42).toFixed(1));
  const h3 = Number((buildableB - h1 - h2).toFixed(1));

  const y1 = startY;
  const y2 = startY + h1;
  const y3 = y2 + h2;

  if (floor === 1) {
    // ==========================================
    // GROUND FLOOR - Public, Social & Services
    // ==========================================

    // Row 1 (Front Zone): Portico Parking, Grand Foyer, Pooja, Stairwell
    const wParking = Number((buildableL * 0.32).toFixed(1));
    const wFoyer = Number((buildableL * 0.26).toFixed(1));
    const wPooja = Number((buildableL * 0.18).toFixed(1));
    const wStairs = Number((buildableL - wParking - wFoyer - wPooja).toFixed(1));

    rooms.push({
      id: `parking-${floor}`,
      name: 'Covered Portico Garage',
      type: 'parking',
      x: startX,
      y: y1,
      width: wParking,
      height: h1,
      floor,
      zone: 'Northwest',
    });

    rooms.push({
      id: `foyer-${floor}`,
      name: 'Grand Entrance Foyer',
      type: 'foyer',
      x: startX + wParking,
      y: y1,
      width: wFoyer,
      height: h1,
      floor,
      zone: 'North',
    });

    rooms.push({
      id: `pooja-${floor}`,
      name: 'Pooja Meditation',
      type: 'pooja',
      x: startX + wParking + wFoyer,
      y: y1,
      width: wPooja,
      height: h1,
      floor,
      zone: 'Northeast',
    });

    rooms.push({
      id: `staircase-${floor}`,
      name: 'Staircase & Lift',
      type: 'staircase',
      x: startX + wParking + wFoyer + wPooja,
      y: y1,
      width: wStairs,
      height: h1,
      floor,
      zone: 'East',
    });

    // Row 2 (Middle Zone): Formal Living Lounge, Dining Pavilion, Chef Kitchen
    const wLiving = Number((buildableL * 0.45).toFixed(1));
    const wDining = Number((buildableL * 0.27).toFixed(1));
    const wKitchen = Number((buildableL - wLiving - wDining).toFixed(1));

    rooms.push({
      id: `living-${floor}`,
      name: 'Formal Living Lounge',
      type: 'living',
      x: startX,
      y: y2,
      width: wLiving,
      height: h2,
      floor,
      zone: 'North',
    });

    rooms.push({
      id: `dining-${floor}`,
      name: 'Dining Pavilion',
      type: 'dining',
      x: startX + wLiving,
      y: y2,
      width: wDining,
      height: h2,
      floor,
      zone: 'East',
    });

    rooms.push({
      id: `kitchen-${floor}`,
      name: 'Chef Kitchen & Pantry',
      type: 'kitchen',
      x: startX + wLiving + wDining,
      y: y2,
      width: wKitchen,
      height: h2,
      floor,
      zone: 'Southeast',
    });

    // Row 3 (Rear Zone): Guest Suite, En-suite, Powder Room, Utility Yard
    const wGuestBed = Number((buildableL * 0.40).toFixed(1));
    const wGuestBath = Number((buildableL * 0.18).toFixed(1));
    const wPowder = Number((buildableL * 0.16).toFixed(1));
    const wUtility = Number((buildableL - wGuestBed - wGuestBath - wPowder).toFixed(1));

    rooms.push({
      id: `bedroom-${floor}-1`,
      name: 'Guest Bedroom Suite',
      type: 'bedroom',
      x: startX,
      y: y3,
      width: wGuestBed,
      height: h3,
      floor,
      zone: 'Southwest',
    });

    rooms.push({
      id: `bathroom-${floor}-1`,
      name: 'Guest En-suite',
      type: 'bathroom',
      x: startX + wGuestBed,
      y: y3,
      width: wGuestBath,
      height: h3,
      floor,
      zone: 'South',
    });

    rooms.push({
      id: `powder-${floor}`,
      name: 'Powder Room',
      type: 'toilet',
      x: startX + wGuestBed + wGuestBath,
      y: y3,
      width: wPowder,
      height: h3,
      floor,
      zone: 'South',
    });

    rooms.push({
      id: `utility-${floor}`,
      name: 'Service Utility & Yard',
      type: 'utility',
      x: startX + wGuestBed + wGuestBath + wPowder,
      y: y3,
      width: wUtility,
      height: h3,
      floor,
      zone: 'Southeast',
    });

  } else if (floor === 2) {
    // ==========================================
    // FIRST FLOOR - Master Retreat & Family
    // ==========================================

    // Row 1 (Front Zone): Sunset Deck Balcony, Family Lounge, Sunrise Terrace
    const wBalc1 = Number((buildableL * 0.35).toFixed(1));
    const wLounge = Number((buildableL * 0.40).toFixed(1));
    const wBalc2 = Number((buildableL - wBalc1 - wLounge).toFixed(1));

    rooms.push({
      id: `balcony-${floor}-1`,
      name: 'Sunset Balcony Deck',
      type: 'balcony',
      x: startX,
      y: y1,
      width: wBalc1,
      height: h1,
      floor,
      zone: 'Northwest',
    });

    rooms.push({
      id: `family-lounge-${floor}`,
      name: 'Family Media Lounge',
      type: 'living',
      x: startX + wBalc1,
      y: y1,
      width: wLounge,
      height: h1,
      floor,
      zone: 'North',
    });

    rooms.push({
      id: `balcony-${floor}-2`,
      name: 'East Sunrise Terrace',
      type: 'balcony',
      x: startX + wBalc1 + wLounge,
      y: y1,
      width: wBalc2,
      height: h1,
      floor,
      zone: 'Northeast',
    });

    // Row 2 (Middle Zone): Master Bedroom Suite, Walk-in Closet & Master Spa Bath
    const wMaster = Number((buildableL * 0.50).toFixed(1));
    const wMasterBath = Number((buildableL * 0.24).toFixed(1));
    const wStairs2 = Number((buildableL - wMaster - wMasterBath).toFixed(1));

    rooms.push({
      id: `master-${floor}`,
      name: 'Master Suite & Dressing',
      type: 'master_bedroom',
      x: startX,
      y: y2,
      width: wMaster,
      height: h2,
      floor,
      zone: 'Southwest',
    });

    rooms.push({
      id: `master-bath-${floor}`,
      name: 'Master Spa Bath',
      type: 'bathroom',
      x: startX + wMaster,
      y: y2,
      width: wMasterBath,
      height: h2,
      floor,
      zone: 'West',
    });

    rooms.push({
      id: `staircase-${floor}`,
      name: 'Stairwell & Lobby',
      type: 'staircase',
      x: startX + wMaster + wMasterBath,
      y: y2,
      width: wStairs2,
      height: h2,
      floor,
      zone: 'East',
    });

    // Row 3 (Rear Zone): Junior Bedroom 2, En-suite 2, Junior Bedroom 3
    const wBed2 = Number((buildableL * 0.40).toFixed(1));
    const wBath2 = Number((buildableL * 0.20).toFixed(1));
    const wBed3 = Number((buildableL - wBed2 - wBath2).toFixed(1));

    rooms.push({
      id: `bedroom-${floor}-2`,
      name: 'Junior Suite 2',
      type: 'bedroom',
      x: startX,
      y: y3,
      width: wBed2,
      height: h3,
      floor,
      zone: 'Southwest',
    });

    rooms.push({
      id: `bathroom-${floor}-2`,
      name: 'Junior En-suite',
      type: 'bathroom',
      x: startX + wBed2,
      y: y3,
      width: wBath2,
      height: h3,
      floor,
      zone: 'South',
    });

    rooms.push({
      id: `bedroom-${floor}-3`,
      name: 'Junior Suite 3',
      type: 'bedroom',
      x: startX + wBed2 + wBath2,
      y: y3,
      width: wBed3,
      height: h3,
      floor,
      zone: 'Southeast',
    });

  } else {
    // ==========================================
    // UPPER FLOORS (3+) - Sky Lounge & Terrace
    // ==========================================
    const wSkyLounge = Number((buildableL * 0.55).toFixed(1));
    const wSkyTerrace = Number((buildableL - wSkyLounge).toFixed(1));

    rooms.push({
      id: `sky-lounge-${floor}`,
      name: `Penthouse Sky Lounge ${floor}`,
      type: 'living',
      x: startX,
      y: y1,
      width: wSkyLounge,
      height: h1 + h2 * 0.5,
      floor,
      zone: 'North',
    });

    rooms.push({
      id: `terrace-${floor}`,
      name: `Sky Garden Terrace ${floor}`,
      type: 'terrace',
      x: startX + wSkyLounge,
      y: y1,
      width: wSkyTerrace,
      height: h1 + h2 * 0.5,
      floor,
      zone: 'Northeast',
    });

    const y3Ext = y1 + h1 + h2 * 0.5;
    const h3Ext = buildableB - (h1 + h2 * 0.5);
    const wGym = Number((buildableL * 0.60).toFixed(1));
    const wStore = Number((buildableL - wGym).toFixed(1));

    rooms.push({
      id: `studio-${floor}`,
      name: 'Wellness Studio / Gym',
      type: 'bedroom',
      x: startX,
      y: y3Ext,
      width: wGym,
      height: h3Ext,
      floor,
      zone: 'West',
    });

    rooms.push({
      id: `store-${floor}`,
      name: 'Terrace Bar & Utility',
      type: 'storage',
      x: startX + wGym,
      y: y3Ext,
      width: wStore,
      height: h3Ext,
      floor,
      zone: 'South',
    });
  }

  return rooms;
}

export function calculateBuildingStats(rooms: Room[], plotLength: number, plotBreadth: number): BuildingStats {
  const totalPlotArea = plotLength * plotBreadth;
  const setbacks = calculateSetbacks(plotLength, plotBreadth);
  const usableLength = plotLength - setbacks.front - setbacks.rear;
  const usableBreadth = plotBreadth - setbacks.left - setbacks.right;
  const usableArea = Math.max(0, usableLength * usableBreadth);

  const builtUpArea = rooms.reduce((sum, room) => sum + room.width * room.height, 0);
  const carpetArea = builtUpArea * 0.85;
  const fsi = totalPlotArea > 0 ? builtUpArea / totalPlotArea : 0;

  const groundRooms = rooms.filter((r) => r.floor === 1);
  const groundFloorBuiltUp = groundRooms.reduce((sum, room) => sum + room.width * room.height, 0);
  const groundCoverageRatio = totalPlotArea > 0 ? (groundFloorBuiltUp / totalPlotArea) * 100 : 0;
  const efficiency = usableArea > 0 ? Math.min(100, (groundFloorBuiltUp / usableArea) * 100) : 0;

  return {
    totalPlotArea: Math.round(totalPlotArea * 10) / 10,
    usableArea: Math.round(usableArea * 10) / 10,
    builtUpArea: Math.round(builtUpArea * 10) / 10,
    carpetArea: Math.round(carpetArea * 10) / 10,
    fsi: Math.round(fsi * 100) / 100,
    groundCoverageRatio: Math.round(groundCoverageRatio * 10) / 10,
    efficiency: Math.round(efficiency * 10) / 10,
  };
}

export function estimateCosts(
  rooms: Room[],
  buildingStats: BuildingStats,
  numFloors: number,
  tier: QualityTier = 'standard',
  currency: 'INR' | 'USD' = 'INR'
): CostEstimate {
  const tierMultipliers: Record<QualityTier, number> = {
    budget: 0.75,
    standard: 1.0,
    premium: 1.45,
    luxury: 2.1,
  };

  const mult = tierMultipliers[tier] || 1.0;
  const sqftArea = buildingStats.builtUpArea * 10.7639;
  const carpetSqft = buildingStats.carpetArea * 10.7639;

  const costRates = {
    structural: 1150 * mult,
    masonry: 380 * mult,
    doors_windows: 340 * mult,
    electrical: 260 * mult,
    plumbing: 210 * mult,
    flooring: 320 * mult,
    finishes: 280 * mult,
    supervision: 350 * mult,
  };

  const items = [
    {
      category: 'Civil & RCC Framework',
      description: 'RCC Columns (M25), Plinth Beams, Slabs, and Spread Footings',
      quantity: sqftArea,
      unit: 'sq.ft',
      rate: costRates.structural,
      total: sqftArea * costRates.structural,
    },
    {
      category: 'Masonry & Enclosures',
      description: 'AAC Blocks / 230mm Red Clay Brick masonry with lintels',
      quantity: sqftArea * 0.65,
      unit: 'sq.ft',
      rate: costRates.masonry,
      total: sqftArea * 0.65 * costRates.masonry,
    },
    {
      category: 'Doors, Glazing & Openings',
      description: 'Teak main door, UPVC/Aluminium double-glazed soundproof windows',
      quantity: carpetSqft * 0.75,
      unit: 'sq.ft',
      rate: costRates.doors_windows,
      total: carpetSqft * 0.75 * costRates.doors_windows,
    },
    {
      category: 'Electrical & Automation',
      description: 'Fire-resistant copper wiring, modular switchboards, LED lighting, HVAC pre-piping',
      quantity: carpetSqft,
      unit: 'sq.ft',
      rate: costRates.electrical,
      total: carpetSqft * costRates.electrical,
    },
    {
      category: 'Plumbing & Sanitation',
      description: 'CPVC water lines, dual-flush drainage, overhead tank & premium sanitary fittings',
      quantity: carpetSqft * 0.55,
      unit: 'sq.ft',
      rate: costRates.plumbing,
      total: carpetSqft * 0.55 * costRates.plumbing,
    },
    {
      category: 'Flooring & Wall Tiling',
      description: 'Vitrified Italian-finish tiles in living, anti-skid wet areas, wooden laminates',
      quantity: carpetSqft,
      unit: 'sq.ft',
      rate: costRates.flooring,
      total: carpetSqft * costRates.flooring,
    },
    {
      category: 'Surface Finishes & Paint',
      description: 'Gypsum wall plaster, premium acrylic weather-guard exterior & interior emulsion',
      quantity: carpetSqft,
      unit: 'sq.ft',
      rate: costRates.finishes,
      total: carpetSqft * costRates.finishes,
    },
    {
      category: 'Site Engineering & Labor',
      description: 'Project supervision, site engineering, safety protocols, and craftsmanship',
      quantity: sqftArea,
      unit: 'sq.ft',
      rate: costRates.supervision,
      total: sqftArea * costRates.supervision,
    },
  ];

  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const contingency = subtotal * 0.08;
  const taxes = (subtotal + contingency) * 0.05;
  const totalCostINR = subtotal + contingency + taxes;

  const inrToUsdRate = 0.012;
  const exchangeRate = currency === 'USD' ? inrToUsdRate : 1;

  const convertedItems = items.map((item) => ({
    ...item,
    rate: Math.round(item.rate * exchangeRate * 10) / 10,
    total: Math.round(item.total * exchangeRate),
  }));

  const finalTotal = Math.round(totalCostINR * exchangeRate);
  const costPerSqft = sqftArea > 0 ? Math.round((finalTotal / sqftArea) * 10) / 10 : 0;
  const costPerSqm = buildingStats.builtUpArea > 0 ? Math.round(finalTotal / buildingStats.builtUpArea) : 0;

  return {
    items: convertedItems,
    materialCost: Math.round(subtotal * exchangeRate),
    laborCost: Math.round(items[7].total * exchangeRate),
    contingency: Math.round(contingency * exchangeRate),
    taxes: Math.round(taxes * exchangeRate),
    totalCost: finalTotal,
    costPerSqft,
    costPerSqm,
    currency,
    tier,
  };
}
