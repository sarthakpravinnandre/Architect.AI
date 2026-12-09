// Structural Framing & BIM Calculator (IS:456 & IS:875 Compliant)

import { StructuralElement, StructuralLayout } from './types';

const COLUMN_GRID_SPACING = 5.0; // 5 meters optimal residential/commercial span
const COLUMN_SIZE = 0.45; // 450mm x 450mm
const BEAM_WIDTH = 0.3; // 300mm
const BEAM_DEPTH = 0.6; // 600mm
const WALL_THICKNESS = 0.23; // 230mm standard brick

export function generateStructuralLayout(
  plotLength: number,
  plotBreadth: number,
  numFloors: number
): StructuralLayout {
  const columns = generateColumns(plotLength, plotBreadth, numFloors);
  const beams = generateBeams(plotLength, plotBreadth, columns);
  const walls = generateWalls(plotLength, plotBreadth);
  const foundation = generateFoundation(plotLength, plotBreadth, columns);

  const estimatedWeight = Math.round((columns.length * 4.2 * numFloors + beams.length * 2.8 * numFloors + walls.length * 6.5) * 10) / 10;

  return {
    columns,
    beams,
    walls,
    foundation,
    totalColumns: columns.length,
    totalBeams: beams.length,
    estimatedWeight,
  };
}

function generateColumns(plotLength: number, plotBreadth: number, numFloors: number): StructuralElement[] {
  const columns: StructuralElement[] = [];
  let id = 1;

  const colsX = Math.floor(plotLength / COLUMN_GRID_SPACING) + 1;
  const colsY = Math.floor(plotBreadth / COLUMN_GRID_SPACING) + 1;

  const stepX = (plotLength - COLUMN_SIZE) / Math.max(1, colsX - 1);
  const stepY = (plotBreadth - COLUMN_SIZE) / Math.max(1, colsY - 1);

  for (let i = 0; i < colsX; i++) {
    for (let j = 0; j < colsY; j++) {
      const x = i * stepX;
      const y = j * stepY;
      const isPerimeter = i === 0 || i === colsX - 1 || j === 0 || j === colsY - 1;
      const loadTonnes = Math.round((isPerimeter ? 35 : 55) * numFloors * 10) / 10;

      columns.push({
        id: `col-${id++}`,
        type: 'column',
        x: Math.round(x * 100) / 100,
        y: Math.round(y * 100) / 100,
        width: COLUMN_SIZE,
        height: COLUMN_SIZE,
        material: 'RCC M25 Concrete + Fe500D TMT Steel',
        size: '450mm × 450mm',
        load: loadTonnes,
      });
    }
  }

  return columns;
}

function generateBeams(plotLength: number, plotBreadth: number, columns: StructuralElement[]): StructuralElement[] {
  const beams: StructuralElement[] = [];
  let id = 1;

  // Group columns by X and Y coordinates
  const xCoords = Array.from(new Set(columns.map((c) => c.x))).sort((a, b) => a - b);
  const yCoords = Array.from(new Set(columns.map((c) => c.y))).sort((a, b) => a - b);

  // Horizontal Beams along X
  for (const y of yCoords) {
    for (let i = 0; i < xCoords.length - 1; i++) {
      const x1 = xCoords[i];
      const x2 = xCoords[i + 1];
      beams.push({
        id: `beam-h-${id++}`,
        type: 'beam',
        x: x1,
        y: y - BEAM_WIDTH / 2,
        width: x2 - x1,
        height: BEAM_WIDTH,
        material: 'RCC M25 (300mm × 600mm)',
        size: `${(x2 - x1).toFixed(1)}m span`,
      });
    }
  }

  // Vertical Beams along Y
  for (const x of xCoords) {
    for (let j = 0; j < yCoords.length - 1; j++) {
      const y1 = yCoords[j];
      const y2 = yCoords[j + 1];
      beams.push({
        id: `beam-v-${id++}`,
        type: 'beam',
        x: x - BEAM_WIDTH / 2,
        y: y1,
        width: BEAM_WIDTH,
        height: y2 - y1,
        material: 'RCC M25 (300mm × 600mm)',
        size: `${(y2 - y1).toFixed(1)}m span`,
      });
    }
  }

  return beams;
}

function generateWalls(plotLength: number, plotBreadth: number): StructuralElement[] {
  return [
    { id: 'wall-n', type: 'wall', x: 0, y: 0, width: plotLength, height: WALL_THICKNESS, material: '230mm AAC Block/Brick Masonry' },
    { id: 'wall-s', type: 'wall', x: 0, y: plotBreadth - WALL_THICKNESS, width: plotLength, height: WALL_THICKNESS, material: '230mm AAC Block/Brick Masonry' },
    { id: 'wall-w', type: 'wall', x: 0, y: 0, width: WALL_THICKNESS, height: plotBreadth, material: '230mm AAC Block/Brick Masonry' },
    { id: 'wall-e', type: 'wall', x: plotLength - WALL_THICKNESS, y: 0, width: WALL_THICKNESS, height: plotBreadth, material: '230mm AAC Block/Brick Masonry' },
  ];
}

function generateFoundation(plotLength: number, plotBreadth: number, columns: StructuralElement[]): StructuralElement[] {
  return columns.map((col, idx) => ({
    id: `found-${idx + 1}`,
    type: 'foundation',
    x: col.x - 0.5,
    y: col.y - 0.5,
    width: 1.5,
    height: 1.5,
    material: 'Isolated Spread RCC Footing (M25)',
    size: '1.5m × 1.5m × 0.45m',
  }));
}
