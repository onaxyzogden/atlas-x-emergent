export const ZONE_CONFIG = {
  habitation: { color: '#8C7A6B', label: 'Habitation Core', description: 'Main dwelling cluster and family home' },
  food_forest: { color: '#6B8E6B', label: 'Food Forest', description: 'Multi-layer edible forest garden' },
  livestock: { color: '#C9A66B', label: 'Livestock / Pasture', description: 'Rotational grazing and animal systems' },
  prayer: { color: '#7B6B9B', label: 'Prayer & Contemplation', description: 'Quiet zone for reflection and worship' },
  water: { color: '#4B7F81', label: 'Water Retention', description: 'Ponds, swales, and hydrology features' },
  community: { color: '#9B7B4E', label: 'Community Commons', description: 'Gathering, events, and hospitality' },
  forest: { color: '#3D5E3D', label: 'Forest Regeneration', description: 'Woodland restoration and timber' },
  educational: { color: '#6B5E9B', label: 'Educational Zone', description: 'Demonstration and learning spaces' },
  service: { color: '#6B6B6B', label: 'Service & Maintenance', description: 'Infrastructure and support areas' },
  guest: { color: '#C49B6B', label: 'Guest / Retreat', description: 'Accommodation and hospitality zones' },
};

export const STRUCTURE_CONFIG = {
  dwelling: { label: 'Dwelling', symbol: 'H' },
  barn: { label: 'Barn / Storage', symbol: 'B' },
  prayer_space: { label: 'Prayer Space', symbol: 'P' },
  bathhouse: { label: 'Bathhouse', symbol: 'W' },
  classroom: { label: 'Classroom / Hall', symbol: 'C' },
  greenhouse: { label: 'Greenhouse', symbol: 'G' },
  storage: { label: 'Storage', symbol: 'S' },
  lookout: { label: 'Lookout / Tower', symbol: 'L' },
  water_feature: { label: 'Water Feature', symbol: '~' },
  workshop: { label: 'Workshop', symbol: 'X' },
};

export const PHASE_COLORS = {
  phase1: '#C9A66B',
  phase2: '#6B8E6B',
  phase3: '#4B7F81',
  phase4: '#7B6B9B',
};

export const MAP_STYLES = {
  satellite: { id: 'satellite', label: 'Satellite', url: 'mapbox://styles/mapbox/satellite-streets-v12' },
  topo: { id: 'topo', label: 'Terrain', url: 'mapbox://styles/mapbox/outdoors-v12' },
  dark: { id: 'dark', label: 'Dark', url: 'mapbox://styles/mapbox/dark-v11' },
};

export const CATEGORY_ICONS = {
  water: 'Droplet',
  livestock: 'PawPrint',
  spiritual: 'Sunrise',
  agroforestry: 'TreePine',
  community: 'Users',
  infrastructure: 'Wrench',
  ecology: 'Leaf',
};
