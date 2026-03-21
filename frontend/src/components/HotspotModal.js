import React from 'react';
import { X, BookOpen } from 'lucide-react';

const CATEGORY_COLORS = {
  water: '#4B7F81', livestock: '#C9A66B', spiritual: '#7B6B9B',
  agroforestry: '#6B8E6B', community: '#9B7B4E', infrastructure: '#8C7A6B',
};

export default function HotspotModal({ hotspot, onClose }) {
  if (!hotspot) return null;
  const color = CATEGORY_COLORS[hotspot.category] || '#C9A66B';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl overflow-hidden animate-fade-in" style={{ background: 'var(--bg-paper)', border: '1px solid var(--border)' }}
        onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="px-6 py-4 flex items-start justify-between" style={{ borderBottom: '1px solid var(--border)', background: `${color}0A` }}>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
              style={{ background: `${color}20`, border: `2px solid ${color}40`, color }}>
              i
            </div>
            <div>
              <span className="text-xs px-2 py-0.5 rounded-full capitalize mb-1 inline-block" style={{ background: `${color}18`, color }}>
                {hotspot.category}
              </span>
              <h3 className="text-lg font-light" style={{ fontFamily: 'Cormorant Garamond, serif', color: 'var(--text)' }}>{hotspot.title}</h3>
            </div>
          </div>
          <button
            data-testid="hotspot-close-btn"
            onClick={onClose}
            className="p-1.5 rounded-lg ml-2 flex-shrink-0"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--text)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Summary */}
          <p className="text-sm italic leading-relaxed" style={{ color: 'var(--text-secondary)', fontFamily: 'Cormorant Garamond, serif', fontSize: '15px' }}>
            {hotspot.summary}
          </p>

          {/* Content */}
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)', fontFamily: 'Cormorant Garamond, serif', fontSize: '14px' }}>
            {hotspot.content}
          </p>

          {/* Why here */}
          {hotspot.why_here && (
            <div className="p-4 rounded-xl" style={{ background: `${color}0A`, border: `1px solid ${color}25` }}>
              <p className="text-xs tracking-widest uppercase mb-2" style={{ color, letterSpacing: '0.12em' }}>Why Here, Not There?</p>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)', fontFamily: 'Cormorant Garamond, serif', fontSize: '13px' }}>
                {hotspot.why_here}
              </p>
            </div>
          )}

          {/* Principle */}
          {hotspot.principle && (
            <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'rgba(201,166,107,0.07)', border: '1px solid rgba(201,166,107,0.18)' }}>
              <BookOpen size={15} strokeWidth={1.5} style={{ color: 'var(--accent-gold)', flexShrink: 0 }} />
              <div>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Permaculture Principle</p>
                <p className="text-sm italic mt-0.5" style={{ color: 'var(--accent-gold)', fontFamily: 'Cormorant Garamond, serif' }}>
                  "{hotspot.principle}"
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
