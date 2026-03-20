from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage
from ontario_data_service import fetch_all_ontario_data

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ─────────────────────────────────────────────
# MODELS
# ─────────────────────────────────────────────

class ProjectLocation(BaseModel):
    lat: float
    lng: float
    address: Optional[str] = ""

class ProjectCreate(BaseModel):
    name: str
    description: Optional[str] = ""
    location: ProjectLocation
    boundary: Optional[Dict] = None
    area_acres: Optional[float] = None
    project_type: str = "regenerative_farm"
    owner_notes: Optional[str] = ""
    climate_zone: Optional[str] = ""
    bioregion: Optional[str] = ""

class Project(BaseModel):
    id: str
    name: str
    description: Optional[str] = ""
    location: ProjectLocation
    boundary: Optional[Dict] = None
    area_acres: Optional[float] = None
    project_type: str
    owner_notes: Optional[str] = ""
    climate_zone: Optional[str] = ""
    bioregion: Optional[str] = ""
    phase: str = "planning"
    is_demo: Optional[bool] = False
    thumbnail: Optional[str] = None
    created_at: str
    updated_at: str

class ZoneCreate(BaseModel):
    project_id: str
    name: str
    type: str
    color: str = "#6B8E6B"
    geojson: Dict
    description: Optional[str] = ""
    phase: str = "phase1"
    area_sqm: Optional[float] = None

class Zone(BaseModel):
    id: str
    project_id: str
    name: str
    type: str
    color: str
    geojson: Dict
    description: Optional[str] = ""
    phase: str
    area_sqm: Optional[float] = None
    created_at: str

class StructureCreate(BaseModel):
    project_id: str
    name: str
    type: str
    position: Dict
    rotation: float = 0
    footprint_sqft: Optional[float] = None
    description: Optional[str] = ""
    phase: str = "phase1"

class Structure(BaseModel):
    id: str
    project_id: str
    name: str
    type: str
    position: Dict
    rotation: float
    footprint_sqft: Optional[float] = None
    description: Optional[str] = ""
    phase: str
    created_at: str

class ChatRequest(BaseModel):
    session_id: str
    project_id: str
    message: str

class EconomicPlanUpdate(BaseModel):
    costs: Optional[List[Dict]] = None
    revenue: Optional[List[Dict]] = None

class PhaseUpdate(BaseModel):
    phases: List[Dict]

# ─────────────────────────────────────────────
# PROJECT ROUTES
# ─────────────────────────────────────────────

@api_router.get("/projects", response_model=List[Project])
async def get_projects():
    projects = await db.projects.find({}, {"_id": 0}).to_list(100)
    return projects

@api_router.post("/projects", response_model=Project)
async def create_project(data: ProjectCreate):
    now = datetime.now(timezone.utc).isoformat()
    project = {
        "id": str(uuid.uuid4()),
        "name": data.name,
        "description": data.description or "",
        "location": data.location.model_dump(),
        "boundary": data.boundary,
        "area_acres": data.area_acres,
        "project_type": data.project_type,
        "owner_notes": data.owner_notes or "",
        "climate_zone": data.climate_zone or "",
        "bioregion": data.bioregion or "",
        "phase": "planning",
        "is_demo": False,
        "thumbnail": None,
        "created_at": now,
        "updated_at": now,
    }
    await db.projects.insert_one(project)
    project.pop("_id", None)
    return project

@api_router.get("/projects/{project_id}", response_model=Project)
async def get_project(project_id: str):
    project = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not project:
        raise HTTPException(404, "Project not found")
    return project

@api_router.put("/projects/{project_id}")
async def update_project(project_id: str, data: Dict):
    now = datetime.now(timezone.utc).isoformat()
    data["updated_at"] = now
    data.pop("id", None)
    await db.projects.update_one({"id": project_id}, {"$set": data})
    project = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not project:
        raise HTTPException(404, "Project not found")
    return project

@api_router.delete("/projects/{project_id}")
async def delete_project(project_id: str):
    await db.projects.delete_one({"id": project_id})
    await db.zones.delete_many({"project_id": project_id})
    await db.structures.delete_many({"project_id": project_id})
    await db.assessments.delete_many({"project_id": project_id})
    return {"status": "deleted"}

# ─────────────────────────────────────────────
# ZONE ROUTES
# ─────────────────────────────────────────────

@api_router.get("/projects/{project_id}/zones")
async def get_zones(project_id: str):
    zones = await db.zones.find({"project_id": project_id}, {"_id": 0}).to_list(200)
    return zones

@api_router.post("/projects/{project_id}/zones")
async def create_zone(project_id: str, data: ZoneCreate):
    now = datetime.now(timezone.utc).isoformat()
    zone = {
        "id": str(uuid.uuid4()),
        "project_id": project_id,
        "name": data.name,
        "type": data.type,
        "color": data.color,
        "geojson": data.geojson,
        "description": data.description or "",
        "phase": data.phase,
        "area_sqm": data.area_sqm,
        "created_at": now,
    }
    await db.zones.insert_one(zone)
    zone.pop("_id", None)
    return zone

@api_router.put("/zones/{zone_id}")
async def update_zone(zone_id: str, data: Dict):
    data.pop("id", None)
    await db.zones.update_one({"id": zone_id}, {"$set": data})
    zone = await db.zones.find_one({"id": zone_id}, {"_id": 0})
    if not zone:
        raise HTTPException(404, "Zone not found")
    return zone

@api_router.delete("/zones/{zone_id}")
async def delete_zone(zone_id: str):
    await db.zones.delete_one({"id": zone_id})
    return {"status": "deleted"}

# ─────────────────────────────────────────────
# STRUCTURE ROUTES
# ─────────────────────────────────────────────

@api_router.get("/projects/{project_id}/structures")
async def get_structures(project_id: str):
    structures = await db.structures.find({"project_id": project_id}, {"_id": 0}).to_list(200)
    return structures

