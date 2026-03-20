"""
OGDEN Land Design Atlas - Ontario Localization Tests
Tests: Ontario data sources, no US references, Ontario grants, Ontario location
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')
DEMO_PROJECT_ID = "demo-ogden-ridge"

# US data sources that should NOT appear
US_DATA_SOURCES = ["USGS", "SSURGO", "NHD", "FEMA", "USDA", "NRCS", "Tennessee"]

# Ontario data sources that SHOULD appear
ONTARIO_DATA_SOURCES = ["PDEM", "OMAFRA", "OHN", "Conservation", "CanSIS", "MNRF", "Ontario", "Halton"]


@pytest.fixture(scope="session", autouse=True)
def seed_demo_data():
    """Ensure demo data is seeded before tests"""
    response = requests.post(f"{BASE_URL}/api/seed")
    print(f"Seed response: {response.status_code}")
    yield


class TestDemoProjectOntarioLocation:
    """Verify demo project shows Ontario location"""

    def test_demo_project_name_contains_halton_hills(self):
        """Demo project should be named 'OGDEN Ridge — Halton Hills'"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}")
        assert response.status_code == 200
        data = response.json()
        assert "Halton Hills" in data["name"], f"Expected 'Halton Hills' in name, got: {data['name']}"

    def test_demo_project_location_is_ontario(self):
        """Demo project address should be in Ontario"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}")
        data = response.json()
        address = data["location"].get("address", "")
        assert "Ontario" in address, f"Expected 'Ontario' in address, got: {address}"

    def test_demo_project_coordinates_are_ontario(self):
        """Demo project coordinates should be around 43.65°N, 79.95°W (Halton Hills area)"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}")
        data = response.json()
        lat = data["location"]["lat"]
        lng = data["location"]["lng"]
        # Halton Hills is approximately 43.6°N, 79.9°W
        assert 43.5 <= lat <= 43.8, f"Latitude {lat} not in Ontario range (43.5-43.8)"
        assert -80.2 <= lng <= -79.7, f"Longitude {lng} not in Ontario range (-80.2 to -79.7)"

    def test_demo_project_bioregion_is_ontario(self):
        """Demo project bioregion should reference Ontario/Carolinian"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}")
        data = response.json()
        bioregion = data.get("bioregion", "")
        assert "Halton" in bioregion or "Carolinian" in bioregion, f"Expected Ontario bioregion, got: {bioregion}"


class TestAssessmentOntarioDataSources:
    """Verify assessment returns Ontario data sources"""

    def test_assessment_elevation_source_is_pdem(self):
        """Elevation source should be Ontario PDEM / NRCan HRDEM"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/assessment")
        assert response.status_code == 200
        data = response.json()
        elevation = data.get("data_layers", {}).get("elevation", {})
        source = elevation.get("source", "")
        assert "PDEM" in source or "NRCan" in source, f"Expected PDEM/NRCan in elevation source, got: {source}"

    def test_assessment_soil_source_is_omafra_cansis(self):
        """Soil source should be OMAFRA / CanSIS"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/assessment")
        data = response.json()
        soil = data.get("data_layers", {}).get("soil_type", {})
        source = soil.get("source", "")
        assert "OMAFRA" in source or "CanSIS" in source, f"Expected OMAFRA/CanSIS in soil source, got: {source}"

    def test_assessment_hydrology_source_is_ohn(self):
        """Hydrology source should be Ontario Hydro Network (OHN)"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/assessment")
        data = response.json()
        hydrology = data.get("data_layers", {}).get("hydrology", {})
        source = hydrology.get("source", "")
        assert "OHN" in source or "Ontario Hydro" in source, f"Expected OHN in hydrology source, got: {source}"

    def test_assessment_floodplain_source_is_conservation_authority(self):
        """Floodplain source should be Conservation Authority"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/assessment")
        data = response.json()
        floodplain = data.get("data_layers", {}).get("floodplain", {})
        source = floodplain.get("source", "")
        assert "Conservation" in source, f"Expected Conservation Authority in floodplain source, got: {source}"

    def test_assessment_wetland_source_is_owes(self):
        """Wetland source should be Ontario Wetland Evaluation System (OWES)"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/assessment")
        data = response.json()
        wetland = data.get("data_layers", {}).get("wetland_presence", {})
        source = wetland.get("source", "")
        assert "OWES" in source or "Ontario" in source, f"Expected OWES/Ontario in wetland source, got: {source}"


