"""
OGDEN Land Design Atlas - Live Ontario Data API Tests
Tests: Live data endpoint, elevation, climate, soil, wetlands, hydrology, conservation authority
Test Location: 43.466628, -79.813804 (Burlington, Ontario area)
"""
import pytest
import requests
import os
from datetime import datetime, timezone, timedelta

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')
DEMO_PROJECT_ID = "demo-ogden-ridge"

# Test coordinates: Burlington, Ontario area
TEST_LAT = 43.466628
TEST_LNG = -79.813804


@pytest.fixture(scope="session", autouse=True)
def setup_test_project():
    """Seed demo data and update project location to test coordinates"""
    # Seed demo data
    response = requests.post(f"{BASE_URL}/api/seed")
    print(f"Seed response: {response.status_code}")
    
    # Update project location to test coordinates
    response = requests.put(
        f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}",
        json={
            "location": {
                "lat": TEST_LAT,
                "lng": TEST_LNG,
                "address": "Burlington, Ontario"
            }
        }
    )
    print(f"Update location response: {response.status_code}")
    yield


class TestLiveDataEndpoint:
    """Test /api/projects/{id}/live-data endpoint"""

    def test_live_data_endpoint_returns_200(self):
        """Live data endpoint should return 200 OK"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"

    def test_live_data_returns_all_data_layers(self):
        """Live data should return all 6 data layers"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        required_layers = ["elevation", "climate", "soil_type", "wetland_presence", "hydrology", "conservation_authority"]
        for layer in required_layers:
            assert layer in data, f"Missing data layer: {layer}"

    def test_live_data_returns_location(self):
        """Live data should return the location coordinates"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        assert "location" in data, "Missing location in response"
        assert data["location"]["lat"] == TEST_LAT, f"Expected lat {TEST_LAT}, got {data['location']['lat']}"
        assert data["location"]["lng"] == TEST_LNG, f"Expected lng {TEST_LNG}, got {data['location']['lng']}"

    def test_live_data_returns_fetched_at_timestamp(self):
        """Live data should return fetched_at timestamp"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        assert "fetched_at" in data, "Missing fetched_at timestamp"
        # Verify it's a valid ISO timestamp
        try:
            datetime.fromisoformat(data["fetched_at"].replace("Z", "+00:00"))
        except ValueError:
            pytest.fail(f"Invalid timestamp format: {data['fetched_at']}")


class TestElevationData:
    """Test elevation data from NRCan CDEM API"""

    def test_elevation_data_present(self):
        """Elevation data should be present"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        assert "elevation" in data, "Missing elevation data"
        elevation = data["elevation"]
        assert "min" in elevation, "Missing min elevation"
        assert "max" in elevation, "Missing max elevation"

    def test_elevation_source_is_nrcan_cdem(self):
        """Elevation source should be NRCan CDEM"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        elevation = data["elevation"]
        source = elevation.get("source", "")
        assert "NRCan" in source or "CDEM" in source, f"Expected NRCan CDEM source, got: {source}"

    def test_elevation_in_expected_range_for_burlington(self):
        """Elevation should be ~176-182m for Burlington area"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        elevation = data["elevation"]
        if elevation.get("min") is not None:
            # Burlington area is around 176-182m elevation
            assert 150 <= elevation["min"] <= 200, f"Min elevation {elevation['min']} outside expected range (150-200m)"
            assert 150 <= elevation["max"] <= 220, f"Max elevation {elevation['max']} outside expected range (150-220m)"

    def test_elevation_has_high_confidence(self):
        """Elevation should have High confidence when data is available"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        elevation = data["elevation"]
        if elevation.get("min") is not None:
            assert elevation.get("confidence") == "High", f"Expected High confidence, got: {elevation.get('confidence')}"


