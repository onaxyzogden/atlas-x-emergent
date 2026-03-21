import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layers, MapPin, PenTool, Droplet, Bot, BarChart3, Clock, BookOpen, ArrowLeft, Sun, Moon, Loader2 } from 'lucide-react';
import MapboxMap from '../components/MapboxMap';
import SitePanel from '../components/panels/SitePanel';
import DesignPanel from '../components/panels/DesignPanel';
import AIPanel from '../components/panels/AIPanel';
import EconomicPanel from '../components/panels/EconomicPanel';
import TimelinePanel from '../components/panels/TimelinePanel';
import LayersPanel from '../components/panels/LayersPanel';
import EducationalPanel from '../components/panels/EducationalPanel';
import ZoneModal from '../components/ZoneModal';
import StructureModal from '../components/StructureModal';
import HotspotModal from '../components/HotspotModal';
import { api } from '../lib/api';
import { useTheme } from '../App';

const PANELS = [
  { id: 'layers', icon: Layers, label: 'Map Layers' },
  { id: 'site', icon: MapPin, label: 'Site Intelligence' },
  { id: 'design', icon: PenTool, label: 'Design Tools' },
  { id: 'hydrology', icon: Droplet, label: 'Hydrology' },
  { id: 'ai', icon: Bot, label: 'AI Atlas' },
  { id: 'economic', icon: BarChart3, label: 'Economics' },
  { id: 'timeline', icon: Clock, label: 'Timeline' },
  { id: 'education', icon: BookOpen, label: 'Educational' },
];

