import React, { useState } from 'react';
import { PenTool, Home, Trash2, Edit3, Check, Square } from 'lucide-react';
import { ZONE_CONFIG, STRUCTURE_CONFIG, PHASE_COLORS } from '../../lib/constants';

export default function DesignPanel({ zones, structures, drawMode, setDrawMode, onDeleteZone, onDeleteStructure, selectedZoneType, setSelectedZoneType, selectedStructureType, setSelectedStructureType }) {
  const [activeTab, setActiveTab] = useState('zones');
  // Use props if provided, otherwise use local state as fallback
  const [localZoneType, setLocalZoneType] = useState('habitation');
  const [localStructType, setLocalStructType] = useState('dwelling');
  
  const zoneType = selectedZoneType ?? localZoneType;
  const setZoneType = setSelectedZoneType ?? setLocalZoneType;
  const structType = selectedStructureType ?? localStructType;
  const setStructType = setSelectedStructureType ?? setLocalStructType;

  const handleDrawZone = () => {
    setDrawMode(drawMode === 'zone' ? null : 'zone');
  };

  const handlePlaceStructure = () => {
    setDrawMode(drawMode === 'structure' ? null : 'structure');
  };

  return (
    <div className="p-5">
      <h2 className="font-cinzel text-xs tracking-widest uppercase mb-5" style={{ color: 'var(--accent-gold)', letterSpacing: '0.15em' }}>Design Tools</h2>

      {/* Tab Switcher */}
      <div className="flex gap-1 mb-5 p-1 rounded-lg" style={{ background: 'rgba(255,255,255,0.04)' }}>
        {['zones', 'structures'].map(tab => (
          <button
            key={tab}
            data-testid={`design-tab-${tab}`}
            onClick={() => setActiveTab(tab)}
            className="flex-1 py-1.5 rounded-md text-xs capitalize transition-all"
            style={{
              background: activeTab === tab ? 'var(--accent-gold)' : 'transparent',
              color: activeTab === tab ? '#1C1B1A' : 'var(--text-muted)',
              fontWeight: activeTab === tab ? 600 : 400,
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'zones' && (
        <div className="space-y-4">
          {/* Zone type selector */}
          <div>
            <p className="text-xs mb-2.5" style={{ color: 'var(--text-muted)' }}>Select Zone Type</p>
            <div className="grid grid-cols-2 gap-1.5">
              {Object.entries(ZONE_CONFIG).map(([key, cfg]) => (
                <button
                  key={key}
                  data-testid={`zone-type-${key}`}
                  onClick={() => setZoneType(key)}
                  className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-left transition-all"
                  style={{
                    background: zoneType === key ? `${cfg.color}20` : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${zoneType === key ? cfg.color + '60' : 'var(--border)'}`,
                    color: zoneType === key ? cfg.color : 'var(--text-muted)',
                  }}
                >
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: cfg.color }} />
                  <span className="text-xs truncate">{cfg.label}</span>
                  {zoneType === key && <Check size={10} className="ml-auto flex-shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          {/* Draw button */}
          <button
            data-testid="draw-zone-btn"
            onClick={handleDrawZone}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-medium transition-all"
            style={{
              background: drawMode === 'zone' ? 'rgba(201,166,107,0.2)' : 'var(--accent-gold)',
              color: drawMode === 'zone' ? 'var(--accent-gold)' : '#1C1B1A',
              border: drawMode === 'zone' ? '1px solid rgba(201,166,107,0.4)' : 'none',
            }}
          >
            <Square size={14} strokeWidth={drawMode === 'zone' ? 2 : 1.5} />
            {drawMode === 'zone' ? 'Drawing... (click to cancel)' : 'Draw Zone on Map'}
          </button>

          {/* Zones list */}
          <div>
            <p className="text-xs mb-2.5 tracking-widest uppercase" style={{ color: 'var(--text-muted)', letterSpacing: '0.12em' }}>Defined Zones ({zones.length})</p>
            {zones.length === 0 && (
              <p className="text-xs py-3 text-center" style={{ color: 'var(--text-muted)' }}>No zones drawn yet</p>
            )}
            <div className="space-y-1.5">
              {zones.map(zone => (
                <div
                  key={zone.id}
                  data-testid={`zone-item-${zone.id}`}
                  className="flex items-center gap-2.5 py-2.5 px-3 rounded-lg group"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}
                >
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: zone.color }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate" style={{ color: 'var(--text)' }}>{zone.name}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {ZONE_CONFIG[zone.type]?.label || zone.type} · {zone.phase}
                    </p>
                  </div>
                  <button
                    data-testid={`delete-zone-${zone.id}`}
                    onClick={() => onDeleteZone(zone.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded transition-all"
                    style={{ color: 'var(--text-muted)' }}
                    onMouseEnter={e => e.currentTarget.style.color = '#BF6B59'}
                    onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                  >
                    <Trash2 size={12} strokeWidth={1.5} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'structures' && (
        <div className="space-y-4">
          {/* Structure type selector */}
          <div>
            <p className="text-xs mb-2.5" style={{ color: 'var(--text-muted)' }}>Select Structure Type</p>
            <div className="grid grid-cols-2 gap-1.5">
              {Object.entries(STRUCTURE_CONFIG).map(([key, cfg]) => (
                <button
                  key={key}
                  data-testid={`struct-type-${key}`}
                  onClick={() => setStructType(key)}
                  className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-left transition-all"
                  style={{
                    background: structType === key ? 'rgba(201,166,107,0.1)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${structType === key ? 'rgba(201,166,107,0.4)' : 'var(--border)'}`,
                    color: structType === key ? 'var(--accent-gold)' : 'var(--text-muted)',
                  }}
                >
                  <span className="w-5 h-5 rounded flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{ background: structType === key ? 'rgba(201,166,107,0.2)' : 'rgba(255,255,255,0.05)' }}>
                    {cfg.symbol}
                  </span>
                  <span className="text-xs truncate">{cfg.label}</span>
                  {structType === key && <Check size={10} className="ml-auto flex-shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          {/* Place button */}
          <button
            data-testid="place-structure-btn"
            onClick={handlePlaceStructure}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-medium transition-all"
            style={{
              background: drawMode === 'structure' ? 'rgba(201,166,107,0.2)' : 'var(--accent-gold)',
              color: drawMode === 'structure' ? 'var(--accent-gold)' : '#1C1B1A',
              border: drawMode === 'structure' ? '1px solid rgba(201,166,107,0.4)' : 'none',
            }}
          >
            <Home size={14} strokeWidth={1.5} />
            {drawMode === 'structure' ? 'Click map to place...' : 'Place Structure on Map'}
          </button>

          {/* Structures list */}
          <div>
            <p className="text-xs mb-2.5 tracking-widest uppercase" style={{ color: 'var(--text-muted)', letterSpacing: '0.12em' }}>Placed Structures ({structures.length})</p>
            {structures.length === 0 && (
              <p className="text-xs py-3 text-center" style={{ color: 'var(--text-muted)' }}>No structures placed yet</p>
            )}
            <div className="space-y-1.5">
              {structures.map(s => (
                <div
                  key={s.id}
                  data-testid={`struct-item-${s.id}`}
                  className="flex items-center gap-2.5 py-2.5 px-3 rounded-lg group"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}
                >
                  <span className="w-6 h-6 rounded flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{ background: 'rgba(201,166,107,0.1)', color: 'var(--accent-gold)' }}>
                    {STRUCTURE_CONFIG[s.type]?.symbol || 'S'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate" style={{ color: 'var(--text)' }}>{s.name}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {STRUCTURE_CONFIG[s.type]?.label || s.type}
                      {s.footprint_sqft ? ` · ${s.footprint_sqft.toLocaleString()} sqft` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: `${PHASE_COLORS[s.phase] || '#C9A66B'}18`, color: PHASE_COLORS[s.phase] || '#C9A66B' }}>
                      {s.phase?.replace('phase', 'P')}
                    </span>
                    <button
                      data-testid={`delete-struct-${s.id}`}
                      onClick={() => onDeleteStructure(s.id)}
                      className="p-1 rounded"
                      style={{ color: 'var(--text-muted)' }}
                      onMouseEnter={e => e.currentTarget.style.color = '#BF6B59'}
                      onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                    >
                      <Trash2 size={12} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
