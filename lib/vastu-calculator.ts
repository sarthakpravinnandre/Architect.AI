// Vastu Shastra Architectural Intelligence Engine

import { Room, VastuCompliance, Direction } from './types';

// Classical Vastu Zone Elements & Ideal Room Types
export const VASTU_ZONES: Record<Direction, { element: string; deity: string; idealRooms: string[]; description: string }> = {
  Northeast: {
    element: 'Jal (Water & Ether)',
    deity: 'Ishana (Supreme Consciousness)',
    idealRooms: ['pooja', 'foyer', 'balcony', 'living'],
    description: 'Most auspicious corner for spiritual clarity, light, and pure energy flow.',
  },
  North: {
    element: 'Jal (Water)',
    deity: 'Kubera (Wealth & Prosperity)',
    idealRooms: ['living', 'foyer', 'balcony'],
    description: 'Brings abundance and career opportunities; keep open and well-lit.',
  },
  East: {
    element: 'Surya (Solar / Light)',
    deity: 'Indra (Vitality & Health)',
    idealRooms: ['living', 'dining', 'foyer'],
    description: 'Welcomes the morning sun; excellent for social and dining spaces.',
  },
  Southeast: {
    element: 'Agni (Fire)',
    deity: 'Agni (Energy & Digestion)',
    idealRooms: ['kitchen', 'utility'],
    description: 'The fire corner; strictly ideal for cooking platforms and electrical switchboards.',
  },
  South: {
    element: 'Prithvi / Tejas',
    deity: 'Yama (Discipline & Strength)',
    idealRooms: ['bedroom', 'toilet', 'storage'],
    description: 'Solid heavy construction; suitable for secondary bedrooms and storage.',
  },
  Southwest: {
    element: 'Prithvi (Earth & Stability)',
    deity: 'Nirriti (Groundedness & Authority)',
    idealRooms: ['master_bedroom', 'bedroom', 'storage'],
    description: 'The earth anchor; prime location for the master suite and head of household.',
  },
  West: {
    element: 'Vayu / Varuna (Water & Wind)',
    deity: 'Varuna (Gains & Relationships)',
    idealRooms: ['dining', 'bedroom', 'bathroom'],
    description: 'Favorable for children’s bedrooms, dining areas, and overhead water storage.',
  },
  Northwest: {
    element: 'Vayu (Air & Movement)',
    deity: 'Vayu (Circulation & Change)',
    idealRooms: ['parking', 'bathroom', 'bedroom', 'storage'],
    description: 'Movement zone; ideal for guest suites, parking garages, and vehicle movement.',
  },
};

export function calculateVastuCompliance(
  rooms: Room[],
  plotLength: number,
  plotBreadth: number,
  entrance: Direction = 'Northeast'
): VastuCompliance {
  let score = 75; // base score
  const recommendations: string[] = [];

  const details = {
    entranceDirection: entrance === 'Northeast' || entrance === 'North' || entrance === 'East',
    kitchenPlacement: false,
    bedroomPlacement: false,
    bathroomPlacement: false,
    livingPlacement: false,
    poojaPlacement: false,
  };

  if (details.entranceDirection) {
    score += 10;
  } else {
    score -= 10;
    recommendations.push(`Entrance facing ${entrance} is acceptable; placing an auspicious brass threshold or crystal enhances energy balance.`);
  }

  // Check Kitchen in Southeast or East
  const kitchens = rooms.filter((r) => r.type === 'kitchen');
  if (kitchens.some((k) => k.zone === 'Southeast' || k.zone === 'East')) {
    details.kitchenPlacement = true;
    score += 8;
  } else {
    recommendations.push('Kitchen is ideally positioned in Southeast (Agni Fire Zone) for optimal energy and health.');
  }

  // Check Master Bedroom in Southwest
  const masterBeds = rooms.filter((r) => r.type === 'master_bedroom' || r.type === 'bedroom');
  if (masterBeds.some((b) => b.zone === 'Southwest' || b.zone === 'West')) {
    details.bedroomPlacement = true;
    score += 8;
  } else {
    recommendations.push('Master Suite is recommended in the Southwest corner (Earth Zone) for groundedness and leadership.');
  }

  // Check Pooja in Northeast
  const poojas = rooms.filter((r) => r.type === 'pooja');
  if (poojas.length > 0 && poojas.some((p) => p.zone === 'Northeast' || p.zone === 'North' || p.zone === 'East')) {
    details.poojaPlacement = true;
    score += 5;
  }

  // Check Bathrooms away from Northeast
  const baths = rooms.filter((r) => r.type === 'bathroom' || r.type === 'toilet');
  if (!baths.some((b) => b.zone === 'Northeast')) {
    details.bathroomPlacement = true;
    score += 4;
  } else {
    score -= 12;
    recommendations.push('Avoid locating bathrooms in the sacred Northeast quadrant; consider shifting towards Northwest or South.');
  }

  // Check Living Room in North/East
  const livingRooms = rooms.filter((r) => r.type === 'living');
  if (livingRooms.some((l) => l.zone === 'North' || l.zone === 'Northeast' || l.zone === 'East')) {
    details.livingPlacement = true;
  }

  // Build Zone Breakdown
  const allZones: Direction[] = ['North', 'Northeast', 'East', 'Southeast', 'South', 'Southwest', 'West', 'Northwest'];
  const zoneBreakdown = allZones.map((zone) => {
    const zoneInfo = VASTU_ZONES[zone];
    const occupyingRooms = rooms.filter((r) => r.zone === zone);
    const roomNames = occupyingRooms.map((r) => r.name).join(', ');

    let status: 'optimal' | 'moderate' | 'non-compliant' = 'moderate';
    let advice = zoneInfo.description;

    if (occupyingRooms.length > 0) {
      const isOptimal = occupyingRooms.some((r) => zoneInfo.idealRooms.includes(r.type));
      if (isOptimal) {
        status = 'optimal';
        advice = `Properly aligned with ${zoneInfo.element}. Enhances vitality and comfort.`;
      } else if (zone === 'Northeast' && occupyingRooms.some((r) => r.type === 'bathroom')) {
        status = 'non-compliant';
        advice = 'Conflict with water element; recommend remedial vastu pyramid or mirror treatment.';
      }
    }

    return {
      zone,
      element: zoneInfo.element,
      status,
      roomType: roomNames || 'Open Circulation',
      advice,
    };
  });

  const finalScore = Math.min(100, Math.max(35, score));

  return {
    score: finalScore,
    isCompliant: finalScore >= 75,
    entranceDirection: entrance,
    recommendations,
    details,
    zoneBreakdown,
  };
}