export default function AtlasView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const [project, setProject] = useState(null);
  const [zones, setZones] = useState([]);
  const [structures, setStructures] = useState([]);
  const [hotspots, setHotspots] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activePanel, setActivePanel] = useState('layers');
  const [drawMode, setDrawMode] = useState(null);
  const [pendingFeature, setPendingFeature] = useState(null);
  const [showZoneModal, setShowZoneModal] = useState(false);
  const [showStructureModal, setShowStructureModal] = useState(false);
  const [newStructurePos, setNewStructurePos] = useState(null);
  const [activeHotspot, setActiveHotspot] = useState(null);
  const [activePhaseFilter, setActivePhaseFilter] = useState(null);
  const [selectedZoneType, setSelectedZoneType] = useState('habitation');
  const [selectedStructureType, setSelectedStructureType] = useState('dwelling');

  const [mapStyle, setMapStyle] = useState('satellite');
  const [showBoundary, setShowBoundary] = useState(true);
  const [showZones, setShowZones] = useState(true);
  const [showStructures, setShowStructures] = useState(true);
  const [showHotspots, setShowHotspots] = useState(true);
  const [liveData, setLiveData] = useState(null);
  const [liveDataLoading, setLiveDataLoading] = useState(false);

  // Fetch live Ontario data in background
  const fetchLiveData = useCallback(async (projectId) => {
    setLiveDataLoading(true);
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/projects/${projectId}/live-data`);
      if (response.ok) {
        const data = await response.json();
        setLiveData(data);
      }
    } catch (e) {
      console.error('Failed to fetch live data:', e);
    } finally {
      setLiveDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      api.projects.get(id),
      api.zones.list(id),
      api.structures.list(id),
      api.hotspots.list(id),
    ]).then(([p, z, s, h]) => {
      setProject(p);
      setZones(z);
      setStructures(s);
      setHotspots(h);
      // Fetch live data in background after project loads
      fetchLiveData(id);
    }).catch(console.error).finally(() => setLoading(false));
  }, [id, fetchLiveData]);

  const handleZoneDrawn = useCallback((feature) => {
    setPendingFeature(feature);
    setShowZoneModal(true);
    setDrawMode(null);
  }, []);

  const handleMapClick = useCallback((pos) => {
    if (drawMode === 'structure') {
      setNewStructurePos(pos);
      setShowStructureModal(true);
      setDrawMode(null);
    }
  }, [drawMode]);

  const handleSaveZone = useCallback(async (zoneData) => {
    if (!pendingFeature) return;
    try {
      const saved = await api.zones.create(id, {
        project_id: id,
        name: zoneData.name,
        type: zoneData.type,
        color: zoneData.color,
        geojson: pendingFeature,
        description: zoneData.description,
        phase: zoneData.phase,
      });
      setZones(prev => [...prev, saved]);
    } catch (e) { console.error(e); }
    setShowZoneModal(false);
    setPendingFeature(null);
  }, [pendingFeature, id]);

  const handleSaveStructure = useCallback(async (structData) => {
    if (!newStructurePos) return;
    try {
      const saved = await api.structures.create(id, {
        project_id: id,
        name: structData.name,
        type: structData.type,
        position: newStructurePos,
        footprint_sqft: structData.footprint_sqft,
        description: structData.description,
        phase: structData.phase,
      });
      setStructures(prev => [...prev, saved]);
    } catch (e) { console.error(e); }
    setShowStructureModal(false);
    setNewStructurePos(null);
  }, [newStructurePos, id]);

  const handleDeleteZone = useCallback(async (zoneId) => {
    await api.zones.delete(zoneId);
    setZones(prev => prev.filter(z => z.id !== zoneId));
  }, []);

  const handleDeleteStructure = useCallback(async (structId) => {
    await api.structures.delete(structId);
    setStructures(prev => prev.filter(s => s.id !== structId));
  }, []);

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center" style={{ background: 'var(--bg)' }}>
        <div className="text-center">
          <Loader2 size={32} className="animate-spin mb-3 mx-auto" style={{ color: 'var(--accent-gold)' }} />
          <p className="text-sm tracking-widest uppercase" style={{ color: 'var(--text-muted)' }}>Loading Atlas...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="fixed inset-0 flex items-center justify-center" style={{ background: 'var(--bg)' }}>
        <div className="text-center">
          <p style={{ color: 'var(--text-muted)' }}>Project not found</p>
          <button onClick={() => navigate('/')} className="mt-3 text-sm" style={{ color: 'var(--accent-gold)' }}>Back to Dashboard</button>
        </div>
      </div>
    );
  }

  const renderPanel = () => {
    const props = { project, zones, structures, hotspots };
    switch (activePanel) {
      case 'layers': return <LayersPanel mapStyle={mapStyle} setMapStyle={setMapStyle} showBoundary={showBoundary} setShowBoundary={setShowBoundary} showZones={showZones} setShowZones={setShowZones} showStructures={showStructures} setShowStructures={setShowStructures} showHotspots={showHotspots} setShowHotspots={setShowHotspots} />;
      case 'site': return <SitePanel {...props} liveData={liveData} liveDataLoading={liveDataLoading} onRefreshLiveData={() => fetchLiveData(id)} />;
      case 'design': return <DesignPanel {...props} drawMode={drawMode} setDrawMode={setDrawMode} onDeleteZone={handleDeleteZone} onDeleteStructure={handleDeleteStructure} selectedZoneType={selectedZoneType} setSelectedZoneType={setSelectedZoneType} selectedStructureType={selectedStructureType} setSelectedStructureType={setSelectedStructureType} />;
      case 'hydrology': return <HydrologyPanel {...props} />;
      case 'ai': return <AIPanel {...props} />;
      case 'economic': return <EconomicPanel {...props} />;
      case 'timeline': return <TimelinePanel {...props} activePhaseFilter={activePhaseFilter} setActivePhaseFilter={setActivePhaseFilter} />;
      case 'education': return <EducationalPanel {...props} onHotspotClick={setActiveHotspot} />;
      default: return null;
    }
  };

  return (
    <div className="fixed inset-0 overflow-hidden" style={{ background: '#0a0a0a' }}>
      {/* Map */}
      <div className="absolute inset-0">
        <MapboxMap
          project={project}
          zones={zones}
          structures={structures}
          hotspots={hotspots}
          drawMode={drawMode}
          mapStyle={mapStyle}
          showBoundary={showBoundary}
          showZones={showZones}
          showStructures={showStructures}
          showHotspots={showHotspots}
          activePhaseFilter={activePhaseFilter}
          onZoneDrawn={handleZoneDrawn}
          onMapClick={handleMapClick}
          onHotspotClick={setActiveHotspot}
        />
      </div>

      {/* Top Bar */}
      <header
        data-testid="atlas-topbar"
        className="absolute top-0 left-16 right-0 z-30 flex items-center justify-between px-5 py-3"
        style={{ background: 'var(--panel-bg)', backdropFilter: 'blur(20px)', borderBottom: '1px solid var(--border)' }}
      >
        <div className="flex items-center gap-3">
          <button
            data-testid="back-to-dashboard"
            onClick={() => navigate('/')}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={e => { e.currentTarget.style.color = 'var(--accent-gold)'; e.currentTarget.style.background = 'rgba(201,166,107,0.1)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'transparent'; }}
          >
            <ArrowLeft size={15} strokeWidth={1.5} />
          </button>
          <div>
            <h1 className="text-sm font-medium leading-none" style={{ fontFamily: 'Cormorant Garamond, serif', color: 'var(--text)', fontSize: '15px' }}>
              {project.name}
            </h1>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {project.location.address} · {project.area_acres ? `${project.area_acres} ac` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
          {drawMode && (
            <span className="px-2.5 py-1 rounded-full animate-pulse-ring text-xs" style={{ background: 'rgba(201,166,107,0.15)', border: '1px solid rgba(201,166,107,0.4)', color: 'var(--accent-gold)' }}>
              {drawMode === 'zone' ? 'Drawing Zone — click to place vertices, double-click to close' : 'Click map to place structure'}
            </span>
          )}
          {drawMode && (
            <button onClick={() => setDrawMode(null)} className="px-2.5 py-1 rounded-lg text-xs" style={{ background: 'rgba(191,107,89,0.15)', border: '1px solid rgba(191,107,89,0.3)', color: '#BF6B59' }}>
              Cancel
            </button>
          )}
          <span className="hidden sm:block">{zones.length} zones · {structures.length} structures</span>
          <button
            data-testid="atlas-theme-toggle"
            onClick={toggleTheme}
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}
          >
            {theme === 'dark' ? <Sun size={14} strokeWidth={1.5} /> : <Moon size={14} strokeWidth={1.5} />}
          </button>
        </div>
      </header>

      {/* Left Sidebar */}
      <nav
        data-testid="atlas-sidebar"
        className="absolute left-0 top-0 bottom-0 z-30 flex flex-col items-center py-4 gap-1"
        style={{ width: 64, background: 'var(--panel-bg)', backdropFilter: 'blur(20px)', borderRight: '1px solid var(--border)' }}
      >
        {/* Logo mark */}
        <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3" style={{ background: 'rgba(201,166,107,0.12)', border: '1px solid rgba(201,166,107,0.2)' }}>
          <Layers size={15} style={{ color: 'var(--accent-gold)' }} strokeWidth={1.5} />
        </div>

        {/* Panel buttons */}
        {PANELS.map(panel => {
          const Icon = panel.icon;
          const isActive = activePanel === panel.id;
          return (
            <button
              key={panel.id}
              data-testid={`panel-btn-${panel.id}`}
              onClick={() => setActivePanel(panel.id)}
              title={panel.label}
              className="relative w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200 group"
              style={{
                background: isActive ? 'rgba(201,166,107,0.15)' : 'transparent',
                color: isActive ? 'var(--accent-gold)' : 'var(--text-muted)',
                border: isActive ? '1px solid rgba(201,166,107,0.25)' : '1px solid transparent',
              }}
              onMouseEnter={e => { if (!isActive) { e.currentTarget.style.color = 'var(--text)'; e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; } }}
              onMouseLeave={e => { if (!isActive) { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'transparent'; } }}
            >
              <Icon size={16} strokeWidth={1.5} />
              {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full" style={{ background: 'var(--accent-gold)' }} />}
              {/* Tooltip */}
              <span className="absolute left-full ml-3 px-2.5 py-1 rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50" style={{ background: 'var(--bg-paper)', border: '1px solid var(--border)', color: 'var(--text)', boxShadow: 'var(--shadow-sm)' }}>
                {panel.label}
              </span>
            </button>
          );
        })}

        {/* Back button at bottom */}
        <div className="flex-1" />
        <button
          data-testid="sidebar-back-btn"
          onClick={() => navigate('/')}
          title="Dashboard"
          className="w-10 h-10 rounded-lg flex items-center justify-center transition-all"
          style={{ color: 'var(--text-muted)' }}
          onMouseEnter={e => { e.currentTarget.style.color = 'var(--text)'; e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
          onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'transparent'; }}
        >
          <ArrowLeft size={15} strokeWidth={1.5} />
        </button>
      </nav>

      {/* Right Panel */}
      <aside
        data-testid="atlas-right-panel"
        className="absolute top-12 right-0 bottom-0 z-20 overflow-hidden flex flex-col"
        style={{ width: 360, background: 'var(--panel-bg)', backdropFilter: 'blur(20px)', borderLeft: '1px solid var(--border)' }}
      >
        <div className="flex-1 overflow-y-auto">
          {renderPanel()}
        </div>
      </aside>

      {/* Zone Modal */}
      {showZoneModal && (
        <ZoneModal
          onSave={handleSaveZone}
          onCancel={() => { setShowZoneModal(false); setPendingFeature(null); }}
        />
      )}

      {/* Structure Modal */}
      {showStructureModal && (
        <StructureModal
          position={newStructurePos}
          defaultType={selectedStructureType}
          onSave={handleSaveStructure}
          onCancel={() => { setShowStructureModal(false); setNewStructurePos(null); }}
        />
      )}

      {/* Hotspot Modal */}
      {activeHotspot && (
        <HotspotModal hotspot={activeHotspot} onClose={() => setActiveHotspot(null)} />
      )}
    </div>
  );
}

// Simple inline hydrology panel
function HydrologyPanel({ project }) {
  return (
    <div className="p-5">
      <h2 className="font-cinzel text-xs tracking-widest uppercase mb-5" style={{ color: 'var(--accent-gold)', letterSpacing: '0.15em' }}>Hydrology</h2>
      <div className="space-y-4">
        {[
          { label: 'Annual Rainfall', value: '52.3"', detail: 'NOAA 30-yr avg', color: '#4B7F81' },
          { label: 'Watershed Area', value: '~247 ac', detail: 'Full property drainage', color: '#4B7F81' },
          { label: 'Flood Zone', value: 'AE (1%)', detail: '8.7 acres affected', color: '#BF6B59' },
          { label: 'Wetland Area', value: '4.2 ac', detail: 'NWI classified', color: '#6B8E6B' },
          { label: 'Water Retention Score', value: '72/100', detail: 'Good potential', color: '#C9A66B' },
        ].map(item => (
          <div key={item.label} className="flex items-center justify-between py-3" style={{ borderBottom: '1px solid var(--border)' }}>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{item.label}</span>
            <div className="text-right">
              <div className="text-sm font-medium" style={{ color: item.color }}>{item.value}</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{item.detail}</div>
            </div>
          </div>
        ))}
        <div className="mt-5 p-4 rounded-xl" style={{ background: 'rgba(75,127,129,0.08)', border: '1px solid rgba(75,127,129,0.2)' }}>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)', fontFamily: 'Cormorant Garamond, serif', fontSize: '13px' }}>
            "The keyline point — where valley transitions to slope — is the highest leverage point for water retention. A single well-placed pond here could irrigate 40+ acres by gravity alone."
          </p>
          <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>— Water Retention Landscape zone</p>
        </div>
        <div className="mt-2">
          <p className="text-xs font-medium mb-3" style={{ color: 'var(--text-secondary)' }}>Water System Interventions</p>
          {[
            { action: 'Keyline pond (1 acre)', phase: 'Phase 2', icon: '◉' },
            { action: 'Swale network on contour', phase: 'Phase 2', icon: '≈' },
            { action: 'Roof catchment system', phase: 'Phase 1', icon: '▼' },
            { action: 'Wetland restoration buffer', phase: 'Phase 3', icon: '⬡' },
          ].map(item => (
            <div key={item.action} className="flex items-center gap-3 py-2" style={{ borderBottom: '1px solid var(--border)' }}>
              <span className="text-base w-5 text-center" style={{ color: 'var(--accent-teal)' }}>{item.icon}</span>
              <span className="flex-1 text-xs" style={{ color: 'var(--text)' }}>{item.action}</span>
              <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(75,127,129,0.1)', color: 'var(--accent-teal)' }}>{item.phase}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