@api_router.post("/projects/{project_id}/structures")
async def create_structure(project_id: str, data: StructureCreate):
    now = datetime.now(timezone.utc).isoformat()
    structure = {
        "id": str(uuid.uuid4()),
        "project_id": project_id,
        "name": data.name,
        "type": data.type,
        "position": data.position,
        "rotation": data.rotation,
        "footprint_sqft": data.footprint_sqft,
        "description": data.description or "",
        "phase": data.phase,
        "created_at": now,
    }
    await db.structures.insert_one(structure)
    structure.pop("_id", None)
    return structure

@api_router.put("/structures/{struct_id}")
async def update_structure(struct_id: str, data: Dict):
    data.pop("id", None)
    await db.structures.update_one({"id": struct_id}, {"$set": data})
    structure = await db.structures.find_one({"id": struct_id}, {"_id": 0})
    if not structure:
        raise HTTPException(404, "Structure not found")
    return structure

@api_router.delete("/structures/{struct_id}")
async def delete_structure(struct_id: str):
    await db.structures.delete_one({"id": struct_id})
    return {"status": "deleted"}

# ─────────────────────────────────────────────
# ASSESSMENT
# ─────────────────────────────────────────────

@api_router.get("/projects/{project_id}/assessment")
async def get_assessment(project_id: str):
    cached = await db.assessments.find_one({"project_id": project_id}, {"_id": 0})
    if cached:
        return cached

    project = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not project:
        raise HTTPException(404, "Project not found")

    zones = await db.zones.find({"project_id": project_id}, {"_id": 0}).to_list(100)

    assessment = {
        "project_id": project_id,
        "overall_score": 78,
        "data_completeness": 65,
        "site_summary": f"The {project['name']} property is a {project.get('area_acres', 200)}-acre parcel situated within the Conservation Halton watershed in Halton Hills, Ontario. The land features gently rolling drumlin topography — characteristic of the Halton Uplands — with remnant Carolinian forest edges, tile-drained agricultural fields, and a seasonal tributary to Sixteen Mile Creek. Soils are primarily Brookston clay loam (CSCS Capability Class 2–3) with high organic matter recovery potential. Conservation Halton holds regulatory authority over all floodplain, wetland, and watercourse buffers on the property.",
        "what_land_wants": "This land bears the marks of intensive cash cropping — compacted soils, tile drains pushing water away rather than into the land, hedgerows long removed. It wants to slow water down, rebuild biological activity in the soil, and reestablish the forest–field–water mosaic that once defined this Carolinian landscape. The existing tile drainage is an asset in reverse: redirected and controlled through water control structures, it becomes a precision water management tool. The land is asking to breathe again.",
        "main_opportunities": [
            "Strong local food economy — Halton–Peel farm gate, agri-tourism, and farmers market networks well-established",
            "Conservation Halton stewardship partnerships: cost-share programs for tree planting, wetland restoration, and riparian buffers",
            "OMAFRA Environmental Farm Plan (EFP) + Growing Forward 3 funding for beneficial management practices",
            "Tile drainage in-place: adapt with control structures for subsurface wetland creation and water retention",
            "Carolinian forest fringe restoration aligns with Ontario's 30×30 and Greenbelt priorities — grant-eligible"
        ],
        "main_risks": [
            "Conservation Halton permit required for ANY work within Regulated Area — engage early, timeline 3–6 months",
            "Tile drainage disruption is a major hydrological intervention — independent drainage study required before action",
            "Dog-strangling vine (DSV), common buckthorn, and Norway maple dominate disturbed edges — multi-year removal program",
            "Ontario Nutrient Management Act applies if livestock planned at commercial scale — compliance plan required",
            "Bobolink and meadowlark nesting habitat (Species at Risk Act Ontario) may restrict pasture disturbance May–Aug"
        ],
        "scores": [
            {
                "dimension": "water_resilience",
                "label": "Water Resilience",
                "score": 76,
                "tier": "Good",
                "icon": "Droplet",
                "color": "#4B7F81",
                "notes": "875mm/yr well-distributed rainfall (ECCC normals). OHN tributary present. Tile drainage in-place is a water management asset when controlled. Low drought risk.",
                "opportunities": ["Tile drain control structures for subsurface water retention", "Keyline swale network on drumlin contours", "Roof catchment + cistern for seasonal storage"],
                "risks": ["Conservation Halton Regulated Area buffer along OHN tributary", "Spring saturated soils delay early-season fieldwork", "Tile drainage disruption requires drainage study"]
            },
            {
                "dimension": "agricultural_suitability",
                "label": "Agricultural Suitability",
                "score": 80,
                "tier": "Good",
                "icon": "Sprout",
                "color": "#6B8E6B",
                "notes": "Brookston clay loam (CSCS Class 2–3), 155-day growing season. Strong local food market access. Shorter season than southern Ontario average but manageable.",
                "opportunities": ["Apple, pear, plum, and cold-hardy nut orchards well-suited", "Market garden with high tunnel season extension", "Silvopasture on drumlin slopes with sugar maple + grazing"],
                "risks": ["Late spring frost in low-lying drumlins (frost pockets to May 10)", "Brookston clay drains poorly — tile management critical before orchard establishment", "Shorter season (155 days) limits warm-season crops without tunnels"]
            },
            {
                "dimension": "regenerative_potential",
                "label": "Regenerative Potential",
                "score": 88,
                "tier": "Exceptional",
                "icon": "TreePine",
                "color": "#5E8B5E",
                "notes": "Intensively cropped land with strong recovery trajectory. Existing Carolinian forest fragments are succession anchors. Ontario carbon market emerging.",
                "opportunities": ["Carbon sequestration via Carolinian reforestation (2–5 tonnes C/ha/yr)", "Biodiversity corridor connecting forest fragments aligns with Greenbelt strategy", "Soil organic matter recovery with compost + cover crops over 3–5 years"],
                "risks": ["DSV, buckthorn, and Norway maple in all disturbed edges — multi-year control required", "Compacted subsoil from tillage history needs deep-rooted cover crops first", "Tile drainage removal changes local hydrology — monitor carefully"]
            },
            {
                "dimension": "buildability",
                "label": "Buildability",
                "score": 62,
                "tier": "Moderate",
                "icon": "Building2",
                "color": "#8C7A6B",
                "notes": "Conservation Halton Regulated Area significantly constrains placement near watercourse. Ontario Building Code (OBC) applies to all structures. Greenbelt Plan may restrict severance.",
                "opportunities": ["Upland drumlin plateau clear of Regulated Area — strong habitation core site", "Rural Residential/Agricultural zoning allows farm dwelling + agri-tourism", "Geo-exchange (ground-source heat pump) ideal given clay soils — energy-efficient"],
                "risks": ["Conservation Halton permit required for any work in Regulated Area (near tributary)", "Greenbelt Plan and Niagara Escarpment constraints may limit severance or new roads", "Ontario Building Code requires engineered septic for clayey soils — higher cost"]
            },
            {
                "dimension": "habitat_sensitivity",
                "label": "Habitat Sensitivity",
                "score": 79,
                "tier": "Good",
                "icon": "Bird",
                "color": "#7B9B6B",
                "notes": "Carolinian forest fringe hosts Species at Risk (SAR). Bobolink and Eastern meadowlark nesting in open pasture. OHN tributary is regulated watercourse.",
                "opportunities": ["Carolinian forest restoration eligible for Conservation Halton stewardship funding", "Pollinator meadow in former cropland — aligned with Ontario Pollinator Health Action Plan", "Amphibian pond creation in wet low area — high biodiversity value"],
                "risks": ["Bobolink / meadowlark nesting (SAR Act Ontario) — no ground disturbance May 1–Aug 31 in pasture", "30m watercourse buffer (Conservation Halton) limits some zone placement", "Snapping turtle and Blanding's turtle possible near OHN tributary — buffer and monitoring required"]
            },
            {
                "dimension": "economic_viability",
                "label": "Economic Viability",
                "score": 74,
                "tier": "Good",
                "icon": "TrendingUp",
                "color": "#C9A66B",
                "notes": "Proximity to GTA (1hr) = premium agri-tourism market. Ontario farm gate and CSA culture strong. OMAFRA programs reduce input costs. 4–5 year path to sustainability.",
                "opportunities": ["GTA proximity: premium farm-to-table, retreat, and educational market", "Ontario Culinary Tourism Alliance and agri-tourism funding available", "OMAFRA EFP and Growing Forward 3 cost-share reduces infrastructure costs"],
                "risks": ["Higher land acquisition cost vs rural Ontario average", "Ontario's strict zoning on agri-tourism accommodation (site plan approval required)", "Labour costs higher in Halton Region — factor into operating budget"]
            }
        ],
        "data_layers": {
            "elevation": {
                "min": 280, "max": 358, "unit": "m asl",
                "source": "NRCan HRDEM / Ontario Provincial DEM (PDEM)",
                "authority": "Natural Resources Canada + Land Information Ontario (LIO)",
                "access": "open.canada.ca/data | geohub.lio.gov.on.ca",
                "confidence": "High"
            },
            "rainfall": {
                "annual_avg": 875, "unit": "mm/year",
                "source": "Environment and Climate Change Canada (ECCC) Normals 1991–2020",
                "authority": "ECCC — climate.weather.gc.ca",
                "confidence": "High"
            },
            "soil_type": {
                "primary": "Brookston Clay Loam", "secondary": "Beverly Sandy Loam",
                "capability_class": "2–3 (CSCS)",
                "source": "OMAFRA Soil Surveys / CanSIS",
                "authority": "Ontario Ministry of Agriculture, Food & Rural Affairs + Canadian Soil Information Service (Agriculture & Agri-Food Canada)",
                "access": "omafra.gov.on.ca | sis.agr.gc.ca",
                "confidence": "High"
            },
            "slope": {
                "avg": 6.2, "max": 18.4, "unit": "%",
                "source": "Derived from NRCan HRDEM (1m LiDAR)",
                "confidence": "High"
            },
            "frost_free_days": {
                "avg": 155, "last_frost": "May 10", "first_frost": "Oct 13",
                "source": "ECCC Canadian Climate Normals 1991–2020",
                "authority": "Environment and Climate Change Canada",
                "confidence": "High"
            },
            "tree_cover": {
                "pct": 22,
                "source": "Ontario Land Cover Compilation (MNRF)",
                "authority": "Ontario Ministry of Natural Resources & Forestry",
                "confidence": "Medium"
            },
            "wetland_presence": {
                "flag": True, "area_acres": 3.8,
                "source": "Ontario Wetland Evaluation System (OWES) / LIO",
                "authority": "Ontario MNRF — geohub.lio.gov.on.ca",
                "confidence": "Medium"
            },
            "floodplain": {
                "flag": True,
                "zone": "Regulatory Floodplain (MNRF / Conservation Halton)",
                "area_acres": 6.2,
                "source": "Conservation Halton Floodplain Mapping",
                "authority": "Conservation Halton — Regulatory Authority under Conservation Authorities Act (Ontario)",
                "access": "conservation-halton.ca | MNRF Flood Vulnerable Areas",
                "confidence": "High"
            },
            "hydrology": {
                "watercourses": True,
                "network": "Sixteen Mile Creek sub-watershed (seasonal tributary on-property)",
                "source": "Ontario Hydro Network (OHN)",
                "authority": "Ontario MNRF / Land Information Ontario",
                "access": "geohub.lio.gov.on.ca — OHN Watercourse layer",
                "regulated_buffer": "30m minimum setback (Conservation Halton)",
                "confidence": "High"
            }
        },
        "zone_count": len(zones),
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }

    await db.assessments.insert_one({**assessment})
    return assessment

