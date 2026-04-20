const express = require('express');
const router  = express.Router();
const Zone    = require('../models/Zone');
const AnalyticsEngine = require('../services/analyticsEngine');
const ScraperService  = require('../services/scraperService');

/* ═══════════════════════════════════════════════════════════
   DATA HARVESTING ROUTES
   ═══════════════════════════════════════════════════════════ */

// Endpoint to trigger scraping for Municipal & Market Data
router.post('/harvest', async (req, res) => {
  try {
    const { zoneName, municipalUrl, marketUrl, bounds, category } = req.body;
    
    if (!zoneName || !bounds) {
      return res.status(400).json({ success: false, message: 'zoneName and bounds (polygon coordinates) are required' });
    }

    // 1. Scrape data
    const harvestedMunicipal = await ScraperService.harvestMunicipalData(municipalUrl || 'https://example-gov.com/tenders', zoneName);
    const harvestedMarket    = await ScraperService.harvestMarketData(marketUrl || 'https://example-portal.com/real-estate', zoneName);

    // 2. Create Zone Object
    let zone = new Zone({
      name: zoneName,
      slug: zoneName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      category: category || 'MIXED-USE',
      center: { type: 'Point', coordinates: bounds[0][0] }, // Rough center based on first polygon point
      polygon: { type: 'Polygon', coordinates: [bounds] },
      areaSqKm: Math.floor(Math.random() * 15) + 5,
      population: Math.floor(Math.random() * 100000) + 20000,
      marketData: harvestedMarket,
      municipalProjects: harvestedMunicipal
    });

    // 3. Process into Growth Velocity Algorithm
    const analysis = AnalyticsEngine.analyzeZone(zone);
    Object.assign(zone, analysis);
    zone.lastUpdated = new Date();
    
    await zone.save();

    // 4. Re-rank everything
    const ranked = await Zone.find().sort({ growthVelocityScore: -1 });
    for (let i = 0; i < ranked.length; i++) {
        ranked[i].ranking = i + 1;
        await ranked[i].save();
    }

    res.status(201).json({ 
      success: true, 
      data: zone,
      message: `Successfully harvested and processed data for ${zoneName}` 
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ═══════════════════════════════════════════════════════════
   ZONE ROUTES
   ═══════════════════════════════════════════════════════════ */

// List all zones (light — excludes heavy time-series)
router.get('/zones', async (req, res) => {
  try {
    const { category, minScore, maxScore, sort, search } = req.query;
    const query = {};

    if (category) query.category = category;
    if (minScore || maxScore) {
      query.growthVelocityScore = {};
      if (minScore) query.growthVelocityScore.$gte = Number(minScore);
      if (maxScore) query.growthVelocityScore.$lte = Number(maxScore);
    }
    if (search) query.name = { $regex: search, $options: 'i' };

    let sortObj = { growthVelocityScore: -1 };
    if (sort === 'name')    sortObj = { name: 1 };
    if (sort === 'price')   sortObj = { 'marketData.avgPricePerSqFt': -1 };
    if (sort === 'ranking') sortObj = { ranking: 1 };

    const zones = await Zone.find(query).sort(sortObj).select('-marketData');
    res.json({ success: true, count: zones.length, data: zones });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get zone by slug (defined BEFORE :id so "slug" literal doesn't match)
router.get('/zones/slug/:slug', async (req, res) => {
  try {
    const zone = await Zone.findOne({ slug: req.params.slug });
    if (!zone) return res.status(404).json({ success: false, message: 'Zone not found' });
    res.json({ success: true, data: zone });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Nearby zones (geospatial)
router.get('/zones/nearby/:lng/:lat', async (req, res) => {
  try {
    const { lng, lat } = req.params;
    const maxDist = Number(req.query.maxDistance) || 15000;
    const zones = await Zone.find({
      center: {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: maxDist,
        },
      },
    }).select('-marketData');
    res.json({ success: true, data: zones });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Single zone with full data
router.get('/zones/:id', async (req, res) => {
  try {
    const zone = await Zone.findById(req.params.id);
    if (!zone) return res.status(404).json({ success: false, message: 'Zone not found' });
    res.json({ success: true, data: zone });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Import new zones from JSON payload
router.post('/zones', async (req, res) => {
  try {
    const rawData = req.body;
    if (!rawData) throw new Error("No data provided");
    
    // Accept a single zone object or an array of zones
    const zonesToInsert = Array.isArray(rawData) ? rawData : [rawData];
    
    const results = [];
    // Process analytics on each before saving
    for (let zoneData of zonesToInsert) {
      if (!zoneData.slug && zoneData.name) {
        zoneData.slug = zoneData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      }
      const zone = new Zone(zoneData);
      const analysis = AnalyticsEngine.analyzeZone(zone);
      Object.assign(zone, analysis);
      zone.lastUpdated = new Date();
      await zone.save();
      results.push(zone);
    }
    
    // Recalculate rankings
    const ranked = await Zone.find().sort({ growthVelocityScore: -1 });
    for (let i = 0; i < ranked.length; i++) {
      ranked[i].ranking = i + 1;
      await ranked[i].save();
    }
    
    res.status(201).json({ success: true, count: results.length, message: `Successfully added ${results.length} zones` });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// Delete all zones (database reset)
router.delete('/zones', async (req, res) => {
  try {
    await Zone.deleteMany({});
    res.json({ success: true, message: 'All zones deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ═══════════════════════════════════════════════════════════
   ANALYTICS ROUTES
   ═══════════════════════════════════════════════════════════ */

// Rankings
router.get('/analytics/rankings', async (req, res) => {
  try {
    const zones = await Zone.find()
      .sort({ growthVelocityScore: -1 })
      .select('name slug growthVelocityScore scores deltaAnalysis ranking center category areaSqKm population');
    res.json({ success: true, data: zones });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Summary dashboard metrics
router.get('/analytics/summary', async (req, res) => {
  try {
    const zones = await Zone.find();
    const total = zones.length;
    if (total === 0) return res.json({ success: true, data: null });

    const avgScore = zones.reduce((s, z) => s + z.growthVelocityScore, 0) / total;
    const topZone  = zones.sort((a, b) => b.growthVelocityScore - a.growthVelocityScore)[0];

    const ratingCounts = {};
    zones.forEach((z) => {
      const r = z.deltaAnalysis?.investmentRating || 'Hold';
      ratingCounts[r] = (ratingCounts[r] || 0) + 1;
    });

    const avgPrice = zones.reduce((s, z) => {
      const last = z.marketData?.[z.marketData.length - 1];
      return s + (last?.avgPricePerSqFt || 0);
    }, 0) / total;

    const totalActiveProjects = zones.reduce(
      (s, z) => s + (z.municipalProjects?.filter((p) => p.status !== 'completed').length || 0),
      0
    );

    res.json({
      success: true,
      data: {
        totalZones: total,
        averageGrowthScore: Math.round(avgScore * 100) / 100,
        topZone: { name: topZone.name, score: topZone.growthVelocityScore },
        ratingCounts,
        averagePricePerSqFt: Math.round(avgPrice),
        totalActiveProjects,
        lastUpdated: new Date(),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Compare zones
router.get('/analytics/comparison', async (req, res) => {
  try {
    const { zoneIds } = req.query;
    const query = zoneIds ? { _id: { $in: zoneIds.split(',') } } : {};
    const zones = await Zone.find(query).sort({ growthVelocityScore: -1 });

    const data = zones.map((z) => {
      const latest = z.marketData?.[z.marketData.length - 1] || {};
      return {
        id: z._id,
        name: z.name,
        slug: z.slug,
        growthVelocityScore: z.growthVelocityScore,
        scores: z.scores,
        currentPricePerSqFt:  latest.avgPricePerSqFt || 0,
        rentalYield:          z.deltaAnalysis?.currentRentalYield || 0,
        priceAppreciation:    z.deltaAnalysis?.priceAppreciationRate || 0,
        investmentRating:     z.deltaAnalysis?.investmentRating || 'Hold',
        activeProjects:       z.municipalProjects?.filter((p) => p.status !== 'completed').length || 0,
        projections:          z.projections,
        category:             z.category,
      };
    });

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Trend data for charts
router.get('/analytics/trends/:zoneId', async (req, res) => {
  try {
    const zone = await Zone.findById(req.params.zoneId);
    if (!zone) return res.status(404).json({ success: false, message: 'Zone not found' });

    const marketData = [...zone.marketData].sort((a, b) => new Date(a.date) - new Date(b.date));
    res.json({
      success: true,
      data: { zoneName: zone.name, marketData, projections: zone.projections, deltaAnalysis: zone.deltaAnalysis },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Recalculate all scores
router.post('/analytics/recalculate', async (req, res) => {
  try {
    const zones = await Zone.find();
    for (const zone of zones) {
      const analysis = AnalyticsEngine.analyzeZone(zone);
      Object.assign(zone, analysis);
      zone.lastUpdated = new Date();
      await zone.save();
    }
    // Assign rankings
    const ranked = await Zone.find().sort({ growthVelocityScore: -1 });
    for (let i = 0; i < ranked.length; i++) {
      ranked[i].ranking = i + 1;
      await ranked[i].save();
    }
    res.json({ success: true, message: `Recalculated scores for ${zones.length} zones` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Seed data endpoint
router.post('/data/seed', async (req, res) => {
  try {
    const seedData = require('../seed/seedData');
    await seedData.seed();
    res.json({ success: true, message: 'Sample data seeded successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
