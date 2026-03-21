import React, { useEffect, useRef, useState, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import MapboxDraw from '@mapbox/mapbox-gl-draw';
import 'mapbox-gl/dist/mapbox-gl.css';
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css';
import { ZONE_CONFIG, MAP_STYLES } from '../lib/constants';

mapboxgl.accessToken = process.env.REACT_APP_MAPBOX_TOKEN;

const STRUCTURE_SYMBOLS = {
  dwelling: 'H', barn: 'B', prayer_space: 'P', bathhouse: 'W',
  classroom: 'C', greenhouse: 'G', storage: 'S', lookout: 'L',
  water_feature: '~', workshop: 'X',
};

const STRUCTURE_COLORS = {
  dwelling: '#C9A66B', barn: '#8C7A6B', prayer_space: '#7B6B9B',
  classroom: '#4B7F81', water_feature: '#4B7F81', storage: '#6B6B6B',
  greenhouse: '#6B8E6B', lookout: '#C9A66B', workshop: '#8C7A6B',
};

export default function MapboxMap({
  project,
  zones = [],
  structures = [],
  hotspots = [],
  drawMode,
  mapStyle = 'satellite',
  showZones = true,
  showStructures = true,
  showHotspots = true,
  showBoundary = true,
  onZoneDrawn,
  onMapClick,
  onHotspotClick,
  activePhaseFilter = null,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const drawRef = useRef(null);
  const markersRef = useRef([]);
  const hotspotMarkersRef = useRef([]);
  const zoneLayersRef = useRef([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);

  // Initialize map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const center = project?.location ? [project.location.lng, project.location.lat] : [-79.95, 43.65];

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: MAP_STYLES[mapStyle]?.url || MAP_STYLES.satellite.url,
      center,
      zoom: 14,
      pitch: 40,
      bearing: -12,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    mapRef.current = map;

    map.addControl(new mapboxgl.NavigationControl({ visualizePitch: true }), 'top-right');
    map.addControl(new mapboxgl.ScaleControl({ unit: 'imperial' }), 'bottom-left');

    const draw = new MapboxDraw({
      displayControlsDefault: false,
      styles: [
        { id: 'gl-draw-polygon-fill', type: 'fill', filter: ['all', ['==', '$type', 'Polygon'], ['!=', 'mode', 'static']], paint: { 'fill-color': '#C9A66B', 'fill-opacity': 0.2 } },
        { id: 'gl-draw-polygon-stroke-active', type: 'line', filter: ['all', ['==', '$type', 'Polygon'], ['!=', 'mode', 'static']], paint: { 'line-color': '#C9A66B', 'line-width': 2.5, 'line-dasharray': [2, 1.5] } },
        { id: 'gl-draw-line', type: 'line', filter: ['all', ['==', '$type', 'LineString'], ['!=', 'mode', 'static']], paint: { 'line-color': '#C9A66B', 'line-width': 2 } },
        { id: 'gl-draw-vertex', type: 'circle', filter: ['all', ['==', 'meta', 'vertex'], ['==', '$type', 'Point']], paint: { 'circle-radius': 5, 'circle-color': '#C9A66B', 'circle-stroke-width': 1, 'circle-stroke-color': '#1C1B1A' } },
        { id: 'gl-draw-midpoint', type: 'circle', filter: ['all', ['==', '$type', 'Point'], ['==', 'meta', 'midpoint']], paint: { 'circle-radius': 3, 'circle-color': '#C9A66B' } },
      ],
    });
    drawRef.current = draw;
    map.addControl(draw);

    map.on('load', () => {
      // Add terrain DEM
      try {
        map.addSource('mapbox-dem', {
          type: 'raster-dem',
          url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
          tileSize: 512,
          maxzoom: 14,
        });
        map.setTerrain({ source: 'mapbox-dem', exaggeration: 1.5 });
        map.setFog({ range: [0.5, 10], color: 'rgba(28,27,26,0.8)', 'horizon-blend': 0.08 });
      } catch (e) {
        console.warn('Terrain setup:', e.message);
      }
      setMapLoaded(true);
      setIsLoaded(true);
    });

    map.on('draw.create', (e) => {
      if (onZoneDrawn && e.features?.length > 0) {
        onZoneDrawn(e.features[0]);
        draw.deleteAll();
      }
    });

    map.on('click', (e) => {
      if (onMapClick) {
        onMapClick({ lat: e.lngLat.lat, lng: e.lngLat.lng });
      }
    });

    return () => {
      markersRef.current.forEach(m => m.remove());
      hotspotMarkersRef.current.forEach(m => m.remove());
      markersRef.current = [];
      hotspotMarkersRef.current = [];
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update map style
  useEffect(() => {
    if (!mapRef.current || !mapLoaded) return;
    const styleUrl = MAP_STYLES[mapStyle]?.url || MAP_STYLES.satellite.url;
    mapRef.current.setStyle(styleUrl);
    mapRef.current.once('style.load', () => {
      const map = mapRef.current;
      if (!map) return;
      try {
        map.addSource('mapbox-dem', { type: 'raster-dem', url: 'mapbox://mapbox.mapbox-terrain-dem-v1', tileSize: 512, maxzoom: 14 });
        map.setTerrain({ source: 'mapbox-dem', exaggeration: 1.5 });
      } catch (e) {}
      zoneLayersRef.current = [];
      setIsLoaded(false);
      setTimeout(() => setIsLoaded(true), 100);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapStyle]);

  // Handle draw mode
  useEffect(() => {
    if (!drawRef.current || !isLoaded) return;
    try {
      if (drawMode === 'zone') {
        drawRef.current.changeMode('draw_polygon');
      } else {
        drawRef.current.changeMode('simple_select');
      }
    } catch (e) {}
  }, [drawMode, isLoaded]);

  // Render boundary and fit bounds
  const boundaryFittedRef = useRef(false);
  useEffect(() => {
    if (!mapRef.current || !isLoaded || !project?.boundary) return;
    const map = mapRef.current;
    const srcId = 'property-boundary';
    try {
      if (map.getLayer(`${srcId}-fill`)) map.removeLayer(`${srcId}-fill`);
      if (map.getLayer(`${srcId}-line`)) map.removeLayer(`${srcId}-line`);
      if (map.getSource(srcId)) map.removeSource(srcId);
      if (!showBoundary) return;
      
      map.addSource(srcId, { type: 'geojson', data: { type: 'Feature', geometry: project.boundary, properties: {} } });
      map.addLayer({ id: `${srcId}-fill`, type: 'fill', source: srcId, paint: { 'fill-color': '#C9A66B', 'fill-opacity': 0.08 } });
      map.addLayer({ id: `${srcId}-line`, type: 'line', source: srcId, paint: { 'line-color': '#C9A66B', 'line-width': 3, 'line-dasharray': [4, 2], 'line-opacity': 0.9 } });
      
      // Fit map to boundary on first load
      if (!boundaryFittedRef.current && project.boundary.coordinates?.[0]) {
        const coords = project.boundary.coordinates[0];
        const bounds = coords.reduce((b, coord) => b.extend(coord), new mapboxgl.LngLatBounds(coords[0], coords[0]));
        map.fitBounds(bounds, { padding: 80, pitch: 40, bearing: -12, duration: 1500 });
        boundaryFittedRef.current = true;
      }
    } catch (e) { console.warn('Boundary render:', e); }
  }, [isLoaded, project, showBoundary]);

  // Render zones
  useEffect(() => {
    if (!mapRef.current || !isLoaded) return;
    const map = mapRef.current;

    // Remove old zone layers
    zoneLayersRef.current.forEach(id => {
      try {
        if (map.getLayer(`${id}-fill`)) map.removeLayer(`${id}-fill`);
        if (map.getLayer(`${id}-line`)) map.removeLayer(`${id}-line`);
        if (map.getLayer(`${id}-label`)) map.removeLayer(`${id}-label`);
        if (map.getSource(id)) map.removeSource(id);
      } catch (e) {}
    });
    zoneLayersRef.current = [];

    if (!showZones) return;

    const filteredZones = activePhaseFilter ? zones.filter(z => z.phase === activePhaseFilter || !activePhaseFilter) : zones;

    filteredZones.forEach(zone => {
      const srcId = `zone-${zone.id}`;
      zoneLayersRef.current.push(srcId);
      try {
        map.addSource(srcId, { type: 'geojson', data: zone.geojson });
        map.addLayer({ id: `${srcId}-fill`, type: 'fill', source: srcId, paint: { 'fill-color': zone.color, 'fill-opacity': 0.28 } });
        map.addLayer({ id: `${srcId}-line`, type: 'line', source: srcId, paint: { 'line-color': zone.color, 'line-width': 2, 'line-opacity': 0.85 } });
      } catch (e) {}
    });
  }, [zones, isLoaded, showZones, activePhaseFilter]);

  // Render structure markers
  useEffect(() => {
    if (!mapRef.current || !isLoaded) return;
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];
    if (!showStructures) return;

    structures.forEach(struct => {
      const color = STRUCTURE_COLORS[struct.type] || '#C9A66B';
      const sym = STRUCTURE_SYMBOLS[struct.type] || '?';
      const el = document.createElement('div');
      el.className = 'structure-marker-el';
      el.innerHTML = `<div style="width:28px;height:28px;background:rgba(28,27,26,0.92);border:2px solid ${color};border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,0.5);font-family:Manrope,sans-serif;color:${color};transition:all 0.15s ease;">${sym}</div>`;

      const popup = new mapboxgl.Popup({ offset: 18, closeButton: true, maxWidth: '220px' }).setHTML(
        `<div style="padding:12px;background:var(--mapbox-popup-bg, #1E1D1C);color:var(--mapbox-popup-text, #E6E4E0);border-radius:6px;">
          <div style="font-family:'Cormorant Garamond',serif;font-size:15px;color:#C9A66B;margin-bottom:4px;">${struct.name}</div>
          <div style="font-size:12px;color:#A8A49D;line-height:1.5;">${struct.description || ''}</div>
          <div style="margin-top:6px;font-size:11px;color:#75716B;text-transform:capitalize;">${struct.type?.replace(/_/g, ' ')} · ${struct.phase}</div>
          ${struct.footprint_sqft ? `<div style="font-size:11px;color:#75716B;">${struct.footprint_sqft.toLocaleString()} sq ft</div>` : ''}
        </div>`
      );

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat([struct.position.lng, struct.position.lat])
        .setPopup(popup)
        .addTo(mapRef.current);
      markersRef.current.push(marker);
    });
  }, [structures, isLoaded, showStructures]);

  // Render hotspot markers
  useEffect(() => {
    if (!mapRef.current || !isLoaded) return;
    hotspotMarkersRef.current.forEach(m => m.remove());
    hotspotMarkersRef.current = [];
    if (!showHotspots) return;

    hotspots.forEach(hotspot => {
      const el = document.createElement('div');
      el.className = 'hotspot-marker';
      el.innerHTML = `<div style="width:22px;height:22px;background:#4B7F81;border:2px solid rgba(75,127,129,0.4);border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:11px;font-weight:700;color:white;font-family:Manrope,sans-serif;box-shadow:0 2px 8px rgba(75,127,129,0.4);">i</div>`;
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (onHotspotClick) onHotspotClick(hotspot);
      });

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat([hotspot.position.lng, hotspot.position.lat])
        .addTo(mapRef.current);
      hotspotMarkersRef.current.push(marker);
    });
  }, [hotspots, isLoaded, showHotspots, onHotspotClick]);

  return <div ref={containerRef} style={{ position: 'absolute', inset: 0 }} />;
}
