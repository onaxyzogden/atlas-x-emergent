# OGDEN Land Design Atlas — PRD

## Overview
A full-stack land intelligence and design system for regenerative land planning, Islamic-adab-conscious stewardship, and community design. Built for the OGDEN property with **Ontario, Canada localized data sources**.

**Stack:** React + FastAPI + MongoDB | Mapbox GL JS | Claude Sonnet 4.5 AI | Recharts

---

## User Personas
- **Landowners/Stewards:** OGDEN family, future land purchasers
- **Design Partners:** Permaculture designers, landscape architects
- **Community Members:** Men's cohort, retreat guests, educators
- **Investors/Funders:** Reviewing viability and vision

---

## Core Requirements (Static)
1. Full-screen Mapbox satellite map with 3D terrain
2. Land use zone drawing with polygon tools
3. Structure placement on map
4. Automated site assessment with scores
5. AI-assisted design chat (Claude Sonnet 4.5)
6. Economic planning with cashflow projections
7. 4-phase timeline with zone filtering
8. Educational hotspot overlay system
9. Dark/light mode toggle
10. Demo data pre-seeded (OGDEN Ridge, Halton Hills, Ontario)
11. **Ontario-localized site intelligence data sources**

---

## Implemented (March 2026)

### Backend (FastAPI + MongoDB)
- Full CRUD: Projects, Zones, Structures
- Site Assessment engine (6 dimensions, computed + cached)
- Economic planning (costs, revenue, cashflow chart)
- 4-phase timeline system
- Educational hotspots CRUD
- Claude Sonnet 4.5 AI chat with project context injection
- Demo seed endpoint (POST /api/seed) — 8 zones, 5 structures, 5 hotspots
- 17/17 backend tests passing

### Frontend (React)
- **Dashboard:** Project grid, stats, create project modal, seed demo
- **AtlasView:** Full-screen Mapbox map with 3D terrain, sidebar nav
- **MapboxMap:** Satellite/terrain/dark styles, zone polygons, structure markers, hotspot markers, property boundary, MapboxDraw integration
- **SitePanel:** Overall score ring, 6 dimension scores with expand, opportunities/risks, data layers
- **DesignPanel:** Zone type selector, Draw Zone tool, Place Structure tool, zones/structures lists with delete
- **AIPanel:** Claude Sonnet 4.5 chat, quick prompts, session history
- **EconomicPanel:** Cashflow area chart, investment by category bar chart, costs table, revenue table (3 tabs)
- **TimelinePanel:** 4 phase cards, phase detail with features, map phase filter
- **EducationalPanel:** 5 hotspot cards with full detail view
- **LayersPanel:** Map style toggles (satellite/terrain/dark), overlay toggles
- **HydrologyPanel:** Water system data, intervention recommendations
- **Zone/Structure/Hotspot Modals:** Creation forms

### Mapbox Features
- Token: pk.eyJ1Ijoib2dkZW5hZyIsImEiOiJjbW1zcGU5YmoxMjJlMnlvajFoODcyeWQ4In0...
- Satellite streets v12 default + 3D terrain exaggeration 1.5x
- MapboxDraw for polygon zone creation
- Custom HTML markers for structures and hotspots

### Demo Data (OGDEN Ridge, Halton Hills, Ontario)
- Property: 247 acres, Halton Hills, Ontario (43.65°N, 79.95°W), 8 land use zones
- Zones: Habitation, Food Forest, Rotational Pasture, Water Retention, Prayer/Contemplation, Forest Regeneration, Community Commons, Educational Farm
- Structures: Main Dwelling, Prayer Pavilion, Livestock Barn, Community Hall, Keyline Pond
- Hotspots: Keyline Water Design, Rotational Grazing, Prayer Pavilion, Food Forest Design, Community Commons
- Assessment: 78/100 overall, 6 scored dimensions
- Economic: $525K–$843K investment, break-even Year 4, Ontario grants (OMAFRA EFP, Growing Forward 3)
- Phases: 4 phases over 10 years
- Bioregion: Halton Uplands, Carolinian Zone
- Climate: Dfb (humid continental)

