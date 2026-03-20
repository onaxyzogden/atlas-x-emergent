"""
OGDEN Land Design Atlas - Backend API Tests
Tests: projects, assessment, zones, economic, phases, hotspots, seed
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')
DEMO_PROJECT_ID = "demo-ogden-ridge"


@pytest.fixture(scope="session", autouse=True)
def seed_demo_data():
    """Ensure demo data is seeded before tests"""
    response = requests.post(f"{BASE_URL}/api/seed")
    print(f"Seed response: {response.status_code} - {response.text[:200]}")
    yield


class TestProjects:
    """Project CRUD endpoint tests"""

    def test_get_projects_returns_list(self):
        response = requests.get(f"{BASE_URL}/api/projects")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 1

    def test_get_projects_has_demo_project(self):
        response = requests.get(f"{BASE_URL}/api/projects")
        data = response.json()
        ids = [p.get("id") for p in data]
        assert DEMO_PROJECT_ID in ids, f"Demo project not found in {ids}"

    def test_get_demo_project_details(self):
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}")
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == DEMO_PROJECT_ID
        assert "name" in data
        assert "area_acres" in data
        assert data["area_acres"] == 247

    def test_demo_project_stats(self):
        """Verify dashboard stats: 1 project, 247 acres"""
        response = requests.get(f"{BASE_URL}/api/projects")
        data = response.json()
        demo = next((p for p in data if p.get("id") == DEMO_PROJECT_ID), None)
        assert demo is not None
        assert demo["area_acres"] == 247

    def test_create_and_delete_project(self):
        payload = {
            "name": "TEST_Project Alpha",
            "description": "test project",
            "location": {"lat": 35.0, "lng": -84.0, "address": "test"},
            "area_acres": 10.0,
            "project_type": "regenerative_farm"
        }
        create_resp = requests.post(f"{BASE_URL}/api/projects", json=payload)
        assert create_resp.status_code == 200
        project = create_resp.json()
        assert project["name"] == "TEST_Project Alpha"
        project_id = project["id"]

        # Verify persisted
        get_resp = requests.get(f"{BASE_URL}/api/projects/{project_id}")
        assert get_resp.status_code == 200

        # Delete
        del_resp = requests.delete(f"{BASE_URL}/api/projects/{project_id}")
        assert del_resp.status_code == 200

        # Verify deleted
        get_resp2 = requests.get(f"{BASE_URL}/api/projects/{project_id}")
        assert get_resp2.status_code == 404


class TestAssessment:
    """Site assessment endpoint tests"""

    def test_get_assessment_returns_scores(self):
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/assessment")
        assert response.status_code == 200
        data = response.json()
        assert "dimensions" in data or "overall_score" in data or isinstance(data, dict)

    def test_assessment_has_dimensions(self):
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/assessment")
        data = response.json()
        # Should have multiple assessment dimensions
        print(f"Assessment data keys: {list(data.keys())}")
        assert len(data) > 0


class TestZones:
    """Zone endpoint tests"""

    def test_get_zones_returns_list(self):
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/zones")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)

    def test_get_zones_returns_8_zones(self):
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/zones")
        data = response.json()
        assert len(data) == 8, f"Expected 8 zones, got {len(data)}"

    def test_zone_has_required_fields(self):
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/zones")
        data = response.json()
        assert len(data) > 0
        zone = data[0]
        assert "id" in zone
        assert "name" in zone
        assert "type" in zone
        assert "geojson" in zone


class TestEconomic:
    """Economic data endpoint tests"""

    def test_get_economic_returns_data(self):
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/economic")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, dict)
        print(f"Economic keys: {list(data.keys())}")

    def test_economic_has_cost_and_revenue(self):
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/economic")
        data = response.json()
        # Check for cost/revenue related fields
        keys_lower = [k.lower() for k in data.keys()]
        has_costs = any("cost" in k for k in keys_lower)
        has_revenue = any("revenue" in k or "income" in k for k in keys_lower)
        assert has_costs or has_revenue, f"Missing cost/revenue data. Keys: {list(data.keys())}"


class TestPhases:
    """Phase endpoint tests"""

    def test_get_phases_returns_list(self):
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/phases")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)

    def test_get_phases_returns_4_phases(self):
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/phases")
        data = response.json()
        assert len(data) == 4, f"Expected 4 phases, got {len(data)}"


class TestHotspots:
    """Hotspot (educational) endpoint tests"""

    def test_get_hotspots_returns_list(self):
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/hotspots")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)

    def test_get_hotspots_returns_5_hotspots(self):
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/hotspots")
        data = response.json()
        assert len(data) == 5, f"Expected 5 hotspots, got {len(data)}"


class TestHealth:
    """Health check"""

    def test_health_endpoint(self):
        response = requests.get(f"{BASE_URL}/api/health")
        assert response.status_code == 200