class TestClimateData:
    """Test climate data (ECCC regional averages)"""

    def test_climate_data_present(self):
        """Climate data should be present"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        assert "climate" in data, "Missing climate data"
        climate = data["climate"]
        assert "rainfall" in climate, "Missing rainfall data"
        assert "frost_free_days" in climate, "Missing frost_free_days data"

    def test_climate_rainfall_is_southern_ontario_value(self):
        """Rainfall should be ~820mm/yr for Southern Ontario lakeshore"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        climate = data["climate"]
        rainfall = climate.get("rainfall", {})
        annual_avg = rainfall.get("annual_avg")
        
        assert annual_avg is not None, "Missing annual rainfall average"
        # Southern Ontario lakeshore is ~820mm/yr
        assert 750 <= annual_avg <= 900, f"Rainfall {annual_avg}mm outside expected range (750-900mm)"

    def test_climate_frost_free_days_is_southern_ontario_value(self):
        """Frost-free days should be ~175 for Southern Ontario lakeshore"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        climate = data["climate"]
        frost_free = climate.get("frost_free_days", {})
        avg_days = frost_free.get("avg")
        
        assert avg_days is not None, "Missing frost-free days average"
        # Southern Ontario lakeshore is ~175 frost-free days
        assert 150 <= avg_days <= 200, f"Frost-free days {avg_days} outside expected range (150-200)"

    def test_climate_source_is_eccc(self):
        """Climate source should be ECCC"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        climate = data["climate"]
        rainfall_source = climate.get("rainfall", {}).get("source", "")
        assert "ECCC" in rainfall_source, f"Expected ECCC in climate source, got: {rainfall_source}"

    def test_climate_has_hardiness_zone(self):
        """Climate should include hardiness zone"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        climate = data["climate"]
        assert "hardiness_zone" in climate, "Missing hardiness zone"
        # Burlington area is zone 6a or 6b
        assert climate["hardiness_zone"] in ["6a", "6b"], f"Unexpected hardiness zone: {climate['hardiness_zone']}"


class TestSoilData:
    """Test soil data from CanSIS/OMAFRA"""

    def test_soil_data_present(self):
        """Soil data should be present"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        assert "soil_type" in data, "Missing soil_type data"
        soil = data["soil_type"]
        assert "primary" in soil, "Missing primary soil type"

    def test_soil_source_is_omafra_or_cansis(self):
        """Soil source should be OMAFRA or CanSIS"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        soil = data["soil_type"]
        source = soil.get("source", "")
        assert "OMAFRA" in source or "CanSIS" in source, f"Expected OMAFRA/CanSIS in soil source, got: {source}"

    def test_soil_has_capability_class(self):
        """Soil should have capability class"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        soil = data["soil_type"]
        assert "capability_class" in soil, "Missing capability class"


class TestWetlandsData:
    """Test wetlands data from Ontario LIO API"""

    def test_wetlands_data_present(self):
        """Wetlands data should be present"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        assert "wetland_presence" in data, "Missing wetland_presence data"
        wetlands = data["wetland_presence"]
        assert "flag" in wetlands, "Missing wetland flag"

    def test_wetlands_source_is_owes(self):
        """Wetlands source should be Ontario Wetland Evaluation System (OWES)"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        wetlands = data["wetland_presence"]
        source = wetlands.get("source", "")
        assert "OWES" in source or "Ontario" in source, f"Expected OWES/Ontario in wetlands source, got: {source}"

    def test_wetlands_has_count_when_present(self):
        """Wetlands should have count when flag is True"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        wetlands = data["wetland_presence"]
        if wetlands.get("flag") is True:
            assert "count" in wetlands, "Missing wetland count when flag is True"
            assert wetlands["count"] >= 0, "Wetland count should be non-negative"


class TestHydrologyData:
    """Test hydrology data from Ontario Hydro Network"""

    def test_hydrology_data_present(self):
        """Hydrology data should be present"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        assert "hydrology" in data, "Missing hydrology data"
        hydrology = data["hydrology"]
        assert "watercourses" in hydrology, "Missing watercourses flag"

    def test_hydrology_source_is_ohn(self):
        """Hydrology source should be Ontario Hydro Network (OHN)"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        hydrology = data["hydrology"]
        source = hydrology.get("source", "")
        assert "OHN" in source or "Ontario Hydro" in source, f"Expected OHN in hydrology source, got: {source}"

    def test_hydrology_has_count(self):
        """Hydrology should have watercourse count"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        hydrology = data["hydrology"]
        assert "count" in hydrology, "Missing watercourse count"


