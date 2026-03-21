import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, MapPin, Layers, TreePine, Sun, Moon, Loader2, Trash2, Sprout } from 'lucide-react';
import { api } from '../lib/api';
import { useTheme } from '../App';

const PROJECT_TYPES = [
  { value: 'regenerative_farm', label: 'Regenerative Farm' },
  { value: 'retreat_farm', label: 'Retreat + Farm' },
  { value: 'homestead', label: 'Homestead' },
  { value: 'community_farm', label: 'Community Farm' },
  { value: 'conservation', label: 'Conservation Land' },
  { value: 'educational_farm', label: 'Educational Farm' },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', address: '', lat: '', lng: '', area_acres: '', project_type: 'regenerative_farm' });

  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    try {
      const data = await api.projects.list();
      setProjects(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function handleSeed() {
    setSeeding(true);
    try {
      await api.seed();
      await loadProjects();
    } catch (e) {
      console.error(e);
    } finally {
      setSeeding(false);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.name || !form.lat || !form.lng) return;
    setCreating(true);
    try {
      const project = await api.projects.create({
        name: form.name,
        description: form.description,
        location: { lat: parseFloat(form.lat), lng: parseFloat(form.lng), address: form.address },
        area_acres: form.area_acres ? parseFloat(form.area_acres) : null,
        project_type: form.project_type,
      });
      setProjects(p => [project, ...p]);
      setShowCreate(false);
      setForm({ name: '', description: '', address: '', lat: '', lng: '', area_acres: '', project_type: 'regenerative_farm' });
      navigate(`/project/${project.id}`);
    } catch (e) {
      console.error(e);
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id, e) {
    e.stopPropagation();
    if (!window.confirm('Delete this project?')) return;
    await api.projects.delete(id);
    setProjects(p => p.filter(pr => pr.id !== id));
  }

  const totalAcres = projects.reduce((s, p) => s + (p.area_acres || 0), 0);

  return (
    <div className="min-h-screen overflow-auto" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <header style={{ background: 'var(--panel-bg)', borderBottom: '1px solid var(--border)', backdropFilter: 'blur(20px)' }} className="sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(201,166,107,0.15)', border: '1px solid rgba(201,166,107,0.3)' }}>
              <Layers size={16} style={{ color: 'var(--accent-gold)' }} strokeWidth={1.5} />
            </div>
            <div>
              <h1 className="font-cinzel text-lg tracking-widest font-normal leading-none" style={{ color: 'var(--text)', letterSpacing: '0.15em' }}>OGDEN ATLAS</h1>
              <p className="text-xs tracking-widest uppercase mt-0.5" style={{ color: 'var(--text-muted)', letterSpacing: '0.12em' }}>Land Design Intelligence</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              data-testid="theme-toggle"
              onClick={toggleTheme}
              className="w-9 h-9 rounded-lg flex items-center justify-center transition-colors"
              style={{ background: 'var(--border)', color: 'var(--text-secondary)' }}
            >
              {theme === 'dark' ? <Sun size={15} strokeWidth={1.5} /> : <Moon size={15} strokeWidth={1.5} />}
            </button>
            {projects.length === 0 && (
              <button
                data-testid="seed-demo-btn"
                onClick={handleSeed}
                disabled={seeding}
                className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg transition-all"
                style={{ background: 'rgba(201,166,107,0.1)', border: '1px solid rgba(201,166,107,0.25)', color: 'var(--accent-gold)' }}
              >
                {seeding ? <Loader2 size={14} className="animate-spin" /> : <Sprout size={14} strokeWidth={1.5} />}
                Load Demo
              </button>
            )}
            <button
              data-testid="create-project-btn"
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg font-medium transition-all"
              style={{ background: 'var(--accent-gold)', color: '#1C1B1A' }}
            >
              <Plus size={14} strokeWidth={2} />
              New Project
            </button>
          </div>
        </div>
      </header>

      {/* Stats */}
      <div className="max-w-7xl mx-auto px-6 pt-8 pb-4">
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Projects', value: projects.length, unit: '' },
            { label: 'Total Acres', value: Math.round(totalAcres).toLocaleString(), unit: 'ac' },
            { label: 'Active Phases', value: projects.filter(p => p.phase === 'planning').length, unit: '' },
          ].map((stat, i) => (
            <div key={i} className="rounded-xl p-4" style={{ background: 'var(--bg-paper)', border: '1px solid var(--border)' }}>
              <div className="text-2xl font-light" style={{ color: 'var(--accent-gold)', fontFamily: 'Cormorant Garamond, serif' }}>
                {stat.value}<span className="text-base ml-1" style={{ color: 'var(--text-muted)' }}>{stat.unit}</span>
              </div>
              <div className="text-xs tracking-widest uppercase mt-1" style={{ color: 'var(--text-muted)', letterSpacing: '0.1em' }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Section header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-sm tracking-widest uppercase font-medium" style={{ color: 'var(--text-muted)', letterSpacing: '0.15em' }}>Land Projects</h2>
          {projects.length > 0 && (
            <button
              onClick={handleSeed}
              disabled={seeding}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all"
              style={{ color: 'var(--text-muted)', border: '1px solid var(--border)' }}
            >
              {seeding ? <Loader2 size={12} className="animate-spin" /> : <Sprout size={12} strokeWidth={1.5} />}
              Seed Demo
            </button>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={24} className="animate-spin" style={{ color: 'var(--accent-gold)' }} />
          </div>
        )}

        {/* Empty State */}
        {!loading && projects.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <TreePine size={48} strokeWidth={1} style={{ color: 'var(--text-muted)' }} className="mb-4" />
            <h3 className="text-xl mb-2 font-light" style={{ fontFamily: 'Cormorant Garamond, serif', color: 'var(--text)' }}>No projects yet</h3>
            <p className="text-sm max-w-sm mb-6" style={{ color: 'var(--text-muted)' }}>Begin by loading the OGDEN Ridge demo, or create a new land design project.</p>
            <div className="flex gap-3">
              <button
                data-testid="empty-seed-btn"
                onClick={handleSeed}
                disabled={seeding}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm transition-all"
                style={{ background: 'rgba(201,166,107,0.1)', border: '1px solid rgba(201,166,107,0.3)', color: 'var(--accent-gold)' }}
              >
                {seeding ? <Loader2 size={14} className="animate-spin" /> : <Sprout size={14} strokeWidth={1.5} />}
                Load Demo
              </button>
              <button
                onClick={() => setShowCreate(true)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium"
                style={{ background: 'var(--accent-gold)', color: '#1C1B1A' }}
              >
                <Plus size={14} strokeWidth={2} />
                New Project
              </button>
            </div>
          </div>
        )}

        {/* Project Grid */}
        {!loading && projects.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pb-12">
            {projects.map(project => (
              <ProjectCard
                key={project.id}
                project={project}
                onClick={() => navigate(`/project/${project.id}`)}
                onDelete={(e) => handleDelete(project.id, e)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}>
          <div className="w-full max-w-md rounded-2xl overflow-hidden animate-fade-in" style={{ background: 'var(--bg-paper)', border: '1px solid var(--border)' }}>
            <div className="px-6 py-5" style={{ borderBottom: '1px solid var(--border)' }}>
              <h3 className="font-cinzel text-base tracking-wider" style={{ color: 'var(--text)' }}>NEW LAND PROJECT</h3>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Begin a new design atlas for your land</p>
            </div>
            <form onSubmit={handleCreate} className="px-6 py-5 space-y-4">
              <Field label="Project Name *">
                <input
                  data-testid="project-name-input"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Cedar Ridge Farm"
                  required
                  className="w-full rounded-lg px-3 py-2.5 text-sm outline-none transition-all"
                  style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', color: 'var(--text)' }}
                />
              </Field>
              <Field label="Description">
                <textarea
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Brief description of the land and vision"
                  rows={2}
                  className="w-full rounded-lg px-3 py-2.5 text-sm outline-none resize-none"
                  style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', color: 'var(--text)' }}
                />
              </Field>
              <Field label="Location Address">
                <input
                  value={form.address}
                  onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                  placeholder="County, State"
                  className="w-full rounded-lg px-3 py-2.5 text-sm outline-none"
                  style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', color: 'var(--text)' }}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Latitude *">
                  <input
                    data-testid="project-lat-input"
                    value={form.lat}
                    onChange={e => setForm(f => ({ ...f, lat: e.target.value }))}
                    placeholder="35.65"
                    type="number"
                    step="any"
                    required
                    className="w-full rounded-lg px-3 py-2.5 text-sm outline-none"
                    style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', color: 'var(--text)' }}
                  />
                </Field>
                <Field label="Longitude *">
                  <input
                    data-testid="project-lng-input"
                    value={form.lng}
                    onChange={e => setForm(f => ({ ...f, lng: e.target.value }))}
                    placeholder="-87.15"
                    type="number"
                    step="any"
                    required
                    className="w-full rounded-lg px-3 py-2.5 text-sm outline-none"
                    style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', color: 'var(--text)' }}
                  />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Area (acres)">
                  <input
                    value={form.area_acres}
                    onChange={e => setForm(f => ({ ...f, area_acres: e.target.value }))}
                    placeholder="250"
                    type="number"
                    step="any"
                    className="w-full rounded-lg px-3 py-2.5 text-sm outline-none"
                    style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', color: 'var(--text)' }}
                  />
                </Field>
                <Field label="Project Type">
                  <select
                    value={form.project_type}
                    onChange={e => setForm(f => ({ ...f, project_type: e.target.value }))}
                    className="w-full rounded-lg px-3 py-2.5 text-sm outline-none"
                    style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', color: 'var(--text)' }}
                  >
                    {PROJECT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </Field>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="flex-1 py-2.5 rounded-lg text-sm transition-all"
                  style={{ border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
                >
                  Cancel
                </button>
                <button
                  data-testid="create-project-submit-btn"
                  type="submit"
                  disabled={creating}
                  className="flex-1 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                  style={{ background: 'var(--accent-gold)', color: '#1C1B1A' }}
                >
                  {creating ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-medium mb-1.5 tracking-wide" style={{ color: 'var(--text-muted)' }}>{label}</label>
      {children}
    </div>
  );
}

function ProjectCard({ project, onClick, onDelete }) {
  const typeLabel = PROJECT_TYPES.find(t => t.value === project.project_type)?.label || project.project_type;
  const thumbnailUrl = project.thumbnail || `https://api.mapbox.com/styles/v1/mapbox/satellite-streets-v12/static/${project.location.lng},${project.location.lat},13,0/400x200@2x?access_token=${process.env.REACT_APP_MAPBOX_TOKEN}`;

  return (
    <div
      data-testid={`project-card-${project.id}`}
      onClick={onClick}
      className="group rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-0.5"
      style={{ background: 'var(--bg-paper)', border: '1px solid var(--border)' }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(201,166,107,0.35)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
    >
      {/* Map thumbnail */}
      <div className="h-36 overflow-hidden relative">
        <img
          src={thumbnailUrl}
          alt={project.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=800&q=60'; }}
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(28,27,26,0.6) 0%, transparent 60%)' }} />
        {project.is_demo && (
          <span className="absolute top-3 left-3 text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(201,166,107,0.25)', border: '1px solid rgba(201,166,107,0.4)', color: '#C9A66B' }}>
            Demo
          </span>
        )}
        <span className="absolute bottom-3 right-3 text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(0,0,0,0.6)', color: 'rgba(255,255,255,0.7)' }}>
          {typeLabel}
        </span>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h3 className="text-base font-normal leading-snug" style={{ fontFamily: 'Cormorant Garamond, serif', color: 'var(--text)', fontSize: '16px' }}>
            {project.name}
          </h3>
          <button
            data-testid={`delete-project-${project.id}`}
            onClick={onDelete}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={e => e.currentTarget.style.color = '#BF6B59'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            <Trash2 size={13} strokeWidth={1.5} />
          </button>
        </div>

        {project.description && (
          <p className="text-xs mb-3 line-clamp-2 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {project.description}
          </p>
        )}

        <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
          {project.location.address && (
            <span className="flex items-center gap-1">
              <MapPin size={10} strokeWidth={1.5} />
              {project.location.address}
            </span>
          )}
          {project.area_acres && (
            <span className="flex items-center gap-1 ml-auto">
              <Layers size={10} strokeWidth={1.5} />
              {project.area_acres} ac
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
