import React, { useState } from 'react';
import { STRUCTURE_CONFIG } from '../lib/constants';

export default function StructureModal({ position, onSave, onCancel, defaultType = 'dwelling' }) {
  const [form, setForm] = useState({ name: '', type: defaultType, footprint_sqft: '', description: '', phase: 'phase1' });

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name) return;
    onSave({ ...form, footprint_sqft: form.footprint_sqft ? parseFloat(form.footprint_sqft) : null });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}>
      <div className="w-full max-w-md rounded-2xl overflow-hidden animate-fade-in" style={{ background: 'var(--bg-paper)', border: '1px solid var(--border)' }}>
        <div className="px-6 py-5" style={{ borderBottom: '1px solid var(--border)' }}>
          <h3 className="font-cinzel text-sm tracking-wider" style={{ color: 'var(--text)', letterSpacing: '0.15em' }}>PLACE STRUCTURE</h3>
          {position && <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            {position.lat.toFixed(5)}°N, {Math.abs(position.lng).toFixed(5)}°W
          </p>}
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Structure Name *</label>
            <input
              data-testid="structure-name-input"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Main Cabin, Prayer Pavilion"
              autoFocus
              required
              className="w-full rounded-lg px-3 py-2.5 text-sm outline-none"
              style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', color: 'var(--text)' }}
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Structure Type</label>
            <div className="grid grid-cols-2 gap-1.5">
              {Object.entries(STRUCTURE_CONFIG).map(([key, cfg]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, type: key }))}
                  className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-left transition-all"
                  style={{
                    background: form.type === key ? 'rgba(201,166,107,0.12)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${form.type === key ? 'rgba(201,166,107,0.4)' : 'var(--border)'}`,
                    color: form.type === key ? 'var(--accent-gold)' : 'var(--text-muted)',
                  }}
                >
                  <span className="w-5 h-5 rounded flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{ background: form.type === key ? 'rgba(201,166,107,0.2)' : 'rgba(255,255,255,0.05)' }}>
                    {cfg.symbol}
                  </span>
                  <span className="text-xs truncate">{cfg.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Footprint (sq ft)</label>
              <input
                value={form.footprint_sqft}
                onChange={e => setForm(f => ({ ...f, footprint_sqft: e.target.value }))}
                placeholder="1200"
                type="number"
                className="w-full rounded-lg px-3 py-2.5 text-sm outline-none"
                style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', color: 'var(--text)' }}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Build Phase</label>
              <select
                value={form.phase}
                onChange={e => setForm(f => ({ ...f, phase: e.target.value }))}
                className="w-full rounded-lg px-3 py-2.5 text-xs outline-none"
                style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', color: 'var(--text)' }}
              >
                {['phase1', 'phase2', 'phase3', 'phase4'].map(p => (
                  <option key={p} value={p}>{p.replace('phase', 'Phase ')}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Description</label>
            <textarea
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Purpose and design notes..."
              rows={2}
              className="w-full rounded-lg px-3 py-2.5 text-sm outline-none resize-none"
              style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', color: 'var(--text)' }}
            />
          </div>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onCancel} className="flex-1 py-2.5 rounded-lg text-sm transition-all" style={{ border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>Cancel</button>
            <button data-testid="save-structure-btn" type="submit" className="flex-1 py-2.5 rounded-lg text-sm font-medium" style={{ background: 'var(--accent-gold)', color: '#1C1B1A' }}>
              Place Structure
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
