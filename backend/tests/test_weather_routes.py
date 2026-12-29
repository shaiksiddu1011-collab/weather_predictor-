from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_weather_forecast_rejects_invalid_coordinates():
    response = client.get("/api/v1/weather/forecast?latitude=120&longitude=10")
    assert response.status_code == 422


def test_weather_routes_are_registered():
    paths = {route.path for route in app.routes}
    assert "/api/v1/weather/forecast" in paths
    assert "/api/v1/weather/locations" in paths
