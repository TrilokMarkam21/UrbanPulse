/**
 * UrbanPulse Analytics Engine
 * ---
 * Core algorithm that calculates the Growth Velocity Score (GVS),
 * delta analysis, and trend projections for each geographic zone.
 */

class AnalyticsEngine {
  /* ── Weight configuration ────────────────────────────────── */
  static WEIGHTS = {
    infrastructure: 0.35,
    marketActivity: 0.25,
    priceMomentum:  0.25,
    supplyDemand:   0.15,
  };

  /* ═══════════════════════════════════════════════════════════
     Growth Velocity Score  (0 – 100)
     ═══════════════════════════════════════════════════════════ */

  static calculateGrowthVelocityScore(zone) {
    const infraScore       = this.calcInfrastructure(zone.municipalProjects);
    const marketScore      = this.calcMarketActivity(zone.marketData);
    const priceScore       = this.calcPriceMomentum(zone.marketData);
    const supplyDemandScore = this.calcSupplyDemand(zone.marketData);

    const overall =
      infraScore       * this.WEIGHTS.infrastructure +
      marketScore      * this.WEIGHTS.marketActivity +
      priceScore       * this.WEIGHTS.priceMomentum  +
      supplyDemandScore * this.WEIGHTS.supplyDemand;

    return {
      overall:   Math.round(overall * 100) / 100,
      breakdown: {
        infrastructure: Math.round(infraScore * 100) / 100,
        marketActivity: Math.round(marketScore * 100) / 100,
        priceMomentum:  Math.round(priceScore * 100) / 100,
        supplyDemand:   Math.round(supplyDemandScore * 100) / 100,
      },
    };
  }

  /* ── Infrastructure sub-score ────────────────────────────── */

  static calcInfrastructure(projects) {
    if (!projects || projects.length === 0) return 10;

    let score = 0;

    // Factor 1 — active project count (max 30 pts)
    const active = projects.filter((p) => p.status !== 'completed');
    score += Math.min(active.length * 6, 30);

    // Factor 2 — total budget proxy (max 25 pts)
    const totalBudget = projects.reduce((s, p) => s + (p.budget || 0), 0);
    score += Math.min(totalBudget / 200, 25);

    // Factor 3 — high-impact types (max 25 pts)
    const highImpact = ['metro', 'flyover', 'IT-park', 'commercial'];
    const hiCount = projects.filter((p) => highImpact.includes(p.type)).length;
    score += Math.min(hiCount * 8, 25);

    // Factor 4 — status progression (max 20 pts)
    const inProg   = projects.filter((p) => p.status === 'in-progress').length;
    const approved = projects.filter((p) => p.status === 'approved').length;
    score += Math.min(inProg * 5 + approved * 3, 20);

    return Math.min(Math.round(score), 100);
  }

  /* ── Market Activity sub-score ───────────────────────────── */

  static calcMarketActivity(marketData) {
    if (!marketData || marketData.length < 2) return 30;

    const sorted = [...marketData].sort((a, b) => new Date(a.date) - new Date(b.date));
    const recent = sorted.slice(-6);
    const older  = sorted.slice(-12, -6);

    let score = 0;

    // Listing growth (max 30 pts)
    if (recent.length && older.length) {
      const avgR = recent.reduce((s, d) => s + (d.listingCount || 0), 0) / recent.length;
      const avgO = older.reduce((s, d) => s + (d.listingCount || 0), 0) / older.length;
      if (avgO > 0) score += Math.min(Math.max(((avgR - avgO) / avgO) * 200, 0), 30);
    }

    // Search volume trend (max 35 pts)
    if (recent.length && older.length) {
      const avgR = recent.reduce((s, d) => s + (d.searchVolume || 0), 0) / recent.length;
      const avgO = older.reduce((s, d) => s + (d.searchVolume || 0), 0) / older.length;
      if (avgO > 0) score += Math.min(Math.max(((avgR - avgO) / avgO) * 200, 0), 35);
    }

    // Transaction velocity (max 35 pts)
    if (recent.length) {
      const avgT = recent.reduce((s, d) => s + (d.transactionCount || 0), 0) / recent.length;
      score += Math.min(avgT / 3, 35);
    }

    return Math.min(Math.round(score), 100);
  }

  /* ── Price Momentum sub-score ────────────────────────────── */

  static calcPriceMomentum(marketData) {
    if (!marketData || marketData.length < 3) return 30;

    const sorted = [...marketData].sort((a, b) => new Date(a.date) - new Date(b.date));
    const prices = sorted.map((d) => d.avgPricePerSqFt).filter((p) => p > 0);
    if (prices.length < 3) return 30;

    let score = 0;

    // Overall appreciation (max 40 pts)
    const appreciation = ((prices[prices.length - 1] - prices[0]) / prices[0]) * 100;
    score += Math.min(Math.max(appreciation * 3, 0), 40);

    // Monthly consistency (max 30 pts)
    let posMonths = 0;
    for (let i = 1; i < prices.length; i++) if (prices[i] > prices[i - 1]) posMonths++;
    score += (posMonths / (prices.length - 1)) * 30;

    // Recent acceleration (max 30 pts)
    if (prices.length >= 6) {
      const recentGr = (prices[prices.length - 1] - prices[prices.length - 3]) / prices[prices.length - 3];
      const olderGr  = (prices[prices.length - 4] - prices[prices.length - 6]) / prices[prices.length - 6];
      if (recentGr > olderGr) score += Math.min((recentGr - olderGr) * 500, 30);
    }

    return Math.min(Math.round(score), 100);
  }

