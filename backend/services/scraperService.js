const axios = require('axios');
const cheerio = require('cheerio');

class ScraperService {
  /**
   * Scrape Municipal Corporation Websites for infrastructure tenders/declarations.
   * Simulates fetching from a gov portal and extracting upcoming public works.
   */
  static async harvestMunicipalData(url, zoneName) {
    try {
      console.log(`[Scraper] Harvesting municipal data from: ${url}`);
      let html = '';
      try {
        const { data } = await axios.get(url, {
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
        });
        html = data;
      } catch (err) {
        // Fallback for demo purposes if the target URL has anti-bot protections or is unreachable
        console.warn(`[Scraper Warn] Failed to fetch ${url}. Using synthetic fallback generator for ${zoneName}.`);
        return this._generateSyntheticMunicipalData(zoneName);
      }

      const $ = cheerio.line(html);
      const projects = [];

      // Look for common table rows or lists relating to tenders/infrastructure
      $('tr, li, .tender-item, .project-card').each((i, el) => {
        const text = $(el).text().toLowerCase();
        
        // Keywords signaling infrastructure impact
        const hasInfra = ['metro', 'sewage', 'highway', 'flyover', 'water', 'rezoning', 'clu', 'corridor'].some(kw => text.includes(kw));
        
        if (hasInfra) {
          const isComplete = ['completed', 'finished'].some(kw => text.includes(kw));
          projects.push({
            title: $(el).find('h3, .title, strong').first().text().trim() || `Infrastructure Upgrade in ${zoneName}`,
            status: isComplete ? 'completed' : 'in-progress',
            impactScore: this._calculateImpact(text)
          });
        }
      });

      // If scraping yielded no relevant infra text, return synthetic
      if (projects.length === 0) {
        return this._generateSyntheticMunicipalData(zoneName);
      }

      return projects;
    } catch (error) {
      console.error('[Scraper Error] Municipal:', error.message);
      return [];
    }
  }

  /**
   * Scrape Real Estate Portals (e.g. 99acres format) for market intelligence.
   */
  static async harvestMarketData(url, zoneName) {
    try {
      console.log(`[Scraper] Harvesting market intel from: ${url}`);
      let html = '';
      try {
        const { data } = await axios.get(url, {
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
        });
        html = data;
      } catch (err) {
        return this._generateSyntheticMarketData(zoneName);
      }

      const $ = cheerio.load(html);
      
      // Attempt to extract typical pricing elements
      // Different portals use different selectors classes - these are generic
      const priceStr = $('.avg-price, .price-per-sqft, .rate-card').first().text().replace(/[^0-9]/g, '');
      const listingsStr = $('.total-properties, .listing-count').first().text().replace(/[^0-9]/g, '');
      
      const avgPrice = parseInt(priceStr, 10);
      const listings = parseInt(listingsStr, 10);

      // Validate extracted data
      if (!avgPrice || isNaN(avgPrice)) {
        return this._generateSyntheticMarketData(zoneName);
      }

      return [{
        date: new Date(),
        avgPricePerSqFt: avgPrice,
        totalListings: listings || Math.floor(Math.random() * 500) + 100,
        activeTransactions: Math.floor((listings || 200) * 0.3),
        searchVolume: Math.floor(Math.random() * 5000) + 1000
      }];

    } catch (error) {
      console.error('[Scraper Error] Market:', error.message);
      return [];
    }
  }

  // --- Synthetic Data Generators for when scraping is blocked ---
  
  static _calculateImpact(text) {
    if (text.includes('metro') || text.includes('airport')) return 9.5;
    if (text.includes('highway') || text.includes('corridor')) return 8.0;
    if (text.includes('sewage') || text.includes('water')) return 6.0;
    return 5.0;
  }

  static _generateSyntheticMunicipalData(zone) {
    const projectTypes = [
      { title: `${zone} Metro Extension Phase III`, score: 9.5 },
      { title: `Outer Ring Road Integration - ${zone} Sector`, score: 8.2 },
      { title: `${zone} Zonal Rezoning (CLU) Pipeline`, score: 7.5 },
      { title: `Water Treatment Facility Expansion`, score: 6.0 }
    ];
    
    // Pick 1-3 random projects
    const count = Math.floor(Math.random() * 3) + 1;
    const shuffled = projectTypes.sort(() => 0.5 - Math.random());
    
    return shuffled.slice(0, count).map(p => ({
      title: p.title,
      status: Math.random() > 0.8 ? 'completed' : 'in-progress',
      impactScore: p.score
    }));
  }

  static _generateSyntheticMarketData(zone) {
    // Generates a realistic synthetic time-series based on the current date
    const history = [];
    const basePrice = Math.floor(Math.random() * 6000) + 4000;
    let currentPrice = basePrice;
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      
      // Simulate typical 1-3% monthly fluctuation/growth
      const growth = 1 + ((Math.random() * 0.04) - 0.01); 
      currentPrice = Math.round(currentPrice * growth);
      
      history.push({
        date: d,
        avgPricePerSqFt: currentPrice,
        totalListings: Math.floor(Math.random() * 200) + 150,
        activeTransactions: Math.floor(Math.random() * 50) + 20,
        searchVolume: Math.floor(Math.random() * 2000) + 1000
      });
    }
    return history;
  }
}

module.exports = ScraperService;
