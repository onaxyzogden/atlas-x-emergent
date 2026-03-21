import React, { useState, useEffect } from 'react';
import { Loader2, RefreshCw, AlertTriangle, CheckCircle, TrendingUp, ExternalLink, Database, ChevronDown, ChevronUp, Satellite, Wifi, WifiOff } from 'lucide-react';
import { api } from '../../lib/api';

function ScoreRing({ score, color, size = 64 }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={4} />
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none"
        stroke={color}
        strokeWidth={4}
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        className="score-ring"
        style={{ transition: 'stroke-dashoffset 1s ease' }}
      />
    </svg>
  );
}

const TIER_COLOR = { Exceptional: '#6B8E6B', Excellent: '#6B8E6B', Good: '#C9A66B', Moderate: '#8C7A6B', Poor: '#BF6B59' };

export default function SitePanel({ project, liveData, liveDataLoading, onRefreshLiveData }) {
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [sourcesExpanded, setSourcesExpanded] = useState(false);
  const [liveDataExpanded, setLiveDataExpanded] = useState(true);

  useEffect(() => {
    if (!project?.id) return;
    api.assessment.get(project.id).then(setAssessment).catch(console.error).finally(() => setLoading(false));
  }, [project?.id]);

  async function handleRefresh() {
    setLoading(true);
    try {
      await api.assessment.refresh(project.id);
      const data = await api.assessment.get(project.id);
      setAssessment(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 size={20} className="animate-spin" style={{ color: 'var(--accent-gold)' }} />
    </div>
  );

  if (!assessment) return (
    <div className="p-5 text-center">
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Assessment unavailable</p>
    </div>
  );

  return (
    <div className="p-5 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="font-cinzel text-xs tracking-widest uppercase" style={{ color: 'var(--accent-gold)', letterSpacing: '0.15em' }}>Site Intelligence</h2>
        <button
          data-testid="refresh-assessment-btn"
          onClick={handleRefresh}
          className="p-1.5 rounded-lg transition-all"
          style={{ color: 'var(--text-muted)' }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--accent-gold)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
        >
          <RefreshCw size={13} strokeWidth={1.5} />
        </button>
      </div>

      {/* Overall Score */}
      <div className="rounded-xl p-4 flex items-center gap-4" style={{ background: 'rgba(201,166,107,0.06)', border: '1px solid rgba(201,166,107,0.15)' }}>
        <div className="relative flex-shrink-0">
          <ScoreRing score={assessment.overall_score} color="#C9A66B" size={72} />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-light" style={{ color: 'var(--accent-gold)', fontFamily: 'Cormorant Garamond, serif' }}>{assessment.overall_score}</span>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>/100</span>
          </div>
        </div>
        <div>
          <p className="text-sm font-medium mb-1" style={{ color: 'var(--text)', fontFamily: 'Cormorant Garamond, serif', fontSize: '15px' }}>Overall Suitability</p>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Data completeness: {assessment.data_completeness}%
          </p>
          <div className="flex items-center gap-1 mt-2">
            <div className="h-1.5 rounded-full flex-1" style={{ background: 'rgba(255,255,255,0.07)' }}>
              <div className="h-full rounded-full" style={{ width: `${assessment.data_completeness}%`, background: '#C9A66B' }} />
            </div>
          </div>
        </div>
      </div>

      {/* Live Ontario Data */}
      <div className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(75,127,129,0.25)' }}>
        <div
          data-testid="live-data-toggle"
          onClick={() => setLiveDataExpanded(!liveDataExpanded)}
          className="w-full flex items-center justify-between p-3 transition-all cursor-pointer"
          style={{ background: 'rgba(75,127,129,0.08)' }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setLiveDataExpanded(!liveDataExpanded); }}
        >
          <div className="flex items-center gap-2">
            {liveDataLoading ? (
              <Loader2 size={14} className="animate-spin" style={{ color: '#4B7F81' }} />
            ) : liveData ? (
              <Wifi size={14} style={{ color: '#6B8E6B' }} />
            ) : (
              <WifiOff size={14} style={{ color: '#8C7A6B' }} />
            )}
            <span className="text-xs tracking-widest uppercase font-medium" style={{ color: '#4B7F81', letterSpacing: '0.1em' }}>
              Live Ontario Data
            </span>
            {liveData && (
              <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: 'rgba(107,142,107,0.15)', color: '#6B8E6B' }}>
                LIVE
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {onRefreshLiveData && (
              <button
                data-testid="refresh-live-data-btn"
                onClick={(e) => { e.stopPropagation(); onRefreshLiveData(); }}
                className="p-1 rounded hover:bg-white/5 transition-all"
                style={{ color: 'var(--text-muted)' }}
              >
                <RefreshCw size={12} className={liveDataLoading ? 'animate-spin' : ''} />
              </button>
            )}
            {liveDataExpanded ? <ChevronUp size={14} style={{ color: '#4B7F81' }} /> : <ChevronDown size={14} style={{ color: '#4B7F81' }} />}
          </div>
        </div>
        
        {liveDataExpanded && (
          <div className="p-3 space-y-3" style={{ background: 'rgba(0,0,0,0.2)' }}>
            {liveDataLoading && !liveData ? (
              <div className="flex items-center justify-center py-4 gap-2">
                <Loader2 size={16} className="animate-spin" style={{ color: '#4B7F81' }} />
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Fetching live data from Ontario APIs...</span>
              </div>
            ) : liveData ? (
              <>
                {/* Elevation */}
                <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid var(--border)' }}>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded flex items-center justify-center text-xs" style={{ background: 'rgba(107,142,107,0.15)', color: '#6B8E6B' }}>▲</div>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Elevation</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-medium" style={{ color: 'var(--text)' }}>
                      {liveData.elevation?.min !== null ? `${liveData.elevation.min}–${liveData.elevation.max} m` : 'N/A'}
                    </span>
                    <span className={`ml-2 text-xs px-1.5 py-0.5 rounded-full`} style={{ 
                      background: liveData.elevation?.confidence === 'High' ? 'rgba(107,142,107,0.15)' : 'rgba(140,122,107,0.15)', 
                      color: liveData.elevation?.confidence === 'High' ? '#6B8E6B' : '#8C7A6B' 
                    }}>
                      {liveData.elevation?.confidence || 'Low'}
                    </span>
                  </div>
                </div>

                {/* Climate */}
                <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid var(--border)' }}>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded flex items-center justify-center text-xs" style={{ background: 'rgba(75,127,129,0.15)', color: '#4B7F81' }}>☀</div>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Climate</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-medium" style={{ color: 'var(--text)' }}>
                      {liveData.climate?.rainfall?.annual_avg || '—'} mm/yr · {liveData.climate?.frost_free_days?.avg || '—'} frost-free days
                    </span>
                    <span className="ml-2 text-xs px-1.5 py-0.5 rounded-full" style={{ background: 'rgba(107,142,107,0.15)', color: '#6B8E6B' }}>
                      {liveData.climate?.hardiness_zone || '6a'}
                    </span>
                  </div>
                </div>

                {/* Soil */}
                <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid var(--border)' }}>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded flex items-center justify-center text-xs" style={{ background: 'rgba(140,122,107,0.15)', color: '#8C7A6B' }}>◉</div>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Soil</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-medium" style={{ color: 'var(--text)' }}>
                      {liveData.soil_type?.primary || 'Unknown'}
                    </span>
                    <span className={`ml-2 text-xs px-1.5 py-0.5 rounded-full`} style={{ 
                      background: liveData.soil_type?.confidence === 'High' ? 'rgba(107,142,107,0.15)' : 'rgba(201,166,107,0.15)', 
                      color: liveData.soil_type?.confidence === 'High' ? '#6B8E6B' : '#C9A66B' 
                    }}>
                      {liveData.soil_type?.capability_class || '—'}
                    </span>
                  </div>
                </div>

                {/* Wetlands */}
                <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid var(--border)' }}>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded flex items-center justify-center text-xs" style={{ background: 'rgba(75,127,129,0.15)', color: '#4B7F81' }}>≋</div>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Wetlands</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-medium" style={{ color: 'var(--text)' }}>
                      {liveData.wetland_presence?.flag === true ? `Yes (${liveData.wetland_presence.count} found)` : 
                       liveData.wetland_presence?.flag === false ? 'None within 500m' : 'Unknown'}
                    </span>
                    <span className={`ml-2 text-xs px-1.5 py-0.5 rounded-full`} style={{ 
                      background: liveData.wetland_presence?.confidence === 'High' ? 'rgba(107,142,107,0.15)' : 'rgba(140,122,107,0.15)', 
                      color: liveData.wetland_presence?.confidence === 'High' ? '#6B8E6B' : '#8C7A6B' 
                    }}>
                      {liveData.wetland_presence?.confidence || 'Low'}
                    </span>
                  </div>
                </div>

                {/* Hydrology */}
                <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid var(--border)' }}>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded flex items-center justify-center text-xs" style={{ background: 'rgba(75,127,129,0.15)', color: '#4B7F81' }}>〰</div>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Hydrology</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-medium" style={{ color: 'var(--text)' }}>
                      {liveData.hydrology?.watercourses ? `${liveData.hydrology.count} watercourse(s)` : 'None within 1km'}
                    </span>
                    <span className={`ml-2 text-xs px-1.5 py-0.5 rounded-full`} style={{ 
                      background: liveData.hydrology?.confidence === 'High' ? 'rgba(107,142,107,0.15)' : 'rgba(140,122,107,0.15)', 
                      color: liveData.hydrology?.confidence === 'High' ? '#6B8E6B' : '#8C7A6B' 
                    }}>
                      {liveData.hydrology?.confidence || 'Low'}
                    </span>
                  </div>
                </div>

                {/* Conservation Authority */}
                {liveData.conservation_authority && (
                  <div className="mt-2 p-2.5 rounded-lg" style={{ background: 'rgba(201,166,107,0.06)', border: '1px solid rgba(201,166,107,0.15)' }}>
                    <p className="text-xs font-medium mb-1" style={{ color: 'var(--accent-gold)' }}>
                      {liveData.conservation_authority.authority}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {liveData.conservation_authority.watershed}
                    </p>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                      Buffer: {liveData.conservation_authority.typical_buffer}
                    </p>
                  </div>
                )}

                {/* Last Updated */}
                <p className="text-xs pt-2 text-center" style={{ color: 'var(--text-muted)' }}>
                  Last fetched: {liveData.fetched_at ? new Date(liveData.fetched_at).toLocaleString() : 'Unknown'}
                </p>
              </>
            ) : (
              <div className="text-center py-4">
                <WifiOff size={20} className="mx-auto mb-2" style={{ color: 'var(--text-muted)' }} />
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Live data unavailable</p>
                {onRefreshLiveData && (
                  <button
                    onClick={onRefreshLiveData}
                    className="mt-2 text-xs px-3 py-1.5 rounded-lg transition-all"
                    style={{ background: 'rgba(75,127,129,0.15)', color: '#4B7F81' }}
                  >
                    Retry
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Site Summary */}
      <div>
        <p className="text-xs tracking-widest uppercase mb-2" style={{ color: 'var(--text-muted)', letterSpacing: '0.12em' }}>Site Summary</p>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)', fontFamily: 'Cormorant Garamond, serif', fontSize: '14px' }}>
          {assessment.site_summary}
        </p>
      </div>

      {/* What This Land Wants */}
      <div className="p-4 rounded-xl" style={{ background: 'rgba(107,142,107,0.08)', border: '1px solid rgba(107,142,107,0.2)' }}>
        <p className="text-xs tracking-widest uppercase mb-2" style={{ color: '#6B8E6B', letterSpacing: '0.12em' }}>What This Land Wants</p>
        <p className="text-sm leading-relaxed italic" style={{ color: 'var(--text-secondary)', fontFamily: 'Cormorant Garamond, serif', fontSize: '14px' }}>
          "{assessment.what_land_wants}"
        </p>
      </div>

      {/* Score Dimensions */}
      <div>
        <p className="text-xs tracking-widest uppercase mb-3" style={{ color: 'var(--text-muted)', letterSpacing: '0.12em' }}>Assessment Scores</p>
        <div className="space-y-2">
          {assessment.scores?.map(score => {
            const isOpen = expanded === score.dimension;
            return (
              <div key={score.dimension}>
                <button
                  data-testid={`score-${score.dimension}`}
                  onClick={() => setExpanded(isOpen ? null : score.dimension)}
                  className="w-full flex items-center gap-3 py-2.5 px-3 rounded-lg transition-all text-left"
                  style={{ background: isOpen ? 'rgba(255,255,255,0.04)' : 'transparent' }}
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold" style={{ background: `${score.color}18`, color: score.color }}>
                    {score.score}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium" style={{ color: 'var(--text)' }}>{score.label}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full ml-2" style={{ background: `${TIER_COLOR[score.tier]}18`, color: TIER_COLOR[score.tier] }}>{score.tier}</span>
                    </div>
                    <div className="mt-1.5 h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.07)' }}>
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${score.score}%`, background: score.color }} />
                    </div>
                  </div>
                </button>
                {isOpen && (
                  <div className="mx-3 mb-2 p-3 rounded-lg animate-fade-in" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
                    <p className="text-xs mb-2 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{score.notes}</p>
                    {score.opportunities?.length > 0 && (
                      <div className="mb-2">
                        <p className="text-xs font-medium mb-1" style={{ color: '#6B8E6B' }}>Opportunities</p>
                        {score.opportunities.map((o, i) => (
                          <p key={i} className="text-xs flex items-start gap-1.5 mb-0.5" style={{ color: 'var(--text-muted)' }}>
                            <CheckCircle size={10} className="mt-0.5 flex-shrink-0" style={{ color: '#6B8E6B' }} /> {o}
                          </p>
                        ))}
                      </div>
                    )}
                    {score.risks?.length > 0 && (
                      <div>
                        <p className="text-xs font-medium mb-1" style={{ color: '#BF6B59' }}>Risks</p>
                        {score.risks.map((r, i) => (
                          <p key={i} className="text-xs flex items-start gap-1.5 mb-0.5" style={{ color: 'var(--text-muted)' }}>
                            <AlertTriangle size={10} className="mt-0.5 flex-shrink-0" style={{ color: '#BF6B59' }} /> {r}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Opportunities */}
      <div>
        <p className="text-xs tracking-widest uppercase mb-3" style={{ color: 'var(--text-muted)', letterSpacing: '0.12em' }}>Main Opportunities</p>
        <div className="space-y-2">
          {assessment.main_opportunities?.map((o, i) => (
            <div key={i} className="flex items-start gap-2.5 py-2" style={{ borderBottom: '1px solid var(--border)' }}>
              <TrendingUp size={12} className="mt-0.5 flex-shrink-0" style={{ color: '#6B8E6B' }} />
              <span className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{o}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Risks */}
      <div>
        <p className="text-xs tracking-widest uppercase mb-3" style={{ color: 'var(--text-muted)', letterSpacing: '0.12em' }}>Main Risks</p>
        <div className="space-y-2">
          {assessment.main_risks?.map((r, i) => (
            <div key={i} className="flex items-start gap-2.5 py-2" style={{ borderBottom: '1px solid var(--border)' }}>
              <AlertTriangle size={12} className="mt-0.5 flex-shrink-0" style={{ color: '#BF6B59' }} />
              <span className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{r}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Data Layers */}
      <div>
        <p className="text-xs tracking-widest uppercase mb-3" style={{ color: 'var(--text-muted)', letterSpacing: '0.12em' }}>Data Layers</p>
        <div className="space-y-1">
          {assessment.data_layers && Object.entries(assessment.data_layers).map(([key, val]) => (
            <div key={key} className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid var(--border)' }}>
              <span className="text-xs capitalize" style={{ color: 'var(--text-muted)' }}>{key.replace(/_/g, ' ')}</span>
              <div className="text-right">
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {val.min !== undefined ? `${val.min}–${val.max} ${val.unit}` :
                   val.annual_avg !== undefined ? `${val.annual_avg} ${val.unit}` :
                   val.primary || (val.flag ? 'Present' : 'Not detected') || val.avg}
                </span>
                <span className={`ml-2 text-xs px-1.5 py-0.5 rounded-full`} style={{ background: val.confidence === 'High' ? 'rgba(107,142,107,0.15)' : 'rgba(201,166,107,0.12)', color: val.confidence === 'High' ? '#6B8E6B' : '#C9A66B' }}>
                  {val.confidence}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Data Sources & Attribution */}
      <div className="mt-4">
        <button
          data-testid="data-sources-toggle"
          onClick={() => setSourcesExpanded(!sourcesExpanded)}
          className="w-full flex items-center justify-between py-3 px-3 rounded-lg transition-all"
          style={{ background: 'rgba(75,127,129,0.08)', border: '1px solid rgba(75,127,129,0.2)' }}
        >
          <div className="flex items-center gap-2">
            <Database size={14} style={{ color: '#4B7F81' }} />
            <span className="text-xs tracking-widest uppercase" style={{ color: '#4B7F81', letterSpacing: '0.1em' }}>Data Sources & Attribution</span>
          </div>
          {sourcesExpanded ? <ChevronUp size={14} style={{ color: '#4B7F81' }} /> : <ChevronDown size={14} style={{ color: '#4B7F81' }} />}
        </button>
        
        {sourcesExpanded && (
          <div className="mt-3 p-4 rounded-lg animate-fade-in" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
            <p className="text-xs mb-4 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Site intelligence data is sourced from Ontario and Canadian government open data portals. All data is provided for planning purposes only.
            </p>
            
            <div className="space-y-3">
              {/* Ontario GeoHub */}
              <a 
                href="https://geohub.lio.gov.on.ca/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-3 rounded-lg transition-all hover:scale-[1.01]"
                style={{ background: 'rgba(107,142,107,0.06)', border: '1px solid rgba(107,142,107,0.15)' }}
                data-testid="source-link-geohub"
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(107,142,107,0.15)' }}>
                  <ExternalLink size={14} style={{ color: '#6B8E6B' }} />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--text)' }}>Land Information Ontario (LIO)</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Elevation (PDEM), Hydrology (OHN), Wetlands (OWES), Land Cover, LiDAR</p>
                  <p className="text-xs mt-1" style={{ color: '#4B7F81' }}>geohub.lio.gov.on.ca</p>
                </div>
              </a>

              {/* Open Canada */}
              <a 
                href="https://open.canada.ca/data/en/dataset" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-3 rounded-lg transition-all hover:scale-[1.01]"
                style={{ background: 'rgba(201,166,107,0.06)', border: '1px solid rgba(201,166,107,0.15)' }}
                data-testid="source-link-opencanada"
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(201,166,107,0.15)' }}>
                  <ExternalLink size={14} style={{ color: '#C9A66B' }} />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--text)' }}>Open Government Canada</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>NRCan HRDEM elevation, CanSIS soil data, National datasets</p>
                  <p className="text-xs mt-1" style={{ color: '#C9A66B' }}>open.canada.ca</p>
                </div>
              </a>

              {/* OMAFRA */}
              <a 
                href="https://www.ontario.ca/page/agriculture-and-food" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-3 rounded-lg transition-all hover:scale-[1.01]"
                style={{ background: 'rgba(140,122,107,0.06)', border: '1px solid rgba(140,122,107,0.15)' }}
                data-testid="source-link-omafra"
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(140,122,107,0.15)' }}>
                  <ExternalLink size={14} style={{ color: '#8C7A6B' }} />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--text)' }}>OMAFRA</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Soil surveys, Agricultural capability, Environmental Farm Plan (EFP)</p>
                  <p className="text-xs mt-1" style={{ color: '#8C7A6B' }}>ontario.ca/page/agriculture-and-food</p>
                </div>
              </a>

              {/* Conservation Authorities */}
              <a 
                href="https://conservationontario.ca/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-3 rounded-lg transition-all hover:scale-[1.01]"
                style={{ background: 'rgba(75,127,129,0.06)', border: '1px solid rgba(75,127,129,0.15)' }}
                data-testid="source-link-conservation"
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(75,127,129,0.15)' }}>
                  <ExternalLink size={14} style={{ color: '#4B7F81' }} />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--text)' }}>Conservation Ontario</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Floodplain mapping, Regulated areas, Stewardship programs</p>
                  <p className="text-xs mt-1" style={{ color: '#4B7F81' }}>conservationontario.ca</p>
                </div>
              </a>

              {/* ECCC */}
              <a 
                href="https://climate.weather.gc.ca/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-3 rounded-lg transition-all hover:scale-[1.01]"
                style={{ background: 'rgba(123,107,155,0.06)', border: '1px solid rgba(123,107,155,0.15)' }}
                data-testid="source-link-eccc"
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(123,107,155,0.15)' }}>
                  <ExternalLink size={14} style={{ color: '#7B6B9B' }} />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--text)' }}>Environment Canada (ECCC)</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Climate normals, Rainfall data, Frost-free days, Growing season</p>
                  <p className="text-xs mt-1" style={{ color: '#7B6B9B' }}>climate.weather.gc.ca</p>
                </div>
              </a>
            </div>

            <p className="text-xs mt-4 pt-3 leading-relaxed italic" style={{ color: 'var(--text-muted)', borderTop: '1px solid var(--border)' }}>
              Data shown is for planning reference only. Always verify with authoritative sources and engage local professionals for regulatory compliance.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