  /* ── Supply / Demand sub-score ───────────────────────────── */

  static calcSupplyDemand(marketData) {
    if (!marketData || marketData.length < 2) return 40;

    const recent = [...marketData]
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(-6);

    let score = 0;

    // Absorption rate (max 40 pts)
    const avgAbs = recent.reduce((s, d) => s + (d.absorptionRate || 0), 0) / recent.length;
    score += Math.min(avgAbs * 0.5, 40);

    // Low inventory advantage (max 30 pts)
    const avgInv = recent.reduce((s, d) => s + (d.inventoryMonths || 12), 0) / recent.length;
    score += Math.max(30 - avgInv * 3, 0);

    // New launches activity (max 30 pts)
    const avgLaunches = recent.reduce((s, d) => s + (d.newLaunches || 0), 0) / recent.length;
    score += Math.min(avgLaunches * 5, 30);

    return Math.min(Math.round(score), 100);
  }

  /* ═══════════════════════════════════════════════════════════
     Delta Analysis  —  rental yield vs. price appreciation
     ═══════════════════════════════════════════════════════════ */

  static calculateDeltaAnalysis(marketData) {
    const fallback = {
      currentRentalYield: 0,
      priceAppreciationRate: 0,
      yieldPriceGap: 0,
      investmentRating: 'Hold',
    };
    if (!marketData || marketData.length < 6) return fallback;

    const sorted = [...marketData].sort((a, b) => new Date(a.date) - new Date(b.date));
    const recent = sorted.slice(-6);

    const currentRentalYield = recent[recent.length - 1].rentalYieldPercent || 0;

    const prices = sorted.map((d) => d.avgPricePerSqFt).filter((p) => p > 0);
    const priceAppreciationRate =
      prices.length >= 2
        ? ((prices[prices.length - 1] - prices[0]) / prices[0]) * (12 / prices.length) * 100
        : 0;

    const yieldPriceGap = currentRentalYield - priceAppreciationRate / 12;

    let investmentRating;
    const totalReturn = currentRentalYield + priceAppreciationRate;
    if (totalReturn > 15 && yieldPriceGap > 0.5) investmentRating = 'Strong Buy';
    else if (totalReturn > 10)  investmentRating = 'Buy';
    else if (totalReturn > 5)   investmentRating = 'Hold';
    else if (totalReturn > 0)   investmentRating = 'Sell';
    else                        investmentRating = 'Strong Sell';

    return {
      currentRentalYield:    Math.round(currentRentalYield * 100) / 100,
      priceAppreciationRate: Math.round(priceAppreciationRate * 100) / 100,
      yieldPriceGap:         Math.round(yieldPriceGap * 100) / 100,
      investmentRating,
    };
  }

  /* ═══════════════════════════════════════════════════════════
     Trend Projections  —  24 / 36 / 48 / 60 months
     Linear-regression-based with confidence decay
     ═══════════════════════════════════════════════════════════ */

  static generateProjections(marketData) {
    const horizons = [24, 36, 48, 60];
    const empty = horizons.map((m) => ({
      months: m, projectedPricePerSqFt: 0, projectedGrowthPercent: 0, confidenceScore: 0,
    }));
    if (!marketData || marketData.length < 6) return empty;

    const sorted = [...marketData].sort((a, b) => new Date(a.date) - new Date(b.date));
    const prices = sorted.map((d) => d.avgPricePerSqFt).filter((p) => p > 0);
    if (prices.length < 3) return empty;

    const currentPrice = prices[prices.length - 1];

    // Simple linear regression to derive monthly slope
    const n = prices.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    for (let i = 0; i < n; i++) {
      sumX  += i;
      sumY  += prices[i];
      sumXY += i * prices[i];
      sumX2 += i * i;
    }
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const monthlyRate = slope / currentPrice;

    return horizons.map((months) => {
      const projected = currentPrice * Math.pow(1 + monthlyRate, months);
      const growth    = ((projected - currentPrice) / currentPrice) * 100;
      const confidence = Math.max(0.95 - months * 0.008, 0.5);
      return {
        months,
        projectedPricePerSqFt:  Math.round(projected),
        projectedGrowthPercent: Math.round(growth * 100) / 100,
        confidenceScore:        Math.round(confidence * 100) / 100,
      };
    });
  }

  /* ═══════════════════════════════════════════════════════════
     Master helper — run full analysis for a zone document
     ═══════════════════════════════════════════════════════════ */

  static analyzeZone(zone) {
    const { overall, breakdown } = this.calculateGrowthVelocityScore(zone);
    const deltaAnalysis = this.calculateDeltaAnalysis(zone.marketData);
    const projections   = this.generateProjections(zone.marketData);

    return { growthVelocityScore: overall, scores: breakdown, deltaAnalysis, projections };
  }
}

module.exports = AnalyticsEngine;
