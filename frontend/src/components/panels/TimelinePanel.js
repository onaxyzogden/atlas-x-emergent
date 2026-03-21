import React, { useState, useEffect } from 'react';
import { Loader2, ChevronRight } from 'lucide-react';
import { api } from '../../lib/api';

export default function TimelinePanel({ project, activePhaseFilter, setActivePhaseFilter }) {
  const [phases, setPhases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhase, setSelectedPhase] = useState(null);

  useEffect(() => {
    if (!project?.id) return;
    api.phases.get(project.id).then(data => {
      setPhases(data);
      if (data.length > 0) setSelectedPhase(data[0]);
    }).catch(console.error).finally(() => setLoading(false));
  }, [project?.id]);

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 size={20} className="animate-spin" style={{ color: 'var(--accent-gold)' }} /></div>;

  const totalCost = phases.reduce((s, p) => s + (p.cost_estimate || 0), 0);

  return (
    <div className="p-5">
      <h2 className="font-cinzel text-xs tracking-widest uppercase mb-1" style={{ color: 'var(--accent-gold)', letterSpacing: '0.15em' }}>Timeline & Phasing</h2>
      <p className="text-xs mb-5" style={{ color: 'var(--text-muted)' }}>
        Total investment: ${Math.round(totalCost / 1000)}K over {phases[phases.length - 1]?.year_end || 10} years
      </p>

      {/* Phase filter toggle */}
      <div className="mb-4">
        <p className="text-xs mb-2" style={{ color: 'var(--text-muted)' }}>Filter map by phase:</p>
        <div className="flex flex-wrap gap-1.5">
          <button
            data-testid="phase-filter-all"
            onClick={() => setActivePhaseFilter(null)}
            className="px-2.5 py-1 rounded-full text-xs transition-all"
            style={{
              background: !activePhaseFilter ? 'rgba(201,166,107,0.2)' : 'rgba(255,255,255,0.05)',
              border: `1px solid ${!activePhaseFilter ? 'rgba(201,166,107,0.4)' : 'var(--border)'}`,
              color: !activePhaseFilter ? 'var(--accent-gold)' : 'var(--text-muted)',
            }}
          >
            All Phases
          </button>
          {phases.map(phase => (
            <button
              key={phase.id}
              data-testid={`phase-filter-${phase.id}`}
              onClick={() => setActivePhaseFilter(activePhaseFilter === `phase${phases.indexOf(phase) + 1}` ? null : `phase${phases.indexOf(phase) + 1}`)}
              className="px-2.5 py-1 rounded-full text-xs transition-all"
              style={{
                background: `${phase.color}18`,
                border: `1px solid ${phase.color}40`,
                color: phase.color,
              }}
            >
              {phase.label}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline visualization */}
      <div className="relative mb-5">
        <div className="absolute left-4 top-0 bottom-0 w-0.5" style={{ background: 'var(--border)' }} />
        <div className="space-y-1">
          {phases.map((phase, i) => {
            const isSelected = selectedPhase?.id === phase.id;
            return (
              <button
                key={phase.id}
                data-testid={`timeline-phase-${phase.id}`}
                onClick={() => setSelectedPhase(isSelected ? null : phase)}
                className="w-full relative flex items-start gap-4 p-3 rounded-xl text-left transition-all"
                style={{
                  background: isSelected ? `${phase.color}12` : 'transparent',
                  border: `1px solid ${isSelected ? phase.color + '35' : 'transparent'}`,
                  marginLeft: 0,
                }}
              >
                {/* Timeline dot */}
                <div className="relative z-10 flex-shrink-0 mt-0.5">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{ background: `${phase.color}20`, border: `2px solid ${phase.color}`, color: phase.color }}>
                    {i + 1}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium" style={{ fontFamily: 'Cormorant Garamond, serif', color: 'var(--text)', fontSize: '14px' }}>
                      {phase.name}
                    </p>
                    <span className="text-xs flex-shrink-0 px-2 py-0.5 rounded-full" style={{ background: `${phase.color}18`, color: phase.color }}>
                      {phase.label}
                    </span>
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{phase.focus}</p>
                  {phase.cost_estimate > 0 && (
                    <p className="text-xs mt-1" style={{ color: phase.color }}>
                      ~${Math.round(phase.cost_estimate / 1000)}K investment
                    </p>
                  )}

                  {/* Status badge */}
                  <span className="text-xs px-1.5 py-0.5 rounded mt-1.5 inline-block" style={{
                    background: phase.status === 'in_progress' ? 'rgba(201,166,107,0.15)' : 'rgba(255,255,255,0.05)',
                    color: phase.status === 'in_progress' ? 'var(--accent-gold)' : 'var(--text-muted)',
                  }}>
                    {phase.status === 'in_progress' ? 'In Progress' : phase.status === 'complete' ? 'Complete' : 'Planned'}
                  </span>
                </div>

                <ChevronRight size={14} strokeWidth={1.5} className="flex-shrink-0 mt-1 transition-transform" style={{ color: 'var(--text-muted)', transform: isSelected ? 'rotate(90deg)' : 'none' }} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Phase detail */}
      {selectedPhase && (
        <div className="rounded-xl overflow-hidden animate-fade-in" style={{ border: `1px solid ${selectedPhase.color}30` }}>
          <div className="p-4" style={{ background: `${selectedPhase.color}0C` }}>
            <p className="text-sm font-medium mb-2" style={{ fontFamily: 'Cormorant Garamond, serif', color: selectedPhase.color, fontSize: '15px' }}>
              {selectedPhase.name} — {selectedPhase.label}
            </p>
            <p className="text-xs leading-relaxed mb-3" style={{ color: 'var(--text-secondary)', fontFamily: 'Cormorant Garamond, serif', fontSize: '13px' }}>
              "{selectedPhase.description}"
            </p>
            <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Key Features</p>
            <div className="space-y-1">
              {selectedPhase.key_features?.map((feature, i) => (
                <div key={i} className="flex items-start gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  <span className="mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: selectedPhase.color }} />
                  {feature}
                </div>
              ))}
            </div>
            {selectedPhase.cost_estimate > 0 && (
              <div className="mt-3 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Estimated investment: <span style={{ color: selectedPhase.color }}>${selectedPhase.cost_estimate.toLocaleString()}</span>
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