@api_router.delete("/projects/{project_id}/assessment")
async def refresh_assessment(project_id: str):
    await db.assessments.delete_one({"project_id": project_id})
    return {"status": "cleared"}

# ─────────────────────────────────────────────
# LIVE ONTARIO DATA
# ─────────────────────────────────────────────

@api_router.get("/projects/{project_id}/live-data")
async def get_live_ontario_data(project_id: str):
    """Fetch live data from Ontario government APIs"""
    project = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not project:
        raise HTTPException(404, "Project not found")
    
    lat = project.get("location", {}).get("lat")
    lng = project.get("location", {}).get("lng")
    
    if not lat or not lng:
        raise HTTPException(400, "Project has no location coordinates")
    
    # Check cache first (cache for 24 hours)
    cached = await db.live_data_cache.find_one(
        {"project_id": project_id}, {"_id": 0}
    )
    if cached:
        from datetime import datetime, timezone, timedelta
        fetched_at = cached.get("fetched_at")
        if fetched_at:
            try:
                fetch_time = datetime.fromisoformat(fetched_at.replace("Z", "+00:00"))
                if datetime.now(timezone.utc) - fetch_time < timedelta(hours=24):
                    return cached
            except:
                pass
    
    # Fetch fresh data
    live_data = await fetch_all_ontario_data(lat, lng)
    live_data["project_id"] = project_id
    
    # Cache the result
    await db.live_data_cache.delete_one({"project_id": project_id})
    await db.live_data_cache.insert_one({**live_data})
    
    return live_data

