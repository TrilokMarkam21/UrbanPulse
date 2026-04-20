import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { importZones, deleteAllZones, harvestZoneData } from '../../services/api';
import { Database, UploadCloud, AlertTriangle, Trash2, CheckCircle2, Download, Search } from 'lucide-react';
import './DataManager.css';

export default function DataManager() {
  const { loadData, dispatch } = useApp();
  const [jsonInput, setJsonInput] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [isLoading, setIsLoading] = useState(false);
  
  // Harvesting state
  const [tab, setTab] = useState('import'); // 'import' | 'harvest'
  const [harvestForm, setHarvestForm] = useState({
    zoneName: '',
    category: 'MIXED-USE',
    municipalUrl: '',
    marketUrl: ''
  });

  const handleImport = async () => {
    try {
      setIsLoading(true);
      setStatus({ type: '', message: '' });
      
      const parsedData = JSON.parse(jsonInput);
      
      if (!Array.isArray(parsedData) && typeof parsedData !== 'object') {
        throw new Error('Data must be a JSON object or array of objects.');
      }
      
      const res = await importZones(parsedData);
      setStatus({ type: 'success', message: res.data.message });
      setJsonInput('');
      await loadData();
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      setStatus({ type: 'error', message: `Import Failed: ${msg}` });
    } finally {
      setIsLoading(false);
    }
  };

  const handleHarvest = async () => {
    if(!harvestForm.zoneName) return setStatus({ type: 'error', message: 'Zone Name is required.' });
    try {
      setIsLoading(true);
      setStatus({ type: '', message: 'Initiating Scraper Web Crawler...' });
      
      // Dummy coords bounding box for harvest function
      const baseLng = 77.5 + (Math.random() * 0.4);
      const baseLat = 12.9 + (Math.random() * 0.4);
      
      const payload = {
        ...harvestForm,
        bounds: [
          [baseLng, baseLat], [baseLng+0.05, baseLat], [baseLng+0.05, baseLat+0.05], [baseLng, baseLat+0.05], [baseLng, baseLat]
        ]
      };

      const res = await harvestZoneData(payload);
      
      setStatus({ type: 'success', message: `Harvest Complete: Extracted real-time metrics for ${harvestForm.zoneName}` });
      setHarvestForm({...harvestForm, zoneName: ''});
      await loadData();
    } catch(err) {
      const msg = err.response?.data?.message || err.message;
      setStatus({ type: 'error', message: `Harvest Failed: ${msg}` });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Are you sure you want to delete all zone data? This cannot be undone.')) return;
    try {
      setIsLoading(true);
      await deleteAllZones();
      setStatus({ type: 'success', message: 'All zone data has been securely deleted.' });
      await loadData();
    } catch (err) {
      setStatus({ type: 'error', message: `Delete Failed: ${err.message}` });
    } finally {
      setIsLoading(false);
    }
  };

  const loadTemplate = () => {
    const template = [
      {
        "name": "Whitefield IT Corridor",
        "category": "IT CORRIDOR",
        "description": "Scraped from real estate logs",
        "center": { "type": "Point", "coordinates": [77.7, 13.1] },
        "polygon": {
          "type": "Polygon",
          "coordinates": [[[77.6, 13.0], [77.8, 13.0], [77.8, 13.2], [77.6, 13.2], [77.6, 13.0]]]
        },
        "areaSqKm": 10.5,
        "population": 85000,
        "marketData": [
          { "date": "2023-01-01", "avgPricePerSqFt": 5000, "totalListings": 120, "activeTransactions": 45, "searchVolume": 1500 }
        ],
        "municipalProjects": [
          { "title": "Metro Phase 2", "status": "in-progress", "impactScore": 8.5 }
        ]
      }
    ];
    setJsonInput(JSON.stringify(template, null, 2));
  };

  return (
    <div className="data-manager">
      <div className="dm-header">
        <div className="dm-header-icon">
          <Database size={24} />
        </div>
        <div>
          <h2 className="dm-title">Data Ingestion Engine</h2>
          <p className="dm-subtitle">Upload JSON or orchestrate web scrapers to harvest infrastructure & market indicators.</p>
        </div>
      </div>

      <div className="dm-tabs" style={{display: 'flex', gap: 10, marginBottom: 20}}>
        <button 
          className={tab === 'import' ? 'dm-btn-primary' : 'dm-btn-secondary'} 
          onClick={() => setTab('import')}>Raw Bulk JSON</button>
        <button 
          className={tab === 'harvest' ? 'dm-btn-primary' : 'dm-btn-secondary'} 
          onClick={() => setTab('harvest')}>Live Scraper Console</button>
      </div>

      {status.message && (
        <div className={`dm-alert ${status.type}`}>
          {status.type === 'error' ? <AlertTriangle size={18} /> : (status.type === 'success' ? <CheckCircle2 size={18} /> : <div className="spinner" style={{width: 15, height: 15, borderTopColor: 'var(--accent-blue)', opacity: 1}}></div>)}
          <span>{status.message}</span>
        </div>
      )}

      <div className="dm-grid">
        <div className="dm-card">
          
          {tab === 'import' ? (
            <>
              <div className="dm-card-header">
                <h3>Import Zone Data</h3>
                <button className="dm-btn-secondary" onClick={loadTemplate}>
                  <Download size={14} /> Load Template
                </button>
              </div>
              <p className="dm-card-desc">Paste an array of Zone objects or a single Zone object.</p>
              
              <textarea
                className="dm-textarea"
                placeholder="Paste your JSON data here..."
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                disabled={isLoading}
                spellCheck="false"
              />
              
              <div className="dm-actions">
                <button className="dm-btn-primary" onClick={handleImport} disabled={!jsonInput.trim() || isLoading}>
                  <UploadCloud size={16} /> {isLoading ? 'Processing...' : 'Upload & Process Data'}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="dm-card-header">
                <h3>Live Data Harvester</h3>
              </div>
              <p className="dm-card-desc">Initiates web scraping vectors against municipal and real-estate portals to formulate Growth Velocity Scores autonomously.</p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 15, marginBottom: 20 }}>
                <div>
                  <label style={{display: 'block', fontSize: 11, marginBottom: 5, color: 'var(--text-muted)'}}>Target Zone Name</label>
                  <input className="dm-textarea" type="text" style={{height: 40, marginBottom: 0}} value={harvestForm.zoneName} onChange={e => setHarvestForm({...harvestForm, zoneName: e.target.value})} placeholder="e.g. Silk Board Junction" />
                </div>
                <div>
                  <label style={{display: 'block', fontSize: 11, marginBottom: 5, color: 'var(--text-muted)'}}>Zone Category</label>
                  <select className="dm-textarea" style={{height: 40, marginBottom: 0}} value={harvestForm.category} onChange={e => setHarvestForm({...harvestForm, category: e.target.value})}>
                    <option value="MIXED-USE">MIXED-USE</option>
                    <option value="IT CORRIDOR">IT CORRIDOR</option>
                    <option value="RESIDENTIAL">RESIDENTIAL</option>
                    <option value="COMMERCIAL">COMMERCIAL</option>
                  </select>
                </div>
                <div>
                  <label style={{display: 'block', fontSize: 11, marginBottom: 5, color: 'var(--text-muted)'}}>Municipal/Gov Portal URL (Targeting Public Works)</label>
                  <input className="dm-textarea" type="text" style={{height: 40, marginBottom: 0}} value={harvestForm.municipalUrl} onChange={e => setHarvestForm({...harvestForm, municipalUrl: e.target.value})} placeholder="https://..." />
                </div>
                <div>
                  <label style={{display: 'block', fontSize: 11, marginBottom: 5, color: 'var(--text-muted)'}}>Real Estate Portal URL (Targeting Listings/Pricing)</label>
                  <input className="dm-textarea" type="text" style={{height: 40, marginBottom: 0}} value={harvestForm.marketUrl} onChange={e => setHarvestForm({...harvestForm, marketUrl: e.target.value})} placeholder="https://..." />
                </div>
              </div>

              <div className="dm-actions">
                <button className="dm-btn-primary" onClick={handleHarvest} disabled={!harvestForm.zoneName || isLoading} style={{background: 'var(--accent-blue)'}}>
                  <Search size={16} /> {isLoading ? 'Crawling Data...' : 'Execute Harvester Algorithm'}
                </button>
              </div>
            </>
          )}

        </div>

        <div className="dm-sidebar">
          <div className="dm-card alert-card">
            <div className="dm-card-header">
              <h3 className="text-danger">Danger Zone</h3>
            </div>
            <p className="dm-card-desc">
              Clear all existing zone data. This will reset the database and show the empty state welcome page.
            </p>
            <button 
              className="dm-btn-danger" 
              onClick={handleClear}
              disabled={isLoading}
            >
              <Trash2 size={16} /> Delete All Zones
            </button>
          </div>
          
          <div className="dm-card info-card">
             <h3>Data Requirements</h3>
             <ul className="dm-req-list">
               <li><code>name</code> (String, required)</li>
               <li><code>category</code> (RESIDENTIAL, COMMERCIAL, IT CORRIDOR, MIXED-USE)</li>
               <li><code>center</code> (GeoJSON Point)</li>
               <li><code>polygon</code> (GeoJSON Polygon)</li>
               <li><code>marketData</code> (Array of min. 2 periods for analytics)</li>
             </ul>
             <p className="dm-note">The analytics engine will automatically calculate Growth Velocity Scores, Delta Analysis, and Projections upon import.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
