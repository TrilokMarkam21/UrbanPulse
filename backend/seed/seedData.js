/**
 * UrbanPulse — Seed Data
 * Generates realistic sample data for 15 Bangalore micro-markets.
 * Run with:  node seed/seedData.js
 */

const mongoose = require('mongoose');
const dotenv   = require('dotenv');
const path     = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Zone            = require('../models/Zone');
const AnalyticsEngine = require('../services/analyticsEngine');

/* ─── Helpers ─────────────────────────────────────────────── */

function polygon(center, sizeX = 0.022, sizeY = 0.016) {
  const [lng, lat] = center;
  const hx = sizeX / 2;
  const hy = sizeY / 2;
  // deterministic "jitter" based on center coords
  const j = (seed) => ((Math.sin(seed * 9301 + 49297) % 1) * 0.003) - 0.0015;
  const p1 = [lng - hx + j(lng), lat - hy + j(lat)];
  return {
    type: 'Polygon',
    coordinates: [[
      p1,
      [lng + hx + j(lng + 1), lat - hy + j(lat + 1)],
      [lng + hx + j(lng + 2), lat + hy + j(lat + 2)],
      [lng - hx + j(lng + 3), lat + hy + j(lat + 3)],
      p1,
    ]],
  };
}

function timeSeries(basePrice, months, annualGrowth, cfg = {}) {
  const {
    baseListing   = 350,
    baseSearch    = 6000,
    baseTx        = 60,
    baseRental    = 3.2,
    baseInventory = 7,
    baseLaunches  = 4,
    baseAbsorption = 55,
  } = cfg;

  const data = [];
  let price = basePrice;
  const start = new Date('2024-01-01');

  for (let i = 0; i < months; i++) {
    const date = new Date(start);
    date.setMonth(date.getMonth() + i);

    const monthRate = annualGrowth / 12;
    // deterministic noise using sin
    const noise = Math.sin(i * 17 + basePrice * 0.1) * 0.005;
    price = price * (1 + monthRate + noise);

    data.push({
      date,
      avgPricePerSqFt:    Math.round(price),
      medianPrice:         Math.round(price * 0.94),
      listingCount:        Math.round(baseListing + i * 8 * annualGrowth + Math.sin(i * 3) * 30),
      searchVolume:        Math.round(baseSearch + i * 150 * annualGrowth + Math.sin(i * 5) * 500),
      transactionCount:    Math.round(baseTx + i * 2 * annualGrowth + Math.sin(i * 7) * 10),
      rentalYieldPercent:  Math.round((baseRental + Math.sin(i * 2) * 0.3) * 100) / 100,
      inventoryMonths:     Math.round((baseInventory - annualGrowth * i * 0.1 + Math.sin(i) * 0.5) * 10) / 10,
      newLaunches:         Math.round(baseLaunches + Math.sin(i * 4) * 2 + annualGrowth * 3),
      absorptionRate:      Math.round((baseAbsorption + annualGrowth * 10 + Math.sin(i * 6) * 5) * 10) / 10,
    });
  }
  return data;
}

/* ─── Zone Definitions ────────────────────────────────────── */