@api_router.post("/projects/{project_id}/live-data/refresh")
async def refresh_live_data(project_id: str):
    """Force refresh live data from Ontario APIs"""
    await db.live_data_cache.delete_one({"project_id": project_id})
    return await get_live_ontario_data(project_id)

# ─────────────────────────────────────────────
# ECONOMIC PLANNING
# ─────────────────────────────────────────────

def default_economic_plan(project_id: str):
    return {
        "project_id": project_id,
        "total_investment_low": 525000,
        "total_investment_high": 843000,
        "break_even_year": 4,
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "costs": [
            {"id": "c1", "category": "Infrastructure", "item": "Well & Water System", "low": 45000, "high": 65000, "phase": "phase1", "confidence": "medium", "notes": "Well drilling, pump, pressure tank, distribution piping"},
            {"id": "c2", "category": "Infrastructure", "item": "Road & Site Access", "low": 25000, "high": 45000, "phase": "phase1", "confidence": "medium", "notes": "Gravel road improvement, drainage culverts, bridge"},
            {"id": "c3", "category": "Infrastructure", "item": "Off-Grid Solar System", "low": 38000, "high": 58000, "phase": "phase1", "confidence": "medium", "notes": "15kW array, battery storage, inverter, wiring"},
            {"id": "c4", "category": "Infrastructure", "item": "Septic System", "low": 18000, "high": 32000, "phase": "phase1", "confidence": "low", "notes": "Conventional or composting depending on soil perc test"},
            {"id": "c5", "category": "Structures", "item": "Main Dwelling (Cabin)", "low": 85000, "high": 135000, "phase": "phase1", "confidence": "medium", "notes": "1,200 sq ft timber frame, passive solar, south-facing"},
            {"id": "c6", "category": "Agricultural", "item": "Fencing & Paddocks", "low": 18000, "high": 28000, "phase": "phase2", "confidence": "high", "notes": "4-strand hi-tensile, 8 rotational paddocks, water points"},
            {"id": "c7", "category": "Agricultural", "item": "Orchard Establishment", "low": 12000, "high": 22000, "phase": "phase2", "confidence": "medium", "notes": "200 trees (apples, pears, chestnuts, persimmons), deer protection"},
            {"id": "c8", "category": "Agricultural", "item": "Market Garden Setup", "low": 15000, "high": 25000, "phase": "phase2", "confidence": "medium", "notes": "Beds, drip irrigation, cold storage, season extension"},
            {"id": "c9", "category": "Agricultural", "item": "Livestock Purchase", "low": 20000, "high": 35000, "phase": "phase2", "confidence": "medium", "notes": "Starting herd: 10 cattle, 20 sheep, 100 laying hens"},
            {"id": "c10", "category": "Water", "item": "Keyline Pond & Swale Network", "low": 22000, "high": 38000, "phase": "phase2", "confidence": "medium", "notes": "1-acre keyline pond, swale network, overflow spillway"},
            {"id": "c11", "category": "Retreat", "item": "Guest Cabins (4 units)", "low": 160000, "high": 260000, "phase": "phase3", "confidence": "low", "notes": "Off-grid glamping or timber frame, 400 sq ft each"},
            {"id": "c12", "category": "Community", "item": "Prayer Pavilion", "low": 45000, "high": 75000, "phase": "phase3", "confidence": "low", "notes": "Open-sided cedar structure, living roof, contemplative garden"},
            {"id": "c13", "category": "Community", "item": "Community Hall & Classroom", "low": 80000, "high": 130000, "phase": "phase3", "confidence": "low", "notes": "Multi-use: gathering, education, events, 1,800 sq ft"},
        ],
        "revenue": [
            {"id": "r1", "stream": "CSA & Farm Sales", "annual": 18000, "high": 28000, "start_year": 2, "confidence": "medium", "notes": "20–30 CSA shares, farmers market, direct farm sales"},
            {"id": "r2", "stream": "Retreat & Hospitality", "annual": 55000, "high": 95000, "start_year": 3, "confidence": "medium", "notes": "4 guest cabins @ $150–$250/night, 60–80% occupancy"},
            {"id": "r3", "stream": "Educational Programs", "annual": 12000, "high": 22000, "start_year": 3, "confidence": "medium", "notes": "Permaculture design courses, farm tours, seasonal workshops"},
            {"id": "r4", "stream": "Events & Gatherings", "annual": 15000, "high": 30000, "start_year": 4, "confidence": "low", "notes": "Community retreats, small weddings, faith gatherings"},
            {"id": "r5", "stream": "Grants & Stewardship", "annual": 8000, "high": 20000, "start_year": 2, "confidence": "low", "notes": "OMAFRA EFP, Growing Forward 3, Conservation Halton stewardship programs"},
        ],
        "cashflow_chart": [
            {"year": 0, "costs": -265000, "revenue": 0, "cumulative": -265000},
            {"year": 1, "costs": -85000, "revenue": 5000, "cumulative": -345000},
            {"year": 2, "costs": -95000, "revenue": 26000, "cumulative": -414000},
            {"year": 3, "costs": -285000, "revenue": 90000, "cumulative": -609000},
            {"year": 4, "costs": -50000, "revenue": 108000, "cumulative": -551000},
            {"year": 5, "costs": -30000, "revenue": 125000, "cumulative": -456000},
            {"year": 6, "costs": -25000, "revenue": 145000, "cumulative": -336000},
            {"year": 7, "costs": -20000, "revenue": 165000, "cumulative": -191000},
            {"year": 8, "costs": -18000, "revenue": 170000, "cumulative": -39000},
            {"year": 9, "costs": -15000, "revenue": 175000, "cumulative": 121000},
        ]
    }

