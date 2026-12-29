"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_BASE_URL || "https://earthsystem-ai-api-shaiksiddu1011-7864.vercel.app";
type Place = { name: string; admin1?: string; country?: string; latitude: number; longitude: number; timezone?: string };
type Forecast = {
  provider: string; timezone?: string;
  current?: Record<string, string | number | boolean>;
  current_units?: Record<string, string>;
  daily?: Record<string, Array<string | number | null>>;
  daily_units?: Record<string, string>;
  attribution: string;
};

export default function WeatherPage() {
  const [query, setQuery] = useState("New Delhi");
  const [places, setPlaces] = useState<Place[]>([]);
  const [place, setPlace] = useState<Place | null>(null);
  const [weather, setWeather] = useState<Forecast | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function search() {
    setLoading(true); setError("");
    try {
      const response = await fetch(`${API}/api/v1/weather/locations?name=${encodeURIComponent(query)}`, { cache: "no-store" });
      if (!response.ok) throw new Error("Location search is unavailable. Check the API deployment.");
      const data = await response.json();
      setPlaces(data.results || []);
      if (!data.results?.length) setError("No matching locations found.");
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to search locations."); }
    finally { setLoading(false); }
  }

  async function loadForecast(selected: Place) {
    setPlace(selected); setWeather(null); setLoading(true); setError("");
    try {
      const params = new URLSearchParams({ latitude: String(selected.latitude), longitude: String(selected.longitude), forecast_days: "7" });
      const response = await fetch(`${API}/api/v1/weather/forecast?${params}`, { cache: "no-store" });
      if (!response.ok) throw new Error("Forecast provider is unavailable. Please retry shortly.");
      setWeather(await response.json());
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to load forecast."); }
    finally { setLoading(false); }
  }

  useEffect(() => { void search(); }, []);

  const mapUrl = useMemo(() => {
    if (!place) return "";
    const { latitude: lat, longitude: lon } = place;
    const delta = 1.8;
    const bbox = [lon-delta, lat-delta, lon+delta, lat+delta].join("%2C");
    return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lon}`;
  }, [place]);

  const current = weather?.current || {};
  const daily = weather?.daily || {};
  const dates = (daily.time || []) as string[];
  const temp = (daily.temperature_2m_max || []) as number[];
  const lows = (daily.temperature_2m_min || []) as number[];
  const rain = (daily.precipitation_probability_max || []) as number[];

  return <main className="shell">
    <header className="topbar"><div className="brand"><Link href="/" className="mark">E</Link><div><strong>EarthSystem AI</strong><small>Live Weather Intelligence</small></div></div><Link href="/" className="login-link">Home</Link></header>
    <section className="hero" style={{paddingTop:48}}>
      <p className="eyebrow">PHASE 2 · LIVE PROVIDER DATA</p>
      <h1 style={{fontSize:"clamp(2.5rem,6vw,4.5rem)"}}>Weather intelligence<br/><em>from real forecast data.</em></h1>
      <p className="intro">Search an Indian city to inspect provider-sourced current conditions and a seven-day forecast. Data is retrieved live from Open-Meteo.</p>
    </section>
    <section className="notice" style={{maxWidth:850}}>
      <strong>Find a location</strong>
      <div style={{display:"flex",gap:10,marginTop:12,flexWrap:"wrap"}}>
        <input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Enter") void search();}} placeholder="Search city or district" aria-label="Search city" style={{flex:"1 1 240px",minWidth:0,padding:13,borderRadius:10,border:"1px solid #35516a",background:"#0b1d2b",color:"#eaf4fb"}}/>
        <button onClick={()=>void search()} disabled={loading} className="login-link" style={{border:0,cursor:"pointer"}}>{loading?"Loading…":"Search"}</button>
      </div>
      {places.length>0 && <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:12}}>{places.map((p,i)=><button key={`${p.name}-${i}`} onClick={()=>void loadForecast(p)} style={{padding:"9px 12px",borderRadius:9,border:"1px solid #35516a",background:place?.latitude===p.latitude?"#16465a":"#102638",color:"#eaf4fb",cursor:"pointer"}}>{p.name}{p.admin1?`, ${p.admin1}`:""}{p.country?`, ${p.country}`:""}</button>)}</div>}
      {error && <p role="alert" style={{color:"#ffb3a9",marginTop:12}}>{error}</p>}
    </section>
    {place && <section className="section">
      <div className="section-head"><div><p className="eyebrow">SELECTED LOCATION</p><h2>{place.name}{place.admin1?`, ${place.admin1}`:""}</h2><p className="muted">{place.latitude.toFixed(3)}, {place.longitude.toFixed(3)} · {weather?.timezone || place.timezone || "Local time"}</p></div></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:16}}>
        <div className="tile"><p className="muted">Temperature</p><h2>{current.temperature_2m ?? "—"}{weather?.current_units?.temperature_2m || "°C"}</h2><p>Feels like {current.apparent_temperature ?? "—"}{weather?.current_units?.apparent_temperature || "°C"}</p></div>
        <div className="tile"><p className="muted">Humidity</p><h2>{current.relative_humidity_2m ?? "—"}{weather?.current_units?.relative_humidity_2m || "%"}</h2><p>Cloud cover {current.cloud_cover ?? "—"}%</p></div>
        <div className="tile"><p className="muted">Wind speed</p><h2>{current.wind_speed_10m ?? "—"} {weather?.current_units?.wind_speed_10m || "km/h"}</h2><p>Gusts {current.wind_gusts_10m ?? "—"} {weather?.current_units?.wind_gusts_10m || "km/h"}</p></div>
        <div className="tile"><p className="muted">Precipitation</p><h2>{current.precipitation ?? "—"} {weather?.current_units?.precipitation || "mm"}</h2><p>Pressure {current.pressure_msl ?? "—"} hPa</p></div>
      </div>
      <div style={{marginTop:18,border:"1px solid #29445a",borderRadius:16,overflow:"hidden",background:"#102638"}}>
        <div style={{padding:16}}><strong>Interactive location map</strong><p className="muted">OpenStreetMap · selected forecast coordinates</p></div>
        <iframe title={`Map of ${place.name}`} src={mapUrl} width="100%" height="380" style={{border:0,display:"block"}} loading="lazy"/>
      </div>
      <div style={{marginTop:24}}><p className="eyebrow">SEVEN-DAY OUTLOOK</p><div className="grid">{dates.map((date,i)=><article className="tile" key={date}><p className="muted">{new Date(date+"T00:00:00").toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"})}</p><h3>{Math.round(temp[i] ?? 0)}° / {Math.round(lows[i] ?? 0)}°C</h3><p>Precipitation probability: {rain[i] ?? "—"}%</p></article>)}</div></div>
      <p className="muted" style={{marginTop:18,fontSize:13}}>{weather?.attribution || "Forecast data by Open-Meteo."} Forecasts are model output and are not official weather warnings. Verify severe-weather alerts with IMD.</p>
    </section>}
    <footer>EarthSystem AI · Weather provider integration · Forecasts may change as models update.</footer>
  </main>;
}
