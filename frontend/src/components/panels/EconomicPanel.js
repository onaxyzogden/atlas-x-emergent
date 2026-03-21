import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { Loader2, TrendingUp, TrendingDown } from 'lucide-react';
import { api } from '../../lib/api';

const CATEGORY_COLORS = {
  Infrastructure: '#4B7F81', Structures: '#8C7A6B', Agricultural: '#6B8E6B',
  Water: '#4B7F81', Retreat: '#C9A66B', Community: '#9B7B4E',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="px-3 py-2 rounded-lg text-xs" style={{ background: 'var(--bg-paper)', border: '1px solid var(--border)', color: 'var(--text)' }}>
      <p className="font-medium mb-1">Year {label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name === 'cumulative' ? 'Net: ' : p.name + ': '}
          ${Math.abs(p.value).toLocaleString()}
          {p.value < 0 ? ' loss' : ' gain'}
        </p>
      ))}
    </div>
  );
};

export default function EconomicPanel({ project }) {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!project?.id) return;
    api.economic.get(project.id).then(setPlan).catch(console.error).finally(() => setLoading(false));
  }, [project?.id]);

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 size={20} className="animate-spin" style={{ color: 'var(--accent-gold)' }} /></div>;
  if (!plan) return null;

  const costByCategory = Object.entries(
    plan.costs.reduce((acc, c) => { acc[c.category] = (acc[c.category] || 0) + c.low; return acc; }, {})
  ).map(([name, value]) => ({ name, value }));

  return (
    <div className="p-5">
      <h2 className="font-cinzel text-xs tracking-widest uppercase mb-5" style={{ color: 'var(--accent-gold)', letterSpacing: '0.15em' }}>Economic Planning</h2>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-2.5 mb-5">
        <div className="p-3 rounded-xl" style={{ background: 'rgba(191,107,89,0.08)', border: '1px solid rgba(191,107,89,0.2)' }}>
          <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Total Investment</p>
          <p className="text-base font-light" style={{ color: '#BF6B59', fontFamily: 'Cormorant Garamond, serif' }}>
            ${Math.round(plan.total_investment_low / 1000)}K–${Math.round(plan.total_investment_high / 1000)}K
          </p>
        </div>
        <div className="p-3 rounded-xl" style={{ background: 'rgba(107,142,107,0.08)', border: '1px solid rgba(107,142,107,0.2)' }}>
          <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Break-Even</p>
          <p className="text-base font-light" style={{ color: '#6B8E6B', fontFamily: 'Cormorant Garamond, serif' }}>
            Year {plan.break_even_year}
          </p>
        </div>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-1 mb-5 p-1 rounded-lg" style={{ background: 'rgba(255,255,255,0.04)' }}>
        {['overview', 'costs', 'revenue'].map(tab => (
          <button
            key={tab}
            data-testid={`econ-tab-${tab}`}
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

      {activeTab === 'overview' && (
        <div className="space-y-5">
          {/* Cashflow chart */}
          <div>
            <p className="text-xs mb-3 tracking-widest uppercase" style={{ color: 'var(--text-muted)', letterSpacing: '0.12em' }}>Cumulative Cashflow (10yr)</p>
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={plan.cashflow_chart} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="cashGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C9A66B" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#C9A66B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="year" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickFormatter={v => `Y${v}`} />
                <YAxis tick={{ fontSize: 9, fill: 'var(--text-muted)' }} tickFormatter={v => `${v >= 0 ? '' : '-'}$${Math.abs(v / 1000)}K`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="cumulative" stroke="#C9A66B" strokeWidth={2} fill="url(#cashGrad)" name="cumulative" dot={{ r: 3, fill: '#C9A66B' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Cost by category */}
          <div>
            <p className="text-xs mb-3 tracking-widest uppercase" style={{ color: 'var(--text-muted)', letterSpacing: '0.12em' }}>Investment by Category</p>
            <ResponsiveContainer width="100%" height={120}>
              <BarChart data={costByCategory} layout="vertical" margin={{ top: 0, right: 0, bottom: 0, left: 50 }}>
                <XAxis type="number" tick={{ fontSize: 9, fill: 'var(--text-muted)' }} tickFormatter={v => `$${v / 1000}K`} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} width={50} />
                <Tooltip formatter={(v) => [`$${v.toLocaleString()}`, 'Estimate']} contentStyle={{ background: 'var(--bg-paper)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text)', fontSize: 11 }} />
                <Bar dataKey="value" radius={[0, 3, 3, 0]}>
                  {costByCategory.map((entry, i) => (
                    <Cell key={i} fill={CATEGORY_COLORS[entry.name] || '#8C7A6B'} fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 'costs' && (
        <div className="space-y-2">
          {plan.costs.map(cost => (
            <div key={cost.id} className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
              <div className="flex items-start justify-between gap-2 mb-1">
                <p className="text-xs font-medium" style={{ color: 'var(--text)' }}>{cost.item}</p>
                <p className="text-xs font-medium flex-shrink-0" style={{ color: '#BF6B59' }}>
                  ${Math.round(cost.low / 1000)}K–${Math.round(cost.high / 1000)}K
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'rgba(201,166,107,0.1)', color: 'var(--accent-gold)' }}>
                  {cost.phase?.replace('phase', 'Phase ')}
                </span>
                <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: `${cost.confidence === 'high' ? 'rgba(107,142,107' : cost.confidence === 'medium' ? 'rgba(201,166,107' : 'rgba(191,107,89'},0.1)`, color: cost.confidence === 'high' ? '#6B8E6B' : cost.confidence === 'medium' ? '#C9A66B' : '#BF6B59' }}>
                  {cost.confidence} confidence
                </span>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{cost.category}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'revenue' && (
        <div className="space-y-2">
          {plan.revenue.map(rev => (
            <div key={rev.id} className="p-3 rounded-xl" style={{ background: 'rgba(107,142,107,0.05)', border: '1px solid rgba(107,142,107,0.15)' }}>
              <div className="flex items-start justify-between gap-2 mb-1">
                <p className="text-xs font-medium" style={{ color: 'var(--text)' }}>{rev.stream}</p>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs font-medium" style={{ color: '#6B8E6B' }}>
                    ${Math.round(rev.annual / 1000)}K–${Math.round(rev.high / 1000)}K/yr
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'rgba(107,142,107,0.1)', color: '#6B8E6B' }}>
                  From Year {rev.start_year}
                </span>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{rev.confidence} confidence</span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>{rev.notes}</p>
            </div>
          ))}
          <div className="mt-3 p-3 rounded-xl" style={{ background: 'rgba(201,166,107,0.06)', border: '1px solid rgba(201,166,107,0.15)' }}>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              <strong style={{ color: 'var(--accent-gold)' }}>Note:</strong> Revenue projections are estimates based on comparable operations. Local market conditions, permitting, and management skill will significantly impact actual results.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