### Ontario-Localized Data Sources (Completed March 2026)
| Data Layer | Ontario Source | US Source Replaced |
|------------|----------------|-------------------|
| Elevation | Ontario PDEM / NRCan HRDEM | USGS 3DEP |
| Soil Survey | OMAFRA Soil Surveys / CanSIS | USDA SSURGO |
| Hydrology | Ontario Hydro Network (OHN) | National Hydrography Dataset (NHD) |
| Floodplain | Conservation Authority Mapping | FEMA NFHL |
| Wetlands | OWES / MNRF | NWI |
| LiDAR | MNRF LIO | State Agency |
| Grants | OMAFRA EFP, Growing Forward 3, Conservation Halton | NRCS EQIP, USDA Beginning Farmer |

### Data Sources Panel (Completed March 2026)
Added an expandable "Data Sources & Attribution" section to the Site Intelligence panel with direct links to Ontario open data portals:
- Land Information Ontario (LIO) - geohub.lio.gov.on.ca
- Open Government Canada - open.canada.ca
- OMAFRA - ontario.ca/page/agriculture-and-food
- Conservation Ontario - conservationontario.ca
- Environment Canada (ECCC) - climate.weather.gc.ca

### Map & Design Tools Fixes (Completed March 2026)
Fixed issues with property boundary and structure placement:
- Map now automatically fits to property boundary on load (using Mapbox fitBounds)
- Property boundary line made more visible (width: 3, opacity: 0.9)
- Updated default map center from Tennessee to Ontario coordinates
- Fixed structure type state management - selected type in Design panel now pre-populates modal
- All 8 zones render with colored overlays
- Draw Zone and Place Structure buttons work correctly

### Live Ontario Data API Integration (Completed March 2026)
Integrated real-time data fetching from Ontario and Canadian government APIs:

**Backend APIs Connected:**
| Data Layer | API Source | Confidence |
|------------|------------|------------|
| Elevation | NRCan CDEM via Geogratis | High |
| Climate | ECCC Climate Normals 1991-2020 (regional) | High |
| Soil | CanSIS / AAFC Soils of Canada MapServer | Medium |
| Wetlands | Ontario LIO OWES | High |
| Hydrology | Ontario Hydro Network (OHN) via LIO | High |
| Conservation Authority | Coordinate-based identification | Medium |

**Features:**
- Background fetch on project load (non-blocking)
- 24-hour data caching to reduce API calls
- Manual refresh button for live updates
- Collapsible "Live Ontario Data" panel with LIVE badge
- Confidence indicators for each data layer
- Conservation Authority identification with watershed and buffer info

**Endpoints:**
- `GET /api/projects/{id}/live-data` - Fetch cached or fresh data
- `POST /api/projects/{id}/live-data/refresh` - Force refresh from APIs

---

## Prioritized Backlog

### P0 (Critical)
- None currently

### P1 (High Priority)
- Zone area calculation (display sqm/acres on save)
- Export/PDF report generation (site assessment + economic plan)
- Mapbox static map thumbnail in project cards (already implemented via API)

### P2 (Medium Priority)
- User authentication (multi-user access, project sharing)
- Mobile responsive layout for field use
- Live soil analysis data layer from OMAFRA/CanSIS API
- Carbon sequestration calculator
- Offline mode for field use

### Future / Backlog
- 3D structure visualization on map
- Integration with OMAFRA grant finder
- Template marketplace (share design patterns)
- Drone imagery upload and overlay
- Weather integration (ECCC growing degree days, frost alerts)
- Islamic prayer time integration for prayer zone orientation
- Multi-project comparison dashboard
- Shareable Public Atlas Link feature

---

## Environment
- Frontend: https://ogden-ontario.preview.emergentagent.com
- Backend: Port 8001 (internal), /api prefix for all routes
- Mapbox Token: Configured in frontend/.env as REACT_APP_MAPBOX_TOKEN
- AI Key: EMERGENT_LLM_KEY in backend/.env