@api_router.get("/projects/{project_id}/economic")
async def get_economic(project_id: str):
    plan = await db.economic_plans.find_one({"project_id": project_id}, {"_id": 0})
    if not plan:
        return default_economic_plan(project_id)
    return plan

@api_router.put("/projects/{project_id}/economic")
async def update_economic(project_id: str, data: EconomicPlanUpdate):
    existing = await db.economic_plans.find_one({"project_id": project_id}, {"_id": 0})
    plan = existing if existing else default_economic_plan(project_id)
    if data.costs is not None:
        plan["costs"] = data.costs
    if data.revenue is not None:
        plan["revenue"] = data.revenue
    plan["updated_at"] = datetime.now(timezone.utc).isoformat()
    plan.pop("_id", None)
    await db.economic_plans.replace_one({"project_id": project_id}, plan, upsert=True)
    result = await db.economic_plans.find_one({"project_id": project_id}, {"_id": 0})
    return result

# ─────────────────────────────────────────────
# PHASES / TIMELINE
# ─────────────────────────────────────────────

def default_phases(project_id: str):
    return [
        {
            "id": "ph1", "project_id": project_id,
            "name": "Site Intelligence", "label": "Year 0–1",
            "year_start": 0, "year_end": 1, "color": "#C9A66B",
            "description": "Establish presence, secure water, build core infrastructure. The foundation from which all else grows.",
            "focus": "Infrastructure & Habitation",
            "key_features": ["Well drilling & water system", "Road grading & access", "Off-grid solar installation", "Main cabin construction", "Initial soil amendment & cover crops", "Emergency fencing"],
            "cost_estimate": 211000, "status": "in_progress",
            "zone_focus": ["habitation", "service"]
        },
        {
            "id": "ph2", "project_id": project_id,
            "name": "Design Atlas", "label": "Year 1–3",
            "year_start": 1, "year_end": 3, "color": "#6B8E6B",
            "description": "Establish productive systems — food, water, livestock — generating sustenance and early revenue.",
            "focus": "Agricultural Systems",
            "key_features": ["Keyline pond & swale network", "8-paddock rotational grazing", "Orchard planting (200 trees)", "Market garden with irrigation", "Livestock acquisition", "Forest edge reforestation"],
            "cost_estimate": 65000, "status": "planned",
            "zone_focus": ["food_forest", "livestock", "water"]
        },
        {
            "id": "ph3", "project_id": project_id,
            "name": "Collaboration & Community", "label": "Year 3–5",
            "year_start": 3, "year_end": 5, "color": "#4B7F81",
            "description": "Open the land to guests, seekers, and community. Build the hospitality and educational infrastructure.",
            "focus": "Retreat & Community",
            "key_features": ["4 guest cabins", "Prayer pavilion & contemplation garden", "Community hall & classroom", "Educational farm trail", "Event lawn & fire circle", "Guest-safe livestock buffers"],
            "cost_estimate": 285000, "status": "planned",
            "zone_focus": ["prayer", "community", "guest", "educational"]
        },
        {
            "id": "ph4", "project_id": project_id,
            "name": "Full Vision", "label": "Year 5+",
            "year_start": 5, "year_end": 10, "color": "#8C7A6B",
            "description": "The mature expression — a living sanctuary for land, spirit, family, and community.",
            "focus": "Maturity & Expansion",
            "key_features": ["Expanded retreat (8+ units)", "Men's cohort facilities", "Mature food forest canopy", "Carbon monitoring program", "Atlas template publication", "Advanced water system maturity"],
            "cost_estimate": 0, "status": "planned",
            "zone_focus": ["forest", "expansion"]
        }
    ]

@api_router.get("/projects/{project_id}/phases")
async def get_phases(project_id: str):
    phases = await db.phases.find({"project_id": project_id}, {"_id": 0}).to_list(20)
    if not phases:
        return default_phases(project_id)
    return phases

@api_router.put("/projects/{project_id}/phases")
async def update_phases(project_id: str, data: PhaseUpdate):
    await db.phases.delete_many({"project_id": project_id})
    for phase in data.phases:
        phase["project_id"] = project_id
        await db.phases.insert_one(phase)
    phases = await db.phases.find({"project_id": project_id}, {"_id": 0}).to_list(20)
    return phases

# ─────────────────────────────────────────────
# AI CHAT
# ─────────────────────────────────────────────

