import React, { useState } from 'react';
import { BookOpen, ChevronRight, X } from 'lucide-react';

const CATEGORY_COLORS = {
  water: '#4B7F81', livestock: '#C9A66B', spiritual: '#7B6B9B',
  agroforestry: '#6B8E6B', community: '#9B7B4E', infrastructure: '#8C7A6B', ecology: '#6B8E6B',
};

export default function EducationalPanel({ hotspots, onHotspotClick }) {
  const [activeHotspot, setActiveHotspot] = useState(null);

  const categories = [...new Set(hotspots.map(h => h.category))];

  function openHotspot(h) {
    setActiveHotspot(h);
    if (onHotspotClick) onHotspotClick(h);
  }

  if (activeHotspot) {
    const color = CATEGORY_COLORS[activeHotspot.category] || '#C9A66B';
    return (
      <div className="p-5 animate-fade-in">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setActiveHotspot(null)}
            className="flex items-center gap-1.5 text-xs"
            style={{ color: 'var(--text-muted)' }}
          >
            <ChevronRight size={12} style={{ transform: 'rotate(180deg)' }} /> Back
          </button>
          <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ background: `${color}18`, color }}>
            {activeHotspot.category}
          </span>
        </div>

        <h3 className="text-lg mb-2 font-light" style={{ fontFamily: 'Cormorant Garamond, serif', color: 'var(--text)' }}>
          {activeHotspot.title}
        </h3>
        <p className="text-sm italic mb-4 leading-relaxed" style={{ color: 'var(--text-secondary)', fontFamily: 'Cormorant Garamond, serif', fontSize: '14px' }}>
          {activeHotspot.summary}
        </p>

        <div className="p-4 rounded-xl mb-4" style={{ background: `${color}0C`, border: `1px solid ${color}25` }}>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)', fontFamily: 'Cormorant Garamond, serif', fontSize: '13px' }}>
            {activeHotspot.content}
          </p>
        </div>

        {activeHotspot.why_here && (
          <div className="mb-4">
            <p className="text-xs tracking-widest uppercase mb-2" style={{ color: 'var(--text-muted)', letterSpacing: '0.12em' }}>Why Here, Not There?</p>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{activeHotspot.why_here}</p>
          </div>
        )}

        {activeHotspot.principle && (
          <div className="flex items-center gap-2.5 p-3 rounded-lg" style={{ background: 'rgba(201,166,107,0.06)', border: '1px solid rgba(201,166,107,0.15)' }}>
            <BookOpen size={13} strokeWidth={1.5} style={{ color: 'var(--accent-gold)', flexShrink: 0 }} />
            <div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Guiding Principle</p>
              <p className="text-xs font-medium mt-0.5 italic" style={{ color: 'var(--accent-gold)' }}>"{activeHotspot.principle}"</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-5">
      <h2 className="font-cinzel text-xs tracking-widest uppercase mb-1" style={{ color: 'var(--accent-gold)', letterSpacing: '0.15em' }}>Educational Atlas</h2>
      <p className="text-xs mb-5" style={{ color: 'var(--text-muted)' }}>
        {hotspots.length} learning hotspots on the map. Click any "i" marker or select below.
      </p>

      {categories.map(cat => (
        <div key={cat} className="mb-4">
          <p className="text-xs tracking-widest uppercase mb-2 capitalize" style={{ color: CATEGORY_COLORS[cat] || 'var(--text-muted)', letterSpacing: '0.12em' }}>
            {cat}
          </p>
          <div className="space-y-1.5">
            {hotspots.filter(h => h.category === cat).map(h => (
              <button
                key={h.id}
                data-testid={`hotspot-${h.id}`}
                onClick={() => openHotspot(h)}
                className="w-full flex items-start gap-3 p-3 rounded-xl text-left transition-all"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = `${CATEGORY_COLORS[cat] || '#C9A66B'}40`; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; }}
              >
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5"
                  style={{ background: `${CATEGORY_COLORS[cat] || '#4B7F81'}20`, color: CATEGORY_COLORS[cat] || '#4B7F81' }}>
                  i
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--text)' }}>{h.title}</p>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>{h.summary}</p>
                </div>
                <ChevronRight size={13} strokeWidth={1.5} className="flex-shrink-0 mt-0.5" style={{ color: 'var(--text-muted)' }} />
              </button>
            ))}
          </div>
        </div>
      ))}

      {hotspots.length === 0 && (
        <div className="text-center py-12">
          <BookOpen size={32} strokeWidth={1} style={{ color: 'var(--text-muted)' }} className="mx-auto mb-3" />
          <p className="text-sm" style={{ color: 'var(--text-muted)', fontFamily: 'Cormorant Garamond, serif' }}>No hotspots yet</p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Load the demo project to see educational hotspots</p>
        </div>
      )}
    </div>
  );
}
