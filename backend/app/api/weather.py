from __future__ import annotations

from typing import Any

import httpx
from fastapi import APIRouter, HTTPException, Query

router = APIRouter(prefix="/weather", tags=["weather"])
FORECAST_URL = "https://api.open-meteo.com/v1/forecast"
GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search"
TIMEOUT = httpx.Timeout(12.0, connect=5.0)


async def _get_json(url: str, params: dict[str, Any]) -> dict[str, Any]:
    try:
        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            response = await client.get(url, params=params)
            response.raise_for_status()
            return response.json()
    except (httpx.HTTPError, ValueError):
        raise HTTPException(status_code=502, detail="Weather data provider is temporarily unavailable.")


@router.get("/locations")
async def search_locations(
    name: str = Query(min_length=2, max_length=80),
    count: int = Query(default=8, ge=1, le=10),
):
    """Search cities using Open-Meteo's public geocoding service."""
    data = await _get_json(GEOCODING_URL, {"name": name, "count": count, "language": "en", "format": "json"})
    return {
        "provider": "Open-Meteo Geocoding API",
        "results": [
            {
                "name": item.get("name"),
                "admin1": item.get("admin1"),
                "country": item.get("country"),
                "latitude": item.get("latitude"),
                "longitude": item.get("longitude"),
                "timezone": item.get("timezone"),
            }
            for item in data.get("results", [])
        ],
        "attribution": "Open-Meteo (open-meteo.com)",
    }


@router.get("/forecast")
async def get_forecast(
    latitude: float = Query(ge=-90, le=90),
    longitude: float = Query(ge=-180, le=180),
    timezone: str = Query(default="auto", max_length=64),
    forecast_days: int = Query(default=7, ge=1, le=16),
):
    """Return provider-sourced current conditions, hourly and daily forecast."""
    params = {
        "latitude": latitude,
        "longitude": longitude,
        "timezone": timezone,
        "forecast_days": forecast_days,
        "current": ",".join([
            "temperature_2m", "relative_humidity_2m", "apparent_temperature",
            "is_day", "precipitation", "rain", "showers", "snowfall",
            "weather_code", "cloud_cover", "pressure_msl", "wind_speed_10m",
            "wind_direction_10m", "wind_gusts_10m",
        ]),
        "hourly": ",".join([
            "temperature_2m", "precipitation_probability", "precipitation",
            "weather_code", "wind_speed_10m",
        ]),
        "daily": ",".join([
            "weather_code", "temperature_2m_max", "temperature_2m_min",
            "precipitation_sum", "precipitation_probability_max",
            "wind_speed_10m_max", "sunrise", "sunset",
        ]),
    }
    data = await _get_json(FORECAST_URL, params)
    return {
        "provider": "Open-Meteo Forecast API",
        "location": {"latitude": latitude, "longitude": longitude},
        "timezone": data.get("timezone"),
        "current": data.get("current"),
        "current_units": data.get("current_units"),
        "hourly": data.get("hourly"),
        "hourly_units": data.get("hourly_units"),
        "daily": data.get("daily"),
        "daily_units": data.get("daily_units"),
        "fetched_at": data.get("generationtime_ms"),
        "attribution": "Weather data by Open-Meteo (open-meteo.com). Forecast values are model output, not official warnings.",
    }
