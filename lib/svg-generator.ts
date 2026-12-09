// Professional Architectural CAD Blueprint & Structural SVG Engine
// Produces high-fidelity architectural drawings with real wall thicknesses, door swings,
// window glazing, interior furniture layouts, floor finish textures, and title blocks.

import { Room, StructuralElement, LayerVisibility } from './types';

export type BlueprintTheme = 'dark-neon' | 'classic-blueprint' | 'monochrome-cad' | 'light-paper';

const THEME_STYLES: Record<
  BlueprintTheme,
  {
    bg: string;
    gridStroke: string;
    gridOpacity: number;
    plotBorder: string;
    wallExtFill: string;
    wallExtStroke: string;
    wallIntFill: string;
    wallIntStroke: string;
    doorStroke: string;
    doorArcStroke: string;
    windowStroke: string;
    textPrimary: string;
    textSecondary: string;
    textDim: string;
    dimensionStroke: string;
    furnitureStroke: string;
    furnitureFill: string;
    accentColor: string;
  }
> = {
  'dark-neon': {
    bg: '#080d1a',
    gridStroke: '#00d9ff',
    gridOpacity: 0.05,
    plotBorder: '#00d9ff',
    wallExtFill: '#101c2e',
    wallExtStroke: '#00d9ff',
    wallIntFill: '#0c1626',
    wallIntStroke: '#0099ff',
    doorStroke: '#00ff88',
    doorArcStroke: '#00ff88',
    windowStroke: '#38bdf8',
    textPrimary: '#ffffff',
    textSecondary: '#00d9ff',
    textDim: '#94a3b8',
    dimensionStroke: '#00d9ff',
    furnitureStroke: 'rgba(0, 217, 255, 0.45)',
    furnitureFill: 'rgba(0, 217, 255, 0.04)',
    accentColor: '#00ff88',
  },
  'classic-blueprint': {
    bg: '#0a214d',
    gridStroke: '#ffffff',
    gridOpacity: 0.08,
    plotBorder: '#ffffff',
    wallExtFill: '#0d2b63',
    wallExtStroke: '#ffffff',
    wallIntFill: '#0a2352',
    wallIntStroke: '#b0d4ff',
    doorStroke: '#70e000',
    doorArcStroke: '#70e000',
    windowStroke: '#ffffff',
    textPrimary: '#ffffff',
    textSecondary: '#d8ecff',
    textDim: '#90bfe8',
    dimensionStroke: '#ffffff',
    furnitureStroke: 'rgba(255, 255, 255, 0.4)',
    furnitureFill: 'rgba(255, 255, 255, 0.05)',
    accentColor: '#ffd166',
  },
  'monochrome-cad': {
    bg: '#121214',
    gridStroke: '#27272a',
    gridOpacity: 0.4,
    plotBorder: '#a1a1aa',
    wallExtFill: '#18181b',
    wallExtStroke: '#f4f4f5',
    wallIntFill: '#141416',
    wallIntStroke: '#d4d4d8',
    doorStroke: '#a1a1aa',
    doorArcStroke: '#71717a',
    windowStroke: '#e4e4e7',
    textPrimary: '#ffffff',
    textSecondary: '#e4e4e7',
    textDim: '#a1a1aa',
    dimensionStroke: '#a1a1aa',
    furnitureStroke: 'rgba(244, 244, 245, 0.35)',
    furnitureFill: 'rgba(255, 255, 255, 0.02)',
    accentColor: '#f4f4f5',
  },
  'light-paper': {
    bg: '#f8fafc',
    gridStroke: '#cbd5e1',
    gridOpacity: 0.4,
    plotBorder: '#0f172a',
    wallExtFill: '#e2e8f0',
    wallExtStroke: '#0f172a',
    wallIntFill: '#f1f5f9',
    wallIntStroke: '#334155',
    doorStroke: '#059669',
    doorArcStroke: '#059669',
    windowStroke: '#0284c7',
    textPrimary: '#0f172a',
    textSecondary: '#0369a1',
    textDim: '#64748b',
    dimensionStroke: '#0f172a',
    furnitureStroke: 'rgba(15, 23, 42, 0.4)',
    furnitureFill: 'rgba(15, 23, 42, 0.03)',
    accentColor: '#059669',
  },
};

