const mongoose = require('mongoose');

/* ── Sub-schemas ──────────────────────────────────────────── */

const municipalProjectSchema = new mongoose.Schema({
  title:              { type: String, required: true },
  type:               { type: String, enum: ['metro','road','flyover','water','sewage','park','commercial','residential','mixed-use','IT-park','hospital','school'], required: true },
  status:             { type: String, enum: ['announced','approved','in-progress','completed'], required: true },
  budget:             { type: Number },            // crores INR
  startDate:          { type: Date },
  expectedCompletion: { type: Date },
  description:        { type: String },
  impactLevel:        { type: String, enum: ['high','medium','low'] },
});

const marketDataPointSchema = new mongoose.Schema({
  date:               { type: Date, required: true },
  avgPricePerSqFt:    { type: Number },
  medianPrice:        { type: Number },
  listingCount:       { type: Number },
  searchVolume:       { type: Number },
  transactionCount:   { type: Number },
  rentalYieldPercent: { type: Number },
  inventoryMonths:    { type: Number },
  newLaunches:        { type: Number },
  absorptionRate:     { type: Number },
});

const projectionSchema = new mongoose.Schema({
  months:                  { type: Number },
  projectedPricePerSqFt:   { type: Number },
  projectedGrowthPercent:  { type: Number },
  confidenceScore:         { type: Number },
});

/* ── Main Zone schema ─────────────────────────────────────── */

const zoneSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, unique: true },
    slug:        { type: String, required: true, unique: true },
    city:        { type: String, required: true },
    state:       { type: String, required: true },
    description: { type: String },

    // GeoJSON geometry
    geometry: {
      type:        { type: String, enum: ['Polygon'], required: true },
      coordinates: { type: [[[Number]]], required: true },
    },
    center: {
      type:        { type: String, enum: ['Point'], required: true },
      coordinates: { type: [Number], required: true },
    },

    // Metadata
    areaSqKm:   { type: Number },
    population: { type: Number },
    category:   { type: String, enum: ['residential','commercial','mixed','industrial','IT-corridor'] },

    // Municipal infrastructure
    municipalProjects: [municipalProjectSchema],

    // Market time-series
    marketData: [marketDataPointSchema],

    // Growth Velocity Score (0–100)
    growthVelocityScore: { type: Number, default: 0 },

    // Sub-scores
    scores: {
      infrastructure: { type: Number, default: 0 },
      marketActivity: { type: Number, default: 0 },
      priceMomentum:  { type: Number, default: 0 },
      supplyDemand:   { type: Number, default: 0 },
    },

    // Trend projections
    projections: [projectionSchema],

    // Delta analysis
    deltaAnalysis: {
      currentRentalYield:   { type: Number },
      priceAppreciationRate:{ type: Number },
      yieldPriceGap:        { type: Number },
      investmentRating:     { type: String, enum: ['Strong Buy','Buy','Hold','Sell','Strong Sell'] },
    },

    ranking:     { type: Number },
    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

/* ── Indexes ──────────────────────────────────────────────── */
zoneSchema.index({ geometry: '2dsphere' });
zoneSchema.index({ center: '2dsphere' });
zoneSchema.index({ growthVelocityScore: -1 });
// slug index is auto-created by unique: true

module.exports = mongoose.model('Zone', zoneSchema);