class TestNoUSDataSourceReferences:
    """Verify no US data source references remain"""

    def test_assessment_no_usgs_reference(self):
        """Assessment should not contain USGS reference"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/assessment")
        text = response.text
        assert "USGS" not in text, "Found USGS reference in assessment"

    def test_assessment_no_ssurgo_reference(self):
        """Assessment should not contain SSURGO reference"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/assessment")
        text = response.text
        assert "SSURGO" not in text, "Found SSURGO reference in assessment"

    def test_assessment_no_nhd_reference(self):
        """Assessment should not contain NHD reference"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/assessment")
        text = response.text
        assert "NHD" not in text, "Found NHD reference in assessment"

    def test_assessment_no_fema_reference(self):
        """Assessment should not contain FEMA reference"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/assessment")
        text = response.text
        assert "FEMA" not in text, "Found FEMA reference in assessment"

    def test_assessment_no_usda_reference(self):
        """Assessment should not contain USDA reference"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/assessment")
        text = response.text
        assert "USDA" not in text, "Found USDA reference in assessment"

    def test_assessment_no_nrcs_reference(self):
        """Assessment should not contain NRCS reference"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/assessment")
        text = response.text
        assert "NRCS" not in text, "Found NRCS reference in assessment"

    def test_assessment_no_tennessee_reference(self):
        """Assessment should not contain Tennessee reference"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/assessment")
        text = response.text
        assert "Tennessee" not in text, "Found Tennessee reference in assessment"


class TestEconomicPlanOntarioGrants:
    """Verify economic plan shows Ontario grants instead of US grants"""

    def test_economic_revenue_has_omafra_efp(self):
        """Economic revenue should mention OMAFRA EFP grant"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/economic")
        assert response.status_code == 200
        text = response.text
        assert "OMAFRA" in text or "EFP" in text, "Expected OMAFRA EFP in economic plan"

    def test_economic_revenue_has_growing_forward(self):
        """Economic revenue should mention Growing Forward 3 grant"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/economic")
        text = response.text
        assert "Growing Forward" in text, "Expected Growing Forward 3 in economic plan"

    def test_economic_no_usda_grants(self):
        """Economic plan should not mention USDA grants"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/economic")
        text = response.text
        assert "USDA" not in text, "Found USDA reference in economic plan"

    def test_economic_no_nrcs_grants(self):
        """Economic plan should not mention NRCS grants"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/economic")
        text = response.text
        assert "NRCS" not in text, "Found NRCS reference in economic plan"


class TestAssessmentOntarioOpportunitiesAndRisks:
    """Verify assessment opportunities and risks reference Ontario programs"""

    def test_main_opportunities_mention_ontario_programs(self):
        """Main opportunities should mention Ontario programs"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/assessment")
        data = response.json()
        opportunities = data.get("main_opportunities", [])
        opportunities_text = " ".join(opportunities)
        # Should mention Ontario programs
        has_ontario_ref = any(term in opportunities_text for term in ["OMAFRA", "Conservation Halton", "Ontario", "Growing Forward"])
        assert has_ontario_ref, f"Expected Ontario program references in opportunities: {opportunities}"

    def test_main_risks_mention_ontario_regulations(self):
        """Main risks should mention Ontario regulations"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/assessment")
        data = response.json()
        risks = data.get("main_risks", [])
        risks_text = " ".join(risks)
        # Should mention Ontario regulations
        has_ontario_ref = any(term in risks_text for term in ["Conservation Halton", "Ontario", "Species at Risk Act Ontario"])
        assert has_ontario_ref, f"Expected Ontario regulation references in risks: {risks}"


class TestSiteSummaryOntarioContent:
    """Verify site summary contains Ontario-specific content"""

    def test_site_summary_mentions_halton_hills(self):
        """Site summary should mention Halton Hills"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/assessment")
        data = response.json()
        summary = data.get("site_summary", "")
        assert "Halton Hills" in summary or "Halton" in summary, f"Expected Halton Hills in site summary"

    def test_site_summary_mentions_ontario(self):
        """Site summary should mention Ontario"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/assessment")
        data = response.json()
        summary = data.get("site_summary", "")
        assert "Ontario" in summary, f"Expected Ontario in site summary"

    def test_site_summary_mentions_conservation_halton(self):
        """Site summary should mention Conservation Halton"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/assessment")
        data = response.json()
        summary = data.get("site_summary", "")
        assert "Conservation Halton" in summary, f"Expected Conservation Halton in site summary"