@api_router.post("/ai/chat")
async def ai_chat(data: ChatRequest):
    project = await db.projects.find_one({"id": data.project_id}, {"_id": 0})
    if not project:
        raise HTTPException(404, "Project not found")

    zones = await db.zones.find({"project_id": data.project_id}, {"_id": 0}).to_list(50)
    zone_summary = ", ".join([f"{z['name']} ({z['type']})" for z in zones]) if zones else "No zones defined yet"

    assessment = await db.assessments.find_one({"project_id": data.project_id}, {"_id": 0})
    assessment_summary = ""
    if assessment:
        scores = assessment.get("scores", [])
        assessment_summary = " | ".join([f"{s['label']}: {s['score']}/100" for s in scores])

    # Get conversation history for context
    prev_messages = await db.chat_messages.find(
        {"session_id": data.session_id, "project_id": data.project_id},
        {"_id": 0}
    ).sort("created_at", 1).to_list(20)

    history_text = ""
    if prev_messages:
        history_text = "\n\nConversation history:\n"
        for msg in prev_messages[-10:]:
            role = "User" if msg["role"] == "user" else "Atlas"
            history_text += f"{role}: {msg['content'][:300]}\n"

    system_message = f"""You are the OGDEN Atlas AI — a thoughtful, knowledgeable land design companion for the OGDEN project. You are expert in regenerative agriculture, permaculture design, Islamic land ethics (khalifah/stewardship, amanah), water systems design, agroforestry, rotational livestock management, and sustainable land economics.

You embody the OGDEN ethos: stewardship over extraction, contemplative design, honesty about uncertainty, and building systems that serve family, community, and spirit.

Current Project:
- Name: {project['name']}
- Type: {project.get('project_type', 'regenerative farm')}
- Area: {project.get('area_acres', 'unknown')} acres
- Location: {project.get('location', {}).get('address', 'Halton Hills, Ontario')}
- Description: {project.get('description', '')}
- Zones: {zone_summary}
- Assessment: {assessment_summary if assessment_summary else 'Not yet computed'}
{history_text}

Guidelines:
1. Explain reasoning and cite knowledge sources (permaculture principles, books, practices)
2. Express uncertainty — use "may", "typically", "recommend verifying locally"
3. Flag when a site visit is needed for complex decisions
4. Connect recommendations to purpose and meaning, not just function
5. Offer 2–3 concrete next actions when relevant
6. Be warm but concise — respect the user's time
7. You are NOT a licensed engineer or attorney — recommend professional consultation for structural/legal decisions"""

    # Save user message
    user_msg_doc = {
        "id": str(uuid.uuid4()),
        "session_id": data.session_id,
        "project_id": data.project_id,
        "role": "user",
        "content": data.message,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.chat_messages.insert_one(user_msg_doc)

    try:
        api_key = os.environ.get("EMERGENT_LLM_KEY", "")
        chat = LlmChat(
            api_key=api_key,
            session_id=data.session_id,
            system_message=system_message
        ).with_model("anthropic", "claude-sonnet-4-5-20250929")

        user_message = UserMessage(text=data.message)
        response = await chat.send_message(user_message)
    except Exception as e:
        logger.error(f"AI chat error: {e}")
        response = "I'm having trouble connecting right now. Please try again in a moment."

    # Save assistant response
    assistant_msg = {
        "id": str(uuid.uuid4()),
        "session_id": data.session_id,
        "project_id": data.project_id,
        "role": "assistant",
        "content": response,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.chat_messages.insert_one(assistant_msg)

    return {
        "id": assistant_msg["id"],
        "role": "assistant",
        "content": response,
        "session_id": data.session_id
    }

@api_router.get("/ai/history/{session_id}")
async def get_chat_history(session_id: str):
    messages = await db.chat_messages.find(
        {"session_id": session_id},
        {"_id": 0}
    ).sort("created_at", 1).to_list(100)
    return messages

# ─────────────────────────────────────────────
# EDUCATIONAL HOTSPOTS
# ─────────────────────────────────────────────

@api_router.get("/projects/{project_id}/hotspots")
async def get_hotspots(project_id: str):
    hotspots = await db.hotspots.find({"project_id": project_id}, {"_id": 0}).to_list(100)
    return hotspots

@api_router.post("/projects/{project_id}/hotspots")
async def create_hotspot(project_id: str, data: Dict):
    data.pop("_id", None)
    hotspot = {
        "id": str(uuid.uuid4()),
        "project_id": project_id,
        **data,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.hotspots.insert_one(hotspot)
    hotspot.pop("_id", None)
    return hotspot

# ─────────────────────────────────────────────
# SEED DEMO DATA
# ─────────────────────────────────────────────

@api_router.post("/seed")
async def seed_demo():
    await db.projects.delete_many({"is_demo": True})
    await db.zones.delete_many({"is_demo": True})
    await db.structures.delete_many({"is_demo": True})
    await db.assessments.delete_many({"is_demo": True})
    await db.hotspots.delete_many({"is_demo": True})

    now = datetime.now(timezone.utc).isoformat()
    project_id = "demo-ogden-ridge"

    project = {
        "id": project_id,
        "name": "OGDEN Ridge — Halton Hills",
        "description": "A 247-acre regenerative land design project in Halton Hills, Ontario. Vision: family homestead, retreat center, and educational farm woven into a living sanctuary of land stewardship and spiritual presence within the Conservation Halton watershed.",
        "location": {"lat": 43.6500, "lng": -79.9500, "address": "Halton Hills, Ontario"},
        "boundary": {
            "type": "Polygon",
            "coordinates": [[
                [-79.9590, 43.6570],
                [-79.9445, 43.6585],
                [-79.9415, 43.6515],
                [-79.9440, 43.6435],
                [-79.9535, 43.6420],
                [-79.9595, 43.6460],
                [-79.9595, 43.6520],
                [-79.9590, 43.6570]
            ]]
        },
        "area_acres": 247,
        "project_type": "retreat_farm",
        "owner_notes": "The land should serve as a sanctuary — for family, for community, for healing, for learning. Every design decision must ask: does this honor the trust we've been given?",
        "climate_zone": "Dfb (humid continental)",
        "bioregion": "Halton Uplands, Carolinian Zone",
        "phase": "planning",
        "is_demo": True,
        "thumbnail": "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=800&q=80",
        "created_at": now,
        "updated_at": now,
    }
    await db.projects.insert_one(project)

    zones_data = [
        {
            "id": f"zone-{project_id}-1", "project_id": project_id, "is_demo": True,
            "name": "Habitation Core", "type": "habitation", "color": "#8C7A6B",
            "description": "Main dwelling cluster, infrastructure hub, family home. Sheltered NW bowl for microclimate protection — prevailing winds blocked, good south solar.",
            "phase": "phase1", "area_sqm": 20000,
            "geojson": {"type": "Feature", "geometry": {"type": "Polygon", "coordinates": [[[-79.9580, 43.6550], [-79.9545, 43.6550], [-79.9545, 43.6525], [-79.9580, 43.6525], [-79.9580, 43.6550]]]}, "properties": {"name": "Habitation Core", "type": "habitation"}},
            "created_at": now
        },
        {
            "id": f"zone-{project_id}-2", "project_id": project_id, "is_demo": True,
            "name": "Food Forest & Orchard", "type": "food_forest", "color": "#6B8E6B",
            "description": "Mixed food forest with orchard, berries, and herb layers. SE-facing slope for optimal sun exposure.",
            "phase": "phase2", "area_sqm": 121000,
            "geojson": {"type": "Feature", "geometry": {"type": "Polygon", "coordinates": [[[-79.9500, 43.6495], [-79.9445, 43.6515], [-79.9435, 43.6480], [-79.9450, 43.6450], [-79.9500, 43.6455], [-79.9500, 43.6495]]]}, "properties": {"name": "Food Forest", "type": "food_forest"}},
            "created_at": now
        },
        {
            "id": f"zone-{project_id}-3", "project_id": project_id, "is_demo": True,
            "name": "Rotational Pasture", "type": "livestock", "color": "#C9A66B",
            "description": "8-paddock rotational grazing system for cattle, sheep, and poultry. Silvopasture integration by Year 3.",
            "phase": "phase2", "area_sqm": 323000,
            "geojson": {"type": "Feature", "geometry": {"type": "Polygon", "coordinates": [[[-79.9575, 43.6465], [-79.9505, 43.6470], [-79.9450, 43.6455], [-79.9450, 43.6430], [-79.9540, 43.6420], [-79.9590, 43.6460], [-79.9575, 43.6465]]]}, "properties": {"name": "Rotational Pasture", "type": "livestock"}},
            "created_at": now
        },
        {
            "id": f"zone-{project_id}-4", "project_id": project_id, "is_demo": True,
            "name": "Water Retention Landscape", "type": "water", "color": "#4B7F81",
            "description": "Keyline pond, swale network, and seasonal wetland restoration. The hydrological heart of the property.",
            "phase": "phase2", "area_sqm": 81000,
            "geojson": {"type": "Feature", "geometry": {"type": "Polygon", "coordinates": [[[-79.9560, 43.6515], [-79.9505, 43.6515], [-79.9500, 43.6492], [-79.9545, 43.6488], [-79.9565, 43.6498], [-79.9560, 43.6515]]]}, "properties": {"name": "Water Retention", "type": "water"}},
            "created_at": now
        },
        {
            "id": f"zone-{project_id}-5", "project_id": project_id, "is_demo": True,
            "name": "Prayer & Contemplation", "type": "prayer", "color": "#7B6B9B",
            "description": "Hilltop prayer pavilion with sunrise views east. Quiet garden for dhikr, reflection, and witnessing signs of the Creator.",
            "phase": "phase3", "area_sqm": 8000,
            "geojson": {"type": "Feature", "geometry": {"type": "Polygon", "coordinates": [[[-79.9460, 43.6570], [-79.9430, 43.6570], [-79.9425, 43.6550], [-79.9455, 43.6548], [-79.9460, 43.6570]]]}, "properties": {"name": "Prayer & Contemplation", "type": "prayer"}},
            "created_at": now
        },
        {
            "id": f"zone-{project_id}-6", "project_id": project_id, "is_demo": True,
            "name": "Forest Regeneration", "type": "forest", "color": "#3D5E3D",
            "description": "Western forest corridor for biodiversity, timber, carbon sequestration. Managed succession from degraded pasture to mixed hardwood.",
            "phase": "phase2", "area_sqm": 242000,
            "geojson": {"type": "Feature", "geometry": {"type": "Polygon", "coordinates": [[[-79.9595, 43.6530], [-79.9580, 43.6525], [-79.9580, 43.6500], [-79.9595, 43.6495], [-79.9598, 43.6515], [-79.9595, 43.6530]]]}, "properties": {"name": "Forest Regeneration", "type": "forest"}},
            "created_at": now
        },
        {
            "id": f"zone-{project_id}-7", "project_id": project_id, "is_demo": True,
            "name": "Community Commons", "type": "community", "color": "#9B7B4E",
            "description": "Gathering space, event lawn, fire circle, community hall. Where land's hospitality is expressed in built form.",
            "phase": "phase3", "area_sqm": 40000,
            "geojson": {"type": "Feature", "geometry": {"type": "Polygon", "coordinates": [[[-79.9545, 43.6560], [-79.9500, 43.6565], [-79.9495, 43.6540], [-79.9540, 43.6535], [-79.9545, 43.6560]]]}, "properties": {"name": "Community Commons", "type": "community"}},
            "created_at": now
        },
        {
            "id": f"zone-{project_id}-8", "project_id": project_id, "is_demo": True,
            "name": "Educational Farm", "type": "educational", "color": "#6B5E9B",
            "description": "Demonstration plots, interpretive trails, outdoor classroom. Learning through doing — connecting visitors to regenerative principles.",
            "phase": "phase3", "area_sqm": 32000,
            "geojson": {"type": "Feature", "geometry": {"type": "Polygon", "coordinates": [[[-79.9500, 43.6540], [-79.9460, 43.6545], [-79.9455, 43.6520], [-79.9498, 43.6515], [-79.9500, 43.6540]]]}, "properties": {"name": "Educational Farm", "type": "educational"}},
            "created_at": now
        }
    ]
    for zone in zones_data:
        await db.zones.insert_one(zone)

    structures_data = [
        {"id": f"struct-{project_id}-1", "project_id": project_id, "is_demo": True,
         "name": "Main Dwelling", "type": "dwelling", "position": {"lat": 43.6537, "lng": -79.9562},
         "rotation": 15, "footprint_sqft": 1200, "phase": "phase1",
         "description": "Primary family home. Timber frame, south-facing passive solar. 1,200 sq ft.", "created_at": now},
        {"id": f"struct-{project_id}-2", "project_id": project_id, "is_demo": True,
         "name": "Prayer Pavilion", "type": "prayer_space", "position": {"lat": 43.6558, "lng": -79.9442},
         "rotation": 0, "footprint_sqft": 400, "phase": "phase3",
         "description": "Open-sided cedar pavilion facing east. Living roof. Surrounded by contemplative garden.", "created_at": now},
        {"id": f"struct-{project_id}-3", "project_id": project_id, "is_demo": True,
         "name": "Livestock Barn", "type": "barn", "position": {"lat": 43.6448, "lng": -79.9528},
         "rotation": 0, "footprint_sqft": 2400, "phase": "phase2",
         "description": "Multi-use livestock barn, feed storage, equipment workshop.", "created_at": now},
        {"id": f"struct-{project_id}-4", "project_id": project_id, "is_demo": True,
         "name": "Community Hall", "type": "classroom", "position": {"lat": 43.6548, "lng": -79.9520},
         "rotation": 0, "footprint_sqft": 1800, "phase": "phase3",
         "description": "Multi-use gathering space, educational programs, community events. 1,800 sq ft.", "created_at": now},
        {"id": f"struct-{project_id}-5", "project_id": project_id, "is_demo": True,
         "name": "Keyline Pond", "type": "water_feature", "position": {"lat": 43.6500, "lng": -79.9532},
         "rotation": 0, "footprint_sqft": 8000, "phase": "phase2",
         "description": "1-acre keyline pond for livestock water, fire suppression, and wildlife habitat.", "created_at": now}
    ]
    for struct in structures_data:
        await db.structures.insert_one(struct)

    hotspots_data = [
        {
            "project_id": project_id, "is_demo": True,
            "title": "Keyline Water Design",
            "position": {"lat": 43.6500, "lng": -79.9532},
            "category": "water", "icon": "Droplet",
            "summary": "Keyline design harvests rainfall across the landscape by reading the natural water lines of the land.",
            "content": "The keyline is the contour point where a valley floor transitions to slope. By routing water slightly off-contour at this point, we spread water across the landscape rather than concentrating it in valleys. This recharges groundwater, reduces erosion, and dramatically improves drought resilience. A single well-placed 1-acre pond in this location captures an estimated 12–15 million gallons annually.",
            "why_here": "This low point is the natural collection area for the upper watershed. The elevation difference (28ft drop to valley) enables gravity-fed distribution to the livestock pastures and food forest without pumping.",
            "principle": "Catch and store energy"
        },
        {
            "project_id": project_id, "is_demo": True,
            "title": "Rotational Grazing System",
            "position": {"lat": 43.6448, "lng": -79.9515},
            "category": "livestock", "icon": "PawPrint",
            "summary": "Managed rotational grazing mimics wild herbivore movement patterns, regenerating grassland rather than degrading it.",
            "content": "By dividing the pasture into 8 paddocks and rotating livestock with 60–90 day recovery periods, we achieve 3–4x carrying capacity versus continuous grazing, while building topsoil through increased root turnover and organic matter deposition. Silvopasture integration in Year 3 will add shade, browse, and timber income.",
            "why_here": "The gently sloping southern pastures drain well, have strong grass recovery potential, and are positioned to allow daily management from the habitation core. Natural contours allow efficient paddock division with minimal fencing.",
            "principle": "Use and value renewable resources"
        },
        {
            "project_id": project_id, "is_demo": True,
            "title": "Prayer Pavilion — Signs of Creation",
            "position": {"lat": 43.6558, "lng": -79.9442},
            "category": "spiritual", "icon": "Sunrise",
            "summary": "A place designed not for productivity, but for presence — witnessing the signs of the Creator in land, water, and sky.",
            "content": "The pavilion is oriented east, offering a clear view of the sunrise over the ridge. The landscape here is intentionally natural — no productive zones, just native plantings, birdsong, and seasonal change. Islamic tradition calls us to see the signs (ayat) of Allah in creation. This space is designed to facilitate that witnessing. In the Quran: 'Indeed, in the creation of the heavens and the earth, and the alternation of night and day — are signs for those of understanding.' (3:190)",
            "why_here": "The NE hilltop provides the highest elevation with 180° unobstructed views. First light reaches here before anywhere on the property. In spring and autumn, migratory birds rest in the treeline below. The walk up from the habitation core takes 7 minutes — long enough to transition.",
            "principle": "Presence over productivity — witness before we build"
        },
        {
            "project_id": project_id, "is_demo": True,
            "title": "Food Forest Design",
            "position": {"lat": 43.6475, "lng": -79.9470},
            "category": "agroforestry", "icon": "TreePine",
            "summary": "A multi-layer food forest mimics the structure and abundance of natural forest while producing food, medicine, and habitat.",
            "content": "Seven functional layers: canopy trees (chestnuts, pecans), sub-canopy (persimmons, apples, pears), shrub (elderberry, currants, gooseberry), herbaceous (herbs, perennial vegetables), ground cover (strawberries, creeping thyme), vines (hardy kiwi, grapes), and rhizosphere (groundnuts, turmeric, garlic). Once established after Year 5, this system requires minimal inputs while yielding abundant diverse food and supporting high biodiversity.",
            "why_here": "The SE-facing slope provides ideal solar exposure throughout the year. Naturally slightly acidic soils suit chestnuts and blueberries. Proximity to the water zone ensures consistent moisture during establishment. Protected from deer pressure by the pasture fence on two sides.",
            "principle": "Design from pattern to detail"
        },
        {
            "project_id": project_id, "is_demo": True,
            "title": "Community Commons & Hospitality",
            "position": {"lat": 43.6548, "lng": -79.9520},
            "category": "community", "icon": "Users",
            "summary": "The heart of OGDEN's hospitality — where visitors, community, and family gather in the spirit of adab.",
            "content": "Islamic tradition of hospitality (adab) calls us to honor the guest as a trust from Allah. This commons is designed for that reception — a large gathering lawn, covered community hall, fire circle, and food garden where guests can connect with the land that feeds them. The design separates guest arrival from private family space while still creating a felt sense of welcome and belonging. Every gathering here is also an act of collective stewardship.",
            "why_here": "Centrally located, near the habitation core but distinct from private family space. The slight elevation provides views over the farm and landscape beyond. Sheltering trees on three sides create an intimate, protected feel while opening toward the south.",
            "principle": "Integrate rather than segregate"
        }
    ]
    for hotspot in hotspots_data:
        hotspot["id"] = str(uuid.uuid4())
        hotspot["created_at"] = now
        await db.hotspots.insert_one(hotspot)

    return {
        "status": "seeded",
        "project_id": project_id,
        "zones": len(zones_data),
        "structures": len(structures_data),
        "hotspots": len(hotspots_data)
    }

# ─────────────────────────────────────────────
# ROOT + HEALTH
# ─────────────────────────────────────────────

@api_router.get("/")
async def root():
    return {"message": "OGDEN Land Design Atlas API", "version": "2.0"}

@api_router.get("/health")
async def health():
    return {"status": "ok"}

app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
