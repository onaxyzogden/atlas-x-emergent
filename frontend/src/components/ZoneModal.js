import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { ZONE_CONFIG, PHASE_COLORS } from '../lib/constants';

export default function ZoneModal({ onSave, onCancel }) {
  const [form, setForm] = useState({
    name: '',
    type: 'habitation',
    description: '',
    phase: 'phase1',
  });

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name) return;
    const cfg = ZONE_CONFIG[form.type];
    onSave({ ...form, color: cfg.color });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}>
      <div className="w-full max-w-md rounded-2xl overflow-hidden animate-fade-in" style={{ background: 'var(--bg-paper)', border: '1px solid var(--border)' }}>
        <div className="px-6 py-5" style={{ borderBottom: '1px solid var(--border)' }}>
          <h3 className="font-cinzel text-sm tracking-wider" style={{ color: 'var(--text)', letterSpacing: '0.15em' }}>NAME THIS ZONE</h3>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Define the type and purpose of this area</p>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Zone Name *</label>
            <input
              data-testid="zone-name-input"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g. North Pasture, Kitchen Garden"
              autoFocus
              required
              className="w-full rounded-lg px-3 py-2.5 text-sm outline-none"
              style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', color: 'var(--text)' }}
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Zone Type</label>
            <div className="grid grid-cols-2 gap-1.5">
              {Object.entries(ZONE_CONFIG).map(([key, cfg]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, type: key }))}
                  className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-left transition-all"
                  style={{
                    background: form.type === key ? `${cfg.color}20` : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${form.type === key ? cfg.color + '60' : 'var(--border)'}`,
                    color: form.type === key ? cfg.color : 'var(--text-muted)',
                  }}
                >
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: cfg.color }} />
                  <span className="text-xs truncate">{cfg.label}</span>
                  {form.type === key && <Check size={9} className="ml-auto flex-shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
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
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Phase Color</label>
              <div className="h-10 rounded-lg px-3 flex items-center" style={{ background: `${ZONE_CONFIG[form.type].color}20`, border: `1px solid ${ZONE_CONFIG[form.type].color}40` }}>
                <div className="w-3 h-3 rounded-full mr-2" style={{ background: ZONE_CONFIG[form.type].color }} />
                <span className="text-xs" style={{ color: ZONE_CONFIG[form.type].color }}>{ZONE_CONFIG[form.type].label}</span>
              </div>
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
            <button data-testid="save-zone-btn" type="submit" className="flex-1 py-2.5 rounded-lg text-sm font-medium" style={{ background: 'var(--accent-gold)', color: '#1C1B1A' }}>
              Save Zone
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