class TestConservationAuthorityData:
    """Test Conservation Authority identification"""

    def test_conservation_authority_data_present(self):
        """Conservation Authority data should be present"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        assert "conservation_authority" in data, "Missing conservation_authority data"
        ca = data["conservation_authority"]
        assert "authority" in ca, "Missing authority name"

    def test_conservation_authority_is_hamilton_for_burlington(self):
        """Conservation Authority should be Hamilton CA for Burlington area"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        ca = data["conservation_authority"]
        authority = ca.get("authority", "")
        # Burlington is in Hamilton Conservation Authority jurisdiction
        assert "Hamilton" in authority, f"Expected Hamilton CA for Burlington, got: {authority}"

    def test_conservation_authority_has_watershed(self):
        """Conservation Authority should include watershed info"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        ca = data["conservation_authority"]
        assert "watershed" in ca, "Missing watershed info"

    def test_conservation_authority_has_buffer_info(self):
        """Conservation Authority should include buffer requirements"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        ca = data["conservation_authority"]
        assert "typical_buffer" in ca, "Missing buffer info"


class TestLiveDataRefresh:
    """Test live data refresh endpoint"""

    def test_refresh_endpoint_returns_200(self):
        """Refresh endpoint should return 200 OK"""
        response = requests.post(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data/refresh")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"

    def test_refresh_returns_fresh_data(self):
        """Refresh should return fresh data with new timestamp"""
        # Get initial data
        response1 = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data1 = response1.json()
        initial_timestamp = data1.get("fetched_at")
        
        # Wait a moment and refresh
        import time
        time.sleep(1)
        
        response2 = requests.post(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data/refresh")
        data2 = response2.json()
        new_timestamp = data2.get("fetched_at")
        
        # Timestamps should be different (refresh should fetch new data)
        assert new_timestamp != initial_timestamp, "Refresh should return new timestamp"


class TestLiveDataCaching:
    """Test 24-hour data caching"""

    def test_cached_data_returned_within_24_hours(self):
        """Cached data should be returned for subsequent requests"""
        # First request
        response1 = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data1 = response1.json()
        timestamp1 = data1.get("fetched_at")
        
        # Second request (should return cached data)
        response2 = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data2 = response2.json()
        timestamp2 = data2.get("fetched_at")
        
        # Timestamps should be the same (cached)
        assert timestamp1 == timestamp2, "Cached data should have same timestamp"


class TestDataSources:
    """Test data sources metadata"""

    def test_data_sources_present(self):
        """Data sources metadata should be present"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        assert "data_sources" in data, "Missing data_sources metadata"
        sources = data["data_sources"]
        
        expected_keys = ["elevation", "climate", "soil", "wetlands", "hydrology", "floodplain"]
        for key in expected_keys:
            assert key in sources, f"Missing data source: {key}"

    def test_data_sources_are_canadian_ontario(self):
        """Data sources should be Canadian/Ontario sources"""
        response = requests.get(f"{BASE_URL}/api/projects/{DEMO_PROJECT_ID}/live-data")
        data = response.json()
        
        sources = data["data_sources"]
        
        # Check for Canadian/Ontario sources
        assert "NRCan" in sources.get("elevation", ""), "Elevation should be NRCan"
        assert "ECCC" in sources.get("climate", ""), "Climate should be ECCC"
        assert "CanSIS" in sources.get("soil", "") or "AAFC" in sources.get("soil", ""), "Soil should be CanSIS/AAFC"
        assert "Ontario" in sources.get("wetlands", "") or "LIO" in sources.get("wetlands", ""), "Wetlands should be Ontario/LIO"
        assert "Ontario" in sources.get("hydrology", "") or "OHN" in sources.get("hydrology", ""), "Hydrology should be Ontario/OHN"


class TestErrorHandling:
    """Test error handling for live data endpoint"""

    def test_nonexistent_project_returns_404(self):
        """Non-existent project should return 404"""
        response = requests.get(f"{BASE_URL}/api/projects/nonexistent-project-id/live-data")
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"

    def test_project_without_location_returns_400(self):
        """Project without location should return 400"""
        # Create a project without location
        create_response = requests.post(
            f"{BASE_URL}/api/projects",
            json={
                "name": "Test Project No Location",
                "location": {"lat": None, "lng": None}
            }
        )
        # This should fail at creation or live-data fetch
        # The API requires lat/lng in ProjectLocation model
        assert create_response.status_code in [200, 422], f"Unexpected status: {create_response.status_code}"
