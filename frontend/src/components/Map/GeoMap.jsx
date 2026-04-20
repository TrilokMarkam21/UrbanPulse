import React, { useMemo } from 'react';
import { MapContainer, TileLayer, Polygon, Tooltip, useMap } from 'react-leaflet';
import { useApp } from '../../context/AppContext';

/* ── Color scale helper ───────────────────────────── */
function scoreToColor(score) {
  // Low (blue) → Mid (amber) → High (emerald)
  if (score >= 80) return { fill: '#10b981', stroke: '#059669', opacity: 0.45 };
  if (score >= 65) return { fill: '#06b6d4', stroke: '#0891b2', opacity: 0.40 };
  if (score >= 50) return { fill: '#3b82f6', stroke: '#2563eb', opacity: 0.35 };
  if (score >= 35) return { fill: '#f59e0b', stroke: '#d97706', opacity: 0.35 };
  return { fill: '#f43f5e', stroke: '#e11d48', opacity: 0.30 };
}

/* ── Map recenter on selection ────────────────────── */
function MapAutoCenter({ center }) {
  const map = useMap();
  React.useEffect(() => {
    if (center) map.flyTo([center[1], center[0]], 13, { duration: 0.8 });
  }, [center, map]);
  return null;
}

/* ── GeoMap Component ─────────────────────────────── */
export default function GeoMap() {
  const { zones, selectedZone, selectZone } = useApp();

  // Bangalore center
  const defaultCenter = [12.97, 77.60];

  // Convert GeoJSON [lng, lat] → Leaflet [lat, lng]
  const zonePolygons = useMemo(() =>
    zones.map((zone) => {
      const coords = zone.geometry?.coordinates?.[0];
      if (!coords) return null;
      const positions = coords.map(([lng, lat]) => [lat, lng]);
      const colors = scoreToColor(zone.growthVelocityScore);
      const isSelected = selectedZone?._id === zone._id;

      return { zone, positions, colors, isSelected };
    }).filter(Boolean),
    [zones, selectedZone]
  );

  const flyCenter = selectedZone?.center?.coordinates || null;

  return (
    <div className="map-container" id="geo-map">
      <MapContainer
        center={defaultCenter}
        zoom={11}
        zoomControl={true}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        <MapAutoCenter center={flyCenter} />

        {zonePolygons.map(({ zone, positions, colors, isSelected }) => (
          <Polygon
            key={zone._id}
            positions={positions}
            pathOptions={{
              color: isSelected ? '#06b6d4' : colors.stroke,
              fillColor: isSelected ? '#06b6d4' : colors.fill,
              fillOpacity: isSelected ? 0.55 : colors.opacity,
              weight: isSelected ? 3 : 1.5,
              dashArray: isSelected ? '' : '4 2',
            }}
            eventHandlers={{
              click: () => selectZone(zone),
              mouseover: (e) => {
                e.target.setStyle({ fillOpacity: isSelected ? 0.6 : colors.opacity + 0.15, weight: 2.5 });
              },
              mouseout: (e) => {
                e.target.setStyle({
                  fillOpacity: isSelected ? 0.55 : colors.opacity,
                  weight: isSelected ? 3 : 1.5,
                });
              },
            }}
          >
            <Tooltip direction="top" offset={[0, -10]} sticky>
              <div className="zone-popup">
                <h3>{zone.name}</h3>
                <div className="zone-popup-row">
                  <span className="zone-popup-label">Growth Score</span>
                  <span className="zone-popup-value" style={{ color: colors.fill }}>
                    {zone.growthVelocityScore}
                  </span>
                </div>
                <div className="zone-popup-row">
                  <span className="zone-popup-label">Ranking</span>
                  <span className="zone-popup-value">#{zone.ranking}</span>
                </div>
                <div className="zone-popup-row">
                  <span className="zone-popup-label">Rating</span>
                  <span className="zone-popup-value">
                    {zone.deltaAnalysis?.investmentRating || '—'}
                  </span>
                </div>
              </div>
            </Tooltip>
          </Polygon>
        ))}
      </MapContainer>

      {/* Legend */}
      <div className="map-legend" id="map-legend">
        <h4>Growth Velocity</h4>
        <div className="legend-scale">
          <div className="legend-scale-segment" style={{ background: '#f43f5e' }} />
          <div className="legend-scale-segment" style={{ background: '#f59e0b' }} />
          <div className="legend-scale-segment" style={{ background: '#3b82f6' }} />
          <div className="legend-scale-segment" style={{ background: '#06b6d4' }} />
          <div className="legend-scale-segment" style={{ background: '#10b981' }} />
        </div>
        <div className="legend-labels">
          <span>Low</span>
          <span>High</span>
        </div>
      </div>
    </div>
  );
}