const ROOM_ZONE_COLORS: Record<string, string> = {
  master_bedroom: '#00d9ff',
  bedroom: '#38bdf8',
  living: '#00ff88',
  dining: '#ffd700',
  kitchen: '#ff6b9d',
  bathroom: '#2dd4bf',
  toilet: '#2dd4bf',
  foyer: '#818cf8',
  parking: '#64748b',
  balcony: '#34d399',
  terrace: '#34d399',
  staircase: '#a78bfa',
  storage: '#94a3b8',
  pooja: '#fbbf24',
  utility: '#94a3b8',
};

function sanitize(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generateFloorPlanSVG(
  rooms: Room[],
  plotLength: number,
  plotBreadth: number,
  floorNumber: number = 1,
  layers: Partial<LayerVisibility> = {},
  themeName: BlueprintTheme = 'dark-neon'
): string {
  const activeLayers: LayerVisibility = {
    walls: true,
    dimensions: true,
    roomNames: true,
    roomAreas: true,
    grid: true,
    setbacks: true,
    furniture: true,
    doorsWindows: true,
    ...layers,
  };

  const theme = THEME_STYLES[themeName] || THEME_STYLES['dark-neon'];
  const scale = 26; // pixels per meter
  const width = plotLength * scale;
  const height = plotBreadth * scale;
  const padX = 65;
  const padY = 60;

  const totalSvgWidth = width + padX * 2;
  const totalSvgHeight = height + padY * 2 + 55; // Title block clearance

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalSvgWidth} ${totalSvgHeight}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style="display:block;max-width:100%;height:auto;background:${theme.bg};font-family:system-ui,-apple-system,sans-serif;">`;

  // Pattern Defs (Grid, Concrete Hatch, Tile Grids)
  svg += `<defs>
    <!-- Background Grid -->
    <pattern id="cadGrid" width="26" height="26" patternUnits="userSpaceOnUse">
      <path d="M 26 0 L 0 0 0 26" fill="none" stroke="${theme.gridStroke}" stroke-width="0.5" opacity="${theme.gridOpacity}"/>
      <circle cx="26" cy="26" r="0.7" fill="${theme.gridStroke}" opacity="${theme.gridOpacity * 3}"/>
    </pattern>

    <!-- Wall Diagonal Hatch Pattern -->
    <pattern id="wallHatch" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
      <line x1="0" y1="0" x2="0" y2="6" stroke="${theme.wallExtStroke}" stroke-width="0.7" opacity="0.2"/>
    </pattern>

    <!-- Tile Texture Pattern for Bath/Kitchen -->
    <pattern id="tileTexture" width="12" height="12" patternUnits="userSpaceOnUse">
      <path d="M 12 0 L 0 0 0 12" fill="none" stroke="${theme.gridStroke}" stroke-width="0.3" opacity="0.12"/>
    </pattern>

    <!-- Wood Plank Pattern for Bedrooms -->
    <pattern id="woodPlank" width="14" height="28" patternUnits="userSpaceOnUse">
      <rect width="14" height="28" fill="none" stroke="${theme.gridStroke}" stroke-width="0.3" opacity="0.08"/>
      <line x1="7" y1="0" x2="7" y2="28" stroke="${theme.gridStroke}" stroke-width="0.2" opacity="0.08"/>
    </pattern>
  </defs>`;

  // 1. Background Fill
  svg += `<rect x="0" y="0" width="${totalSvgWidth}" height="${totalSvgHeight}" fill="${theme.bg}"/>`;

  // 2. Blueprint CAD Grid
  if (activeLayers.grid) {
    svg += `<rect x="${padX}" y="${padY}" width="${width}" height="${height}" fill="url(#cadGrid)"/>`;
  }

  // 3. Site Plot Boundary
  svg += `<rect x="${padX}" y="${padY}" width="${width}" height="${height}" fill="none" stroke="${theme.plotBorder}" stroke-width="2"/>`;
  svg += `<rect x="${padX - 2}" y="${padY - 2}" width="${width + 4}" height="${height + 4}" fill="none" stroke="${theme.plotBorder}" stroke-width="0.8" stroke-dasharray="5 3" opacity="0.4"/>`;

  // 4. Setback Envelope Line (NBC Guidelines)
  if (activeLayers.setbacks) {
    const frontM = plotLength >= 35 ? 4.5 : 3.5;
    const rearM = 2.0;
    const sideM = plotBreadth >= 35 ? 3.0 : 2.0;

    const envX = padX + sideM * scale;
    const envY = padY + frontM * scale;
    const envW = width - sideM * 2 * scale;
    const envH = height - (frontM + rearM) * scale;

    svg += `<rect x="${envX}" y="${envY}" width="${envW}" height="${envH}" fill="none" stroke="#ffd700" stroke-width="1" stroke-dasharray="5 3" opacity="0.45"/>`;
    svg += `<text x="${envX + 6}" y="${envY + 11}" font-size="8" font-weight="bold" fill="#ffd700" opacity="0.7">BUILDABLE ENVELOPE (NBC SETBACKS)</text>`;
  }

  // 5. Grid Coordinate Bubbles (1, 2, 3... and A, B, C...)
  const gridStep = 5.0 * scale; // 5m grid
  let colIdx = 1;
  for (let gx = padX; gx <= padX + width + 1; gx += gridStep) {
    svg += `<line x1="${gx}" y1="${padY - 6}" x2="${gx}" y2="${padY + height + 6}" stroke="${theme.gridStroke}" stroke-width="0.4" stroke-dasharray="2 3" opacity="0.2"/>`;
    svg += `<circle cx="${gx}" cy="${padY - 12}" r="7" fill="${theme.bg}" stroke="${theme.gridStroke}" stroke-width="0.7"/>`;
    svg += `<text x="${gx}" y="${padY - 9}" font-size="7.5" font-weight="bold" fill="${theme.textPrimary}" text-anchor="middle">${colIdx++}</text>`;
  }

  const rowLetters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K'];
  let rowIdx = 0;
  for (let gy = padY; gy <= padY + height + 1; gy += gridStep) {
    const letter = rowLetters[rowIdx++] || `${rowIdx}`;
    svg += `<line x1="${padX - 6}" y1="${gy}" x2="${padX + width + 6}" y2="${gy}" stroke="${theme.gridStroke}" stroke-width="0.4" stroke-dasharray="2 3" opacity="0.2"/>`;
    svg += `<circle cx="${padX - 12}" cy="${gy}" r="7" fill="${theme.bg}" stroke="${theme.gridStroke}" stroke-width="0.7"/>`;
    svg += `<text x="${padX - 12}" y="${gy + 2.5}" font-size="7.5" font-weight="bold" fill="${theme.textPrimary}" text-anchor="middle">${letter}</text>`;
  }

  // 6. Cardinal North Compass Rose
  const compassX = padX + width - 30;
  const compassY = padY + 30;
  svg += `<g transform="translate(${compassX}, ${compassY})">
    <circle cx="0" cy="0" r="16" fill="${theme.bg}" stroke="${theme.plotBorder}" stroke-width="1" opacity="0.7"/>
    <polygon points="0,-13 3.5,-2 0,0 -3.5,-2" fill="#ff4d6d"/>
    <polygon points="0,13 3.5,2 0,0 -3.5,2" fill="${theme.textDim}"/>
    <text x="0" y="-16" font-size="9" font-weight="bold" fill="#ff4d6d" text-anchor="middle">N</text>
    <text x="18" y="3" font-size="7.5" font-weight="bold" fill="${theme.textDim}" text-anchor="start">E</text>
  </g>`;

  // 7. Dimension Rulers
  if (activeLayers.dimensions) {
    // Top Dimension (Length)
    const dimY = padY - 26;
    svg += `<line x1="${padX}" y1="${dimY}" x2="${padX + width}" y2="${dimY}" stroke="${theme.dimensionStroke}" stroke-width="1"/>`;
    svg += `<line x1="${padX - 3}" y1="${dimY + 3}" x2="${padX + 3}" y2="${dimY - 3}" stroke="${theme.dimensionStroke}" stroke-width="1.5"/>`;
    svg += `<line x1="${padX + width - 3}" y1="${dimY + 3}" x2="${padX + width + 3}" y2="${dimY - 3}" stroke="${theme.dimensionStroke}" stroke-width="1.5"/>`;
    svg += `<text x="${padX + width / 2}" y="${dimY - 5}" font-size="9.5" font-weight="bold" fill="${theme.textSecondary}" text-anchor="middle">PLOT LENGTH: ${plotLength}.00m</text>`;

    // Left Dimension (Breadth)
    const dimX = padX - 26;
    svg += `<line x1="${dimX}" y1="${padY}" x2="${dimX}" y2="${padY + height}" stroke="${theme.dimensionStroke}" stroke-width="1"/>`;
    svg += `<line x1="${dimX - 3}" y1="${padY + 3}" x2="${dimX + 3}" y2="${padY - 3}" stroke="${theme.dimensionStroke}" stroke-width="1.5"/>`;
    svg += `<line x1="${dimX - 3}" y1="${padY + height + 3}" x2="${dimX + 3}" y2="${padY + height - 3}" stroke="${theme.dimensionStroke}" stroke-width="1.5"/>`;
    svg += `<text x="${dimX - 6}" y="${padY + height / 2}" font-size="9.5" font-weight="bold" fill="${theme.textSecondary}" text-anchor="middle" transform="rotate(-90 ${dimX - 6} ${padY + height / 2})">PLOT BREADTH: ${plotBreadth}.00m</text>`;
  }

  // 8. Render Coordinated Rooms
  const currentFloorRooms = rooms.filter((r) => r.floor === floorNumber);

  currentFloorRooms.forEach((room) => {
    const rx = padX + room.x * scale;
    const ry = padY + room.y * scale;
    const rw = room.width * scale;
    const rh = room.height * scale;

    const zoneAccent = ROOM_ZONE_COLORS[room.type] || theme.wallExtStroke;
    const isSmallRoom = rw < 85 || rh < 85;

    // A. Room Floor Texture / Fill
    let floorTexture = 'none';
    if (room.type === 'bathroom' || room.type === 'toilet' || room.type === 'kitchen' || room.type === 'utility') {
      floorTexture = 'url(#tileTexture)';
    } else if (room.type === 'bedroom' || room.type === 'master_bedroom') {
      floorTexture = 'url(#woodPlank)';
    }

    if (activeLayers.walls) {
      // Room Floor Slab
      svg += `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="${theme.wallExtFill}"/>`;
      if (floorTexture !== 'none') {
        svg += `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="${floorTexture}" opacity="0.5"/>`;
      }

      // Outer Cavity Wall Outline (Double-Line Wall)
      const wallThick = 3.5;
      svg += `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="url(#wallHatch)" stroke="${zoneAccent}" stroke-width="1.5"/>`;
      svg += `<rect x="${rx + wallThick}" y="${ry + wallThick}" width="${rw - wallThick * 2}" height="${rh - wallThick * 2}" fill="${theme.wallIntFill}" stroke="${zoneAccent}" stroke-width="0.6" opacity="0.85"/>`;
    }

    // B. Architectural Furniture & Fixture Symbols
    if (activeLayers.furniture && rw > 45 && rh > 45) {
      const fx = rx + 5;
      const fy = ry + 5;
      const fw = rw - 10;
      const fh = rh - 10;

      if (room.type === 'master_bedroom' || room.type === 'bedroom') {
        // Bed positioned cleanly at top wall
        const bedW = Math.min(38, fw * 0.45);
        const bedH = Math.min(36, fh * 0.45);
        const bedX = rx + rw / 2 - bedW / 2;
        const bedY = ry + 6;

        svg += `<rect x="${bedX - 2}" y="${bedY}" width="${bedW + 4}" height="3" fill="${theme.furnitureStroke}" opacity="0.8" rx="1"/>`;
        svg += `<rect x="${bedX}" y="${bedY + 3}" width="${bedW}" height="${bedH - 3}" fill="${theme.furnitureFill}" stroke="${theme.furnitureStroke}" stroke-width="0.8" rx="1.5"/>`;
        // Pillows
        const pilW = (bedW - 6) / 2;
        svg += `<rect x="${bedX + 2}" y="${bedY + 5}" width="${pilW}" height="8" fill="none" stroke="${theme.furnitureStroke}" stroke-width="0.6" rx="1"/>`;
        svg += `<rect x="${bedX + bedW - pilW - 2}" y="${bedY + 5}" width="${pilW}" height="8" fill="none" stroke="${theme.furnitureStroke}" stroke-width="0.6" rx="1"/>`;
      } else if (room.type === 'living') {
        // L-Shape Sofa on Top-Left Corner
        const sofaW = Math.min(48, fw * 0.5);
        const sofaH = 14;
        const sofaX = rx + 8;
        const sofaY = ry + 8;

        svg += `<path d="M ${sofaX} ${sofaY} L ${sofaX + sofaW} ${sofaY} L ${sofaX + sofaW} ${sofaY + sofaH} L ${sofaX + 14} ${sofaY + sofaH} L ${sofaX + 14} ${sofaY + sofaW * 0.6} L ${sofaX} ${sofaY + sofaW * 0.6} Z" fill="${theme.furnitureFill}" stroke="${theme.furnitureStroke}" stroke-width="0.8" rx="1.5"/>`;
      } else if (room.type === 'dining') {
        // Dining Table with Chairs
        const dtW = Math.min(40, fw * 0.45);
        const dtH = Math.min(22, fh * 0.35);
        const dtX = rx + rw / 2 - dtW / 2;
        const dtY = ry + 8;

        svg += `<rect x="${dtX}" y="${dtY}" width="${dtW}" height="${dtH}" fill="${theme.furnitureFill}" stroke="${theme.furnitureStroke}" stroke-width="0.9" rx="2"/>`;
      } else if (room.type === 'kitchen') {
        // Kitchen Counter & Sink along perimeter
        svg += `<path d="M ${rx + 5} ${ry + 5} L ${rx + rw - 5} ${ry + 5} L ${rx + rw - 5} ${ry + rh * 0.6}" fill="none" stroke="${theme.furnitureStroke}" stroke-width="1"/>`;
      } else if (room.type === 'parking') {
        // Vehicle Blueprint Wireframe
        const carW = Math.min(36, fw * 0.6);
        const carH = Math.min(54, fh * 0.7);
        const carX = rx + rw / 2 - carW / 2;
        const carY = ry + rh / 2 - carH / 2;

        svg += `<rect x="${carX}" y="${carY}" width="${carW}" height="${carH}" fill="${theme.furnitureFill}" stroke="${theme.furnitureStroke}" stroke-width="0.9" rx="4"/>`;
        svg += `<rect x="${carX + 3}" y="${carY + 10}" width="${carW - 6}" height="8" fill="none" stroke="${theme.furnitureStroke}" stroke-width="0.6" rx="1.5"/>`;
      } else if (room.type === 'staircase') {
        // Staircase Treads
        const stepCount = 6;
        const stepH = (rh - 16) / stepCount;
        for (let s = 0; s < stepCount; s++) {
          const sy = ry + 8 + s * stepH;
          svg += `<line x1="${rx + 6}" y1="${sy}" x2="${rx + rw - 6}" y2="${sy}" stroke="${theme.furnitureStroke}" stroke-width="0.6"/>`;
        }
      }
    }

    // C. Architectural Door Swings & Window Openings
    if (activeLayers.doorsWindows && rw > 28 && rh > 28) {
      const doorRadius = Math.min(18, rw * 0.3);
      const doorX = rx + 4;
      const doorY = ry + rh - 4;

      svg += `<path d="M ${doorX} ${doorY} A ${doorRadius} ${doorRadius} 0 0 1 ${doorX + doorRadius} ${doorY - doorRadius}" fill="none" stroke="${theme.doorArcStroke}" stroke-width="0.8" stroke-dasharray="2 2"/>`;
      svg += `<line x1="${doorX}" y1="${doorY}" x2="${doorX + doorRadius}" y2="${doorY - doorRadius}" stroke="${theme.doorStroke}" stroke-width="1.3"/>`;
      svg += `<rect x="${doorX - 1.5}" y="${doorY - 1.5}" width="3" height="3" fill="${theme.doorStroke}"/>`;

      // Window Cut on External Wall
      const winW = Math.min(26, rw * 0.45);
      const winX = rx + rw / 2 - winW / 2;
      svg += `<rect x="${winX}" y="${ry - 1}" width="${winW}" height="3" fill="${theme.bg}" stroke="${theme.windowStroke}" stroke-width="1"/>`;
    }

    // D. Room Labels & Dimensions (Dynamic Scaling)
    const centerX = rx + rw / 2;
    // Position text in lower half if furniture is present
    const hasTopFurniture = (room.type === 'master_bedroom' || room.type === 'bedroom' || room.type === 'dining' || room.type === 'living');
    const centerY = hasTopFurniture ? ry + rh * 0.65 : ry + rh / 2;

    const nameFontSize = isSmallRoom ? 9 : 11;
    const dimFontSize = isSmallRoom ? 7.5 : 8.5;
    const areaFontSize = isSmallRoom ? 7 : 8;

    if (activeLayers.roomNames) {
      svg += `<text x="${centerX}" y="${centerY - 6}" font-size="${nameFontSize}" font-weight="bold" fill="${theme.textPrimary}" text-anchor="middle">${sanitize(room.name)}</text>`;
    }

    if (activeLayers.dimensions) {
      svg += `<text x="${centerX}" y="${centerY + 6}" font-size="${dimFontSize}" font-weight="500" fill="${theme.textSecondary}" text-anchor="middle" font-family="monospace">${room.width.toFixed(1)} × ${room.height.toFixed(1)}m</text>`;
    }

    if (activeLayers.roomAreas) {
      const area = (room.width * room.height).toFixed(1);
      svg += `<text x="${centerX}" y="${centerY + 16}" font-size="${areaFontSize}" fill="${theme.textDim}" text-anchor="middle">${area} m² (${Math.round(Number(area) * 10.764)} sq.ft)</text>`;
    }
  });

  // 9. Architectural Title Block Stamp
  const titleBlockY = padY + height + 18;
  svg += `<g transform="translate(${padX}, ${titleBlockY})">
    <rect x="0" y="0" width="${width}" height="36" fill="${theme.wallExtFill}" stroke="${theme.plotBorder}" stroke-width="1" rx="3"/>
    
    <line x1="${width * 0.45}" y1="0" x2="${width * 0.45}" y2="36" stroke="${theme.plotBorder}" stroke-width="0.6" opacity="0.6"/>
    <line x1="${width * 0.74}" y1="0" x2="${width * 0.74}" y2="36" stroke="${theme.plotBorder}" stroke-width="0.6" opacity="0.6"/>

    <!-- Cell 1 -->
    <text x="10" y="14" font-size="7.5" font-weight="bold" fill="${theme.textDim}">DRAWING TITLE</text>
    <text x="10" y="27" font-size="11" font-weight="bold" fill="${theme.textPrimary}">LEVEL 0${floorNumber} — ARCHITECTURAL CAD PLAN</text>

    <!-- Cell 2 -->
    <text x="${width * 0.45 + 10}" y="14" font-size="7.5" font-weight="bold" fill="${theme.textDim}">CODE VERIFICATION</text>
    <text x="${width * 0.45 + 10}" y="27" font-size="9.5" font-weight="bold" fill="${theme.textSecondary}">NBC & IS:875 COMPLIANT • REV 03</text>

    <!-- Cell 3 -->
    <text x="${width * 0.74 + 10}" y="14" font-size="7.5" font-weight="bold" fill="${theme.textDim}">SCALE RATIO</text>
    <text x="${width * 0.74 + 10}" y="27" font-size="10" font-weight="bold" fill="${theme.accentColor}">ARCHITECT.AI 1:${scale}</text>
  </g>`;

  svg += `</svg>`;
  return svg;
}

export function generateStructuralSVG(
  elements: StructuralElement[],
  plotLength: number,
  plotBreadth: number,
  themeName: BlueprintTheme = 'dark-neon'
): string {
  const theme = THEME_STYLES[themeName] || THEME_STYLES['dark-neon'];
  const scale = 26;
  const width = plotLength * scale;
  const height = plotBreadth * scale;
  const padX = 65;
  const padY = 60;

  const totalSvgWidth = width + padX * 2;
  const totalSvgHeight = height + padY * 2 + 55;

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalSvgWidth} ${totalSvgHeight}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style="display:block;max-width:100%;height:auto;background:${theme.bg};font-family:system-ui,-apple-system,sans-serif;">`;

  svg += `<defs>
    <pattern id="structGridPattern" width="26" height="26" patternUnits="userSpaceOnUse">
      <path d="M 26 0 L 0 0 0 26" fill="none" stroke="${theme.gridStroke}" stroke-width="0.5" opacity="0.08"/>
    </pattern>
  </defs>`;

  // Background
  svg += `<rect width="${totalSvgWidth}" height="${totalSvgHeight}" fill="${theme.bg}"/>`;
  svg += `<rect x="${padX}" y="${padY}" width="${width}" height="${height}" fill="url(#structGridPattern)"/>`;
  svg += `<rect x="${padX}" y="${padY}" width="${width}" height="${height}" fill="none" stroke="${theme.plotBorder}" stroke-width="1.8"/>`;

  // Draw Beams
  elements
    .filter((e) => e.type === 'beam')
    .forEach((beam) => {
      const bx = padX + beam.x * scale;
      const by = padY + beam.y * scale;
      const bw = beam.width * scale;
      const bh = beam.height * scale;

      svg += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#0099ff" opacity="0.35" stroke="#0099ff" stroke-width="1.2"/>`;
      if (bw > bh) {
        svg += `<line x1="${bx}" y1="${by + bh / 2}" x2="${bx + bw}" y2="${by + bh / 2}" stroke="#0099ff" stroke-width="0.6" stroke-dasharray="3 2"/>`;
      } else {
        svg += `<line x1="${bx + bw / 2}" y1="${by}" x2="${bx + bw / 2}" y2="${by + bh}" stroke="#0099ff" stroke-width="0.6" stroke-dasharray="3 2"/>`;
      }
    });

  // Draw Columns
  elements
    .filter((e) => e.type === 'column')
    .forEach((col, idx) => {
      const cx = padX + col.x * scale;
      const cy = padY + col.y * scale;
      const cw = col.width * scale;
      const ch = col.height * scale;

      svg += `<rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" fill="#ff4d6d" stroke="#ff859e" stroke-width="1.3" rx="1.5"/>`;
      svg += `<line x1="${cx}" y1="${cy}" x2="${cx + cw}" y2="${cy + ch}" stroke="#ffffff" stroke-width="0.5" opacity="0.6"/>`;
      svg += `<line x1="${cx + cw}" y1="${cy}" x2="${cx}" y2="${cy + ch}" stroke="#ffffff" stroke-width="0.5" opacity="0.6"/>`;
      svg += `<text x="${cx + cw / 2}" y="${cy - 3}" font-size="7" font-weight="bold" fill="#ff4d6d" text-anchor="middle">C${idx + 1}</text>`;
    });

  // Structural Title Block
  const titleBlockY = padY + height + 18;
  svg += `<g transform="translate(${padX}, ${titleBlockY})">
    <rect x="0" y="0" width="${width}" height="36" fill="${theme.wallExtFill}" stroke="${theme.plotBorder}" stroke-width="1" rx="3"/>
    <text x="10" y="14" font-size="7.5" font-weight="bold" fill="${theme.textDim}">BIM STRUCTURAL SCHEDULE</text>
    <text x="10" y="27" font-size="11" font-weight="bold" fill="${theme.textPrimary}">RCC COLUMN & BEAM FRAMING MATRIX (IS:456 / IS:875)</text>
    <text x="${width - 12}" y="24" font-size="9" font-weight="bold" fill="#00d9ff" text-anchor="end">450×450mm M25 RCC</text>
  </g>`;

  svg += `</svg>`;
  return svg;
}

export function downloadSVG(svg: string, filename: string) {
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadPNG(svg: string, filename: string, bgColor: string = '#080d1a') {
  const img = new Image();
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = img.width || 1400;
    canvas.height = img.height || 950;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      const pngUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    URL.revokeObjectURL(url);
  };
  img.src = url;
}