const ZONES = [
  {
    name: 'Devanahalli',
    slug: 'devanahalli',
    center: [77.7116, 13.2487],
    areaSqKm: 14.2, population: 95000, category: 'mixed',
    description: 'Strategic growth corridor near Kempegowda International Airport. Major infrastructure investments including BIAL expansion, aerospace park, and upcoming metro connectivity are driving rapid urbanization and land value appreciation.',
    basePrice: 4200, growth: 0.18,
    marketCfg: { baseListing: 420, baseSearch: 9000, baseTx: 75, baseRental: 3.8, baseInventory: 5, baseLaunches: 6, baseAbsorption: 70 },
    projects: [
      { title: 'BIAL Airport Expansion Phase 2', type: 'commercial', status: 'in-progress', budget: 13000, impactLevel: 'high', startDate: '2024-03-01', expectedCompletion: '2027-06-01', description: 'Second terminal and expanded runway capacity increasing handling to 65M passengers' },
      { title: 'Namma Metro Extension to Airport', type: 'metro', status: 'approved', budget: 4800, impactLevel: 'high', startDate: '2025-01-01', expectedCompletion: '2028-12-01', description: 'Purple Line extension providing direct metro connectivity from CBD to airport' },
      { title: 'Aerospace & Defence SEZ', type: 'IT-park', status: 'in-progress', budget: 2500, impactLevel: 'high', startDate: '2024-06-01', expectedCompletion: '2026-12-01', description: 'Dedicated aerospace special economic zone with R&D facilities' },
      { title: 'NH-44 Grade-separated Interchange', type: 'flyover', status: 'in-progress', budget: 850, impactLevel: 'medium', startDate: '2024-04-01', expectedCompletion: '2025-12-01', description: 'Grade-separated junction easing traffic on airport road' },
      { title: 'Cauvery Water Supply Extension', type: 'water', status: 'approved', budget: 320, impactLevel: 'medium', startDate: '2025-03-01', expectedCompletion: '2026-06-01', description: 'Piped Cauvery water for newly developed residential layouts' },
    ],
  },
  {
    name: 'Whitefield',
    slug: 'whitefield',
    center: [77.7500, 12.9698],
    areaSqKm: 11.8, population: 620000, category: 'IT-corridor',
    description: 'Bangalore\'s premier IT hub housing ITPL, major tech parks, and a thriving residential ecosystem. Metro Purple Line extension will transform connectivity and accelerate high-density residential development.',
    basePrice: 7200, growth: 0.14,
    marketCfg: { baseListing: 580, baseSearch: 12000, baseTx: 110, baseRental: 3.5, baseInventory: 6, baseLaunches: 8, baseAbsorption: 65 },
    projects: [
      { title: 'Purple Line Metro Extension to Whitefield', type: 'metro', status: 'in-progress', budget: 3200, impactLevel: 'high', startDate: '2024-01-01', expectedCompletion: '2026-06-01', description: 'Metro connectivity from Baiyappanahalli to Whitefield with 5 new stations' },
      { title: 'ITPL Road Widening (8-lane)', type: 'road', status: 'in-progress', budget: 420, impactLevel: 'high', startDate: '2024-02-01', expectedCompletion: '2025-08-01', description: 'Eight-lane road widening to ease chronic congestion' },
      { title: 'Peripheral Ring Road Segment', type: 'road', status: 'approved', budget: 1800, impactLevel: 'high', startDate: '2025-06-01', expectedCompletion: '2028-12-01', description: 'PRR eastern segment connecting ORR to airport road' },
      { title: 'Integrated Township Water Network', type: 'water', status: 'completed', budget: 180, impactLevel: 'medium', startDate: '2023-01-01', expectedCompletion: '2024-06-01', description: 'Underground water pipeline network for tech park area' },
    ],
  },
  {
    name: 'Sarjapur Road',
    slug: 'sarjapur-road',
    center: [77.7165, 12.9100],
    areaSqKm: 9.5, population: 380000, category: 'mixed',
    description: 'Rapidly developing corridor connecting ORR to the southern tech hubs. Proximity to major IT parks in Bellandur and Electronic City makes it a hotspot for young professional housing demand.',
    basePrice: 6800, growth: 0.16,
    marketCfg: { baseListing: 500, baseSearch: 10000, baseTx: 95, baseRental: 3.6, baseInventory: 5.5, baseLaunches: 7, baseAbsorption: 68 },
    projects: [
      { title: 'Sarjapur Road Flyover (3.2 km)', type: 'flyover', status: 'in-progress', budget: 650, impactLevel: 'high', startDate: '2024-05-01', expectedCompletion: '2026-03-01', description: 'Elevated corridor over congested Sarjapur-ORR junction' },
      { title: 'Integrated Commercial Township', type: 'commercial', status: 'approved', budget: 1200, impactLevel: 'high', startDate: '2025-04-01', expectedCompletion: '2027-06-01', description: 'Mixed-use commercial development with retail and office space' },
      { title: 'Storm Water Drain Rehabilitation', type: 'sewage', status: 'in-progress', budget: 280, impactLevel: 'medium', startDate: '2024-03-01', expectedCompletion: '2025-09-01', description: 'Complete storm water drain network to prevent flooding' },
      { title: 'Multi-modal Transit Hub', type: 'road', status: 'announced', budget: 900, impactLevel: 'high', startDate: '2025-09-01', expectedCompletion: '2028-03-01', description: 'Bus rapid transit and feeder connectivity hub' },
    ],
  },
  {
    name: 'Thanisandra',
    slug: 'thanisandra',
    center: [77.6365, 13.0600],
    areaSqKm: 8.2, population: 220000, category: 'residential',
    description: 'Emerging residential hotspot in North Bangalore with excellent connectivity to Manyata Tech Park and Hebbal. Rapid development of gated communities and social infrastructure.',
    basePrice: 5800, growth: 0.13,
    marketCfg: { baseListing: 380, baseSearch: 7500, baseTx: 70, baseRental: 3.4, baseInventory: 6.5, baseLaunches: 5, baseAbsorption: 60 },
    projects: [
      { title: 'Thanisandra Main Road Widening', type: 'road', status: 'in-progress', budget: 350, impactLevel: 'high', startDate: '2024-04-01', expectedCompletion: '2025-10-01', description: 'Four-lane to six-lane widening with dedicated bus lane' },
      { title: 'Government Medical College', type: 'hospital', status: 'approved', budget: 520, impactLevel: 'medium', startDate: '2025-06-01', expectedCompletion: '2027-12-01', description: '500-bed government medical college and hospital' },
      { title: 'North Bangalore Sewage Treatment', type: 'sewage', status: 'in-progress', budget: 240, impactLevel: 'medium', startDate: '2024-02-01', expectedCompletion: '2025-06-01', description: '40 MLD sewage treatment plant' },
    ],
  },
  {
    name: 'Hennur',
    slug: 'hennur',
    center: [77.6400, 13.0350],
    areaSqKm: 7.8, population: 195000, category: 'residential',
    description: 'Well-connected residential corridor between Hebbal and KR Puram with proximity to multiple tech parks. Growing as an affordable alternative to established IT corridors.',
    basePrice: 5400, growth: 0.12,
    marketCfg: { baseListing: 340, baseSearch: 6800, baseTx: 62, baseRental: 3.3, baseInventory: 7, baseLaunches: 4, baseAbsorption: 56 },
    projects: [
      { title: 'Hennur-Bagalur Road Upgrade', type: 'road', status: 'in-progress', budget: 280, impactLevel: 'medium', startDate: '2024-03-01', expectedCompletion: '2025-12-01', description: 'Arterial road upgrade with signal-free corridor' },
      { title: 'Community Park & Sports Complex', type: 'park', status: 'approved', budget: 85, impactLevel: 'low', startDate: '2025-02-01', expectedCompletion: '2026-04-01', description: '25-acre integrated sports and recreation facility' },
      { title: 'Cauvery Water Phase V Extension', type: 'water', status: 'in-progress', budget: 190, impactLevel: 'medium', startDate: '2024-06-01', expectedCompletion: '2025-08-01', description: 'Piped water supply to 15,000 households' },
    ],
  },
  {
    name: 'Bagalur',
    slug: 'bagalur',
    center: [77.6700, 13.1350],
    areaSqKm: 16.5, population: 75000, category: 'residential',
    description: 'Next frontier of North Bangalore development with large land parcels and proximity to Kempegowda International Airport. Emerging as the go-to destination for plotted developments and villa projects.',
    basePrice: 3600, growth: 0.20,
    marketCfg: { baseListing: 280, baseSearch: 5500, baseTx: 45, baseRental: 3.9, baseInventory: 5, baseLaunches: 6, baseAbsorption: 72 },
    projects: [
      { title: 'Airport Approach Road (6-lane)', type: 'road', status: 'in-progress', budget: 1100, impactLevel: 'high', startDate: '2024-01-01', expectedCompletion: '2026-06-01', description: 'Premium six-lane approach road connecting to airport' },
      { title: 'International Convention Centre', type: 'commercial', status: 'announced', budget: 2200, impactLevel: 'high', startDate: '2025-10-01', expectedCompletion: '2028-10-01', description: 'World-class convention and exhibition centre' },
      { title: 'Bagalur Lake Restoration', type: 'park', status: 'in-progress', budget: 45, impactLevel: 'low', startDate: '2024-07-01', expectedCompletion: '2025-06-01', description: 'Lake rejuvenation and surrounding park development' },
      { title: 'Regional Sewage Network', type: 'sewage', status: 'approved', budget: 380, impactLevel: 'medium', startDate: '2025-04-01', expectedCompletion: '2027-03-01', description: 'Centralized sewage collection and treatment' },
    ],
  },
  {
    name: 'Yelahanka',
    slug: 'yelahanka',
    center: [77.5700, 13.1000],
    areaSqKm: 13.0, population: 310000, category: 'mixed',
    description: 'Established satellite town along the airport road with mature social infrastructure. Benefiting from BIAL growth spill-over and upcoming peripheral ring road connectivity.',
    basePrice: 5200, growth: 0.11,
    marketCfg: { baseListing: 360, baseSearch: 7000, baseTx: 65, baseRental: 3.2, baseInventory: 7.5, baseLaunches: 4, baseAbsorption: 52 },
    projects: [
      { title: 'Yelahanka Junction Flyover', type: 'flyover', status: 'in-progress', budget: 480, impactLevel: 'high', startDate: '2024-02-01', expectedCompletion: '2026-01-01', description: 'Grade-separated junction at Yelahanka town centre' },
      { title: 'Smart City Street Lighting', type: 'road', status: 'completed', budget: 35, impactLevel: 'low', startDate: '2023-06-01', expectedCompletion: '2024-03-01', description: 'LED smart street lighting across 120 km of roads' },
      { title: 'CBSE Model School', type: 'school', status: 'approved', budget: 65, impactLevel: 'medium', startDate: '2025-06-01', expectedCompletion: '2027-06-01', description: 'Government model school with capacity for 2,000 students' },
    ],
  },
  {
    name: 'KR Puram',
    slug: 'kr-puram',
    center: [77.7000, 13.0000],
    areaSqKm: 10.0, population: 280000, category: 'mixed',
    description: 'Major transit node at the intersection of ORR and Old Madras Road. Metro connectivity and road upgrades are unlocking significant residential and commercial potential.',
    basePrice: 5600, growth: 0.11,
    marketCfg: { baseListing: 370, baseSearch: 7200, baseTx: 68, baseRental: 3.1, baseInventory: 7, baseLaunches: 5, baseAbsorption: 54 },
    projects: [
      { title: 'KR Puram Metro Hub (Purple & Green)', type: 'metro', status: 'in-progress', budget: 1800, impactLevel: 'high', startDate: '2024-01-01', expectedCompletion: '2026-12-01', description: 'Interchange station connecting Purple and Green metro lines' },
      { title: 'Old Madras Road Signal-free Corridor', type: 'road', status: 'approved', budget: 620, impactLevel: 'high', startDate: '2025-03-01', expectedCompletion: '2027-06-01', description: '12 km signal-free corridor with underpasses' },
      { title: 'KR Puram Railway Station Modernization', type: 'commercial', status: 'in-progress', budget: 340, impactLevel: 'medium', startDate: '2024-06-01', expectedCompletion: '2026-03-01', description: 'Station upgrade with commercial complex integration' },
    ],
  },
  {
    name: 'Bellandur',
    slug: 'bellandur',
    center: [77.6700, 12.9300],
    areaSqKm: 8.0, population: 340000, category: 'IT-corridor',
    description: 'ORR IT corridor adjacent to Sarjapur andMarathahalli. Home to large tech campuses with high rental demand, though lake pollution and traffic issues present challenges.',
    basePrice: 7600, growth: 0.10,
    marketCfg: { baseListing: 450, baseSearch: 9500, baseTx: 85, baseRental: 3.0, baseInventory: 8, baseLaunches: 5, baseAbsorption: 50 },
    projects: [
      { title: 'Bellandur Lake Rejuvenation', type: 'park', status: 'in-progress', budget: 450, impactLevel: 'high', startDate: '2024-01-01', expectedCompletion: '2026-06-01', description: 'Comprehensive lake cleanup and waterfront promenade development' },
      { title: 'ORR Junction Underpass (Bellandur Gate)', type: 'road', status: 'approved', budget: 380, impactLevel: 'high', startDate: '2025-02-01', expectedCompletion: '2026-08-01', description: 'Vehicle underpass at congested Bellandur Gate junction' },
      { title: 'Sewage Diversion Pipeline', type: 'sewage', status: 'in-progress', budget: 560, impactLevel: 'medium', startDate: '2024-04-01', expectedCompletion: '2025-12-01', description: 'Diverting sewage inflow away from Bellandur lake system' },
    ],
  },
  {
    name: 'Kanakapura Road',
    slug: 'kanakapura-road',
    center: [77.5500, 12.8500],
    areaSqKm: 12.0, population: 180000, category: 'residential',
    description: 'Southern growth corridor with metro Green Line connectivity. Affordable pricing and improving infrastructure are attracting first-time homebuyers and mid-segment developers.',
    basePrice: 4800, growth: 0.12,
    marketCfg: { baseListing: 320, baseSearch: 6200, baseTx: 55, baseRental: 3.4, baseInventory: 7, baseLaunches: 4, baseAbsorption: 55 },
    projects: [
      { title: 'Green Line Metro Phase 2 Extension', type: 'metro', status: 'in-progress', budget: 2800, impactLevel: 'high', startDate: '2024-02-01', expectedCompletion: '2027-06-01', description: 'Metro extension from Anjanapura to NICE junction with 4 stations' },
      { title: 'NICE Road Interchange Upgrade', type: 'road', status: 'approved', budget: 420, impactLevel: 'medium', startDate: '2025-05-01', expectedCompletion: '2026-12-01', description: 'Improved access ramps to NICE expressway' },
      { title: 'Kanakapura Lake Park Development', type: 'park', status: 'in-progress', budget: 55, impactLevel: 'low', startDate: '2024-08-01', expectedCompletion: '2025-06-01', description: 'Public park and walking trails around restored lake' },
    ],
  },
  {
    name: 'Marathahalli',
    slug: 'marathahalli',
    center: [77.7000, 12.9600],
    areaSqKm: 7.5, population: 420000, category: 'IT-corridor',
    description: 'Established IT corridor along ORR with high population density. Mature market with strong rental demand but limited appreciation potential due to infrastructure constraints.',
    basePrice: 7000, growth: 0.08,
    marketCfg: { baseListing: 480, baseSearch: 8500, baseTx: 90, baseRental: 2.9, baseInventory: 9, baseLaunches: 3, baseAbsorption: 45 },
    projects: [
      { title: 'Marathahalli Bridge Expansion', type: 'flyover', status: 'in-progress', budget: 380, impactLevel: 'high', startDate: '2024-03-01', expectedCompletion: '2025-12-01', description: 'Widening and strengthening of the ORR Marathahalli bridge' },
      { title: 'Underground Cabling Project', type: 'road', status: 'completed', budget: 120, impactLevel: 'low', startDate: '2023-06-01', expectedCompletion: '2024-09-01', description: 'Undergrounding of power cables along ORR service road' },
    ],
  },
  {
    name: 'Bannerghatta Road',
    slug: 'bannerghatta-road',
    center: [77.5900, 12.8800],
    areaSqKm: 10.5, population: 290000, category: 'mixed',
    description: 'Southern arterial corridor connecting JP Nagar to the Bannerghatta National Park periphery. Mix of established residential zones and newer developments near NICE Road.',
    basePrice: 6200, growth: 0.09,
    marketCfg: { baseListing: 400, baseSearch: 7800, baseTx: 72, baseRental: 3.0, baseInventory: 8, baseLaunches: 4, baseAbsorption: 48 },
    projects: [
      { title: 'Bannerghatta Road Signal-free Corridor', type: 'road', status: 'approved', budget: 780, impactLevel: 'high', startDate: '2025-03-01', expectedCompletion: '2027-09-01', description: '10 km signal-free corridor with 4 underpasses' },
      { title: 'Gottigere Metro Station Area Dev.', type: 'metro', status: 'in-progress', budget: 250, impactLevel: 'medium', startDate: '2024-06-01', expectedCompletion: '2025-12-01', description: 'Transit-oriented development around new metro station' },
      { title: 'Multi-speciality Government Hospital', type: 'hospital', status: 'announced', budget: 680, impactLevel: 'medium', startDate: '2026-01-01', expectedCompletion: '2028-06-01', description: '800-bed multi-speciality hospital' },
    ],
  },
  {
    name: 'Hebbal',
    slug: 'hebbal',
    center: [77.5900, 13.0400],
    areaSqKm: 8.0, population: 350000, category: 'commercial',
    description: 'Premium commercial and residential hub at the ORR-airport road junction. Home to Manyata Tech Park and high-end residential projects. Largely developed with limited upside.',
    basePrice: 9200, growth: 0.06,
    marketCfg: { baseListing: 300, baseSearch: 6500, baseTx: 50, baseRental: 2.6, baseInventory: 10, baseLaunches: 2, baseAbsorption: 38 },
    projects: [
      { title: 'Hebbal Flyover Extension', type: 'flyover', status: 'completed', budget: 520, impactLevel: 'high', startDate: '2023-01-01', expectedCompletion: '2024-08-01', description: 'Extended flyover reducing airport road congestion' },
      { title: 'Manyata Tech Park Phase 3', type: 'IT-park', status: 'in-progress', budget: 1500, impactLevel: 'medium', startDate: '2024-04-01', expectedCompletion: '2026-03-01', description: '5M sq ft additional office space in tech park' },
    ],
  },
  {
    name: 'Electronic City',
    slug: 'electronic-city',
    center: [77.6700, 12.8450],
    areaSqKm: 13.5, population: 450000, category: 'IT-corridor',
    description: 'Bangalore\'s original IT hub with established tech campuses of Infosys, Wipro, and TCS. Mature market with stable rental yields but muted capital appreciation.',
    basePrice: 5800, growth: 0.07,
    marketCfg: { baseListing: 440, baseSearch: 7000, baseTx: 80, baseRental: 2.8, baseInventory: 9.5, baseLaunches: 3, baseAbsorption: 42 },
    projects: [
      { title: 'Electronic City Flyover Phase 2', type: 'flyover', status: 'in-progress', budget: 920, impactLevel: 'high', startDate: '2024-01-01', expectedCompletion: '2026-06-01', description: 'Second elevated corridor for Hosur Road traffic' },
      { title: 'ELCITA Smart City Infrastructure', type: 'road', status: 'in-progress', budget: 200, impactLevel: 'medium', startDate: '2024-03-01', expectedCompletion: '2025-06-01', description: 'Smart traffic management and IoT infrastructure' },
      { title: 'Bio-pharma Research Park', type: 'IT-park', status: 'announced', budget: 800, impactLevel: 'medium', startDate: '2025-09-01', expectedCompletion: '2028-03-01', description: 'Dedicated bio-pharma R&D campus' },
    ],
  },
  {
    name: 'HSR Layout',
    slug: 'hsr-layout',
    center: [77.6400, 12.9150],
    areaSqKm: 5.5, population: 250000, category: 'residential',
    description: 'Premium residential locality popular with IT professionals and startup community. Fully developed with excellent social infrastructure. High floor prices limit new investor entry.',
    basePrice: 9800, growth: 0.05,
    marketCfg: { baseListing: 280, baseSearch: 5800, baseTx: 45, baseRental: 2.5, baseInventory: 11, baseLaunches: 2, baseAbsorption: 35 },
    projects: [
      { title: 'HSR BDA Park Upgrade', type: 'park', status: 'in-progress', budget: 25, impactLevel: 'low', startDate: '2024-06-01', expectedCompletion: '2025-03-01', description: 'Landscape and amenity upgrade of sector parks' },
      { title: 'Hosur Road – HSR Connector Widening', type: 'road', status: 'approved', budget: 180, impactLevel: 'medium', startDate: '2025-04-01', expectedCompletion: '2026-06-01', description: 'Road widening for improved connectivity to Hosur Road' },
    ],
  },
];

