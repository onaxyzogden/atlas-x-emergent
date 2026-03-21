import React from 'react';
import { Satellite, Map, Moon, Eye, EyeOff } from 'lucide-react';

const MAP_STYLE_OPTIONS = [
  { id: 'satellite', label: 'Satellite', desc: 'Aerial imagery' },
  { id: 'topo', label: 'Terrain', desc: 'Topographic' },
  { id: 'dark', label: 'Dark', desc: 'Road map' },
];

export default function LayersPanel({ mapStyle, setMapStyle, showBoundary, setShowBoundary, showZones, setShowZones, showStructures, setShowStructures, showHotspots, setShowHotspots }) {
  return (
    <div className="p-5">
      <h2 className="font-cinzel text-xs tracking-widest uppercase mb-5" style={{ color: 'var(--accent-gold)', letterSpacing: '0.15em' }}>Map Layers</h2>

      {/* Map Style */}
      <div className="mb-5">
        <p className="text-xs mb-2.5 tracking-widest uppercase" style={{ color: 'var(--text-muted)', letterSpacing: '0.12em' }}>Base Map Style</p>
        <div className="space-y-1.5">
          {MAP_STYLE_OPTIONS.map(opt => (
            <button
              key={opt.id}
              data-testid={`map-style-${opt.id}`}
              onClick={() => setMapStyle(opt.id)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all"
              style={{
                background: mapStyle === opt.id ? 'rgba(201,166,107,0.12)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${mapStyle === opt.id ? 'rgba(201,166,107,0.35)' : 'var(--border)'}`,
                color: mapStyle === opt.id ? 'var(--accent-gold)' : 'var(--text-muted)',
              }}
            >
              <div className="flex items-center gap-2.5">
                {opt.id === 'satellite' ? <Satellite size={14} strokeWidth={1.5} /> : opt.id === 'topo' ? <Map size={14} strokeWidth={1.5} /> : <Moon size={14} strokeWidth={1.5} />}
                <div className="text-left">
                  <p className="text-xs font-medium">{opt.label}</p>
                  <p className="text-xs opacity-60">{opt.desc}</p>
                </div>
              </div>
              {mapStyle === opt.id && (
                <div className="w-2 h-2 rounded-full" style={{ background: 'var(--accent-gold)' }} />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Layer Toggles */}
      <div>
        <p className="text-xs mb-2.5 tracking-widest uppercase" style={{ color: 'var(--text-muted)', letterSpacing: '0.12em' }}>Overlay Layers</p>
        <div className="space-y-2">
          {[
            { label: 'Property Boundary', value: showBoundary, set: setShowBoundary, desc: 'Property perimeter outline', testId: 'toggle-boundary' },
            { label: 'Land Use Zones', value: showZones, set: setShowZones, desc: 'Zone polygons with colors', testId: 'toggle-zones' },
            { label: 'Structures', value: showStructures, set: setShowStructures, desc: 'Building and feature markers', testId: 'toggle-structures' },
            { label: 'Educational Hotspots', value: showHotspots, set: setShowHotspots, desc: 'Learning annotations', testId: 'toggle-hotspots' },
          ].map(layer => (
            <div key={layer.label} className="flex items-center justify-between py-2.5 px-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
              <div>
                <p className="text-xs font-medium" style={{ color: 'var(--text)' }}>{layer.label}</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{layer.desc}</p>
              </div>
              <button
                data-testid={layer.testId}
                onClick={() => layer.set(!layer.value)}
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                style={{ background: layer.value ? 'rgba(201,166,107,0.15)' : 'rgba(255,255,255,0.05)', color: layer.value ? 'var(--accent-gold)' : 'var(--text-muted)' }}
              >
                {layer.value ? <Eye size={14} strokeWidth={1.5} /> : <EyeOff size={14} strokeWidth={1.5} />}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Environmental Layers (informational) */}
      <div className="mt-5">
        <p className="text-xs mb-2.5 tracking-widest uppercase" style={{ color: 'var(--text-muted)', letterSpacing: '0.12em' }}>Environmental Data</p>
        {[
          { label: 'Elevation', source: 'Ontario PDEM / NRCan HRDEM', active: true },
          { label: 'Soil Survey', source: 'OMAFRA / CanSIS', active: true },
          { label: 'Hydrology', source: 'Ontario Hydro Network (OHN)', active: true },
          { label: 'Floodplain', source: 'Conservation Authority', active: true },
          { label: 'Wetlands', source: 'OWES / MNRF', active: true },
          { label: 'LiDAR Point Cloud', source: 'MNRF LIO', active: false },
        ].map(layer => (
          <div key={layer.label} className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid var(--border)' }}>
            <span className="text-xs" style={{ color: layer.active ? 'var(--text-secondary)' : 'var(--text-muted)' }}>{layer.label}</span>
            <div className="flex items-center gap-2">
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{layer.source}</span>
              <span className="text-xs px-1.5 py-0.5 rounded-full" style={{
                background: layer.active ? 'rgba(107,142,107,0.12)' : 'rgba(255,255,255,0.05)',
                color: layer.active ? '#6B8E6B' : 'var(--text-muted)',
              }}>
                {layer.active ? 'Active' : 'Pending'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