/* ─── Seed function ───────────────────────────────────────── */

async function seed() {
  // Clear existing data
  await Zone.deleteMany({});
  console.log('🗑️  Cleared existing zone data');

  const docs = [];

  for (const z of ZONES) {
    const marketData = timeSeries(z.basePrice, 24, z.growth, z.marketCfg);

    const projects = z.projects.map((p) => ({
      ...p,
      startDate: new Date(p.startDate),
      expectedCompletion: new Date(p.expectedCompletion),
    }));

    const doc = {
      name:         z.name,
      slug:         z.slug,
      city:         'Bangalore',
      state:        'Karnataka',
      description:  z.description,
      geometry:     polygon(z.center),
      center:       { type: 'Point', coordinates: z.center },
      areaSqKm:     z.areaSqKm,
      population:   z.population,
      category:     z.category,
      municipalProjects: projects,
      marketData,
    };

    // Run analytics engine
    const analysis = AnalyticsEngine.analyzeZone(doc);
    Object.assign(doc, analysis);

    docs.push(doc);
  }

  // Sort by score and assign rankings
  docs.sort((a, b) => b.growthVelocityScore - a.growthVelocityScore);
  docs.forEach((d, i) => { d.ranking = i + 1; });

  await Zone.insertMany(docs);
  console.log(`✅  Seeded ${docs.length} zones with analytics data`);
}

/* ─── Stand-alone execution ───────────────────────────────── */

if (require.main === module) {
  const connectDB = require('../config/db');
  (async () => {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('📦 Connected to MongoDB');
    await seed();
    console.log('🏁 Seed complete — exiting');
    process.exit(0);
  })();
}

module.exports = { seed };
