import Link from "next/link";
import ApiStatus from "@/components/api-status";

const modules = [
  "Live Weather", "Earth Intelligence Map", "Multi-Model Comparison",
  "Event Timing Analysis", "Climate Intelligence", "Atmospheric Diagnostics",
  "AI Scientific Assistant", "Research Workspace",
];

export default function Home() {
  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><span className="mark">E</span><div><strong>EarthSystem AI</strong><small>Weather & Climate Intelligence</small></div></div>
        <div className="top-actions"><ApiStatus /><Link href="/login" className="login-link">Sign in</Link></div>
      </header>
      <section className="hero">
        <p className="eyebrow">INDIA-FIRST RESEARCH PLATFORM</p>
        <h1>Understand the atmosphere.<br /><em>Make evidence-led decisions.</em></h1>
        <p className="intro">A scientific workspace for forecast diagnostics, event timing, climate analysis and AI-assisted research.</p>
        <div className="notice"><strong>Phase 1 foundation</strong><span>Live weather feeds and scientific results will appear only after provider integration and validation. No sample forecast values are displayed.</span></div>
      </section>
      <section className="section">
        <div className="section-head"><div><p className="eyebrow">WORKSPACE MODULES</p><h2>Research divisions</h2></div><span className="muted">Planned modules</span></div>
        <div className="grid">{modules.map((m, i) => <article className="tile" key={m}><span className="num">{String(i + 1).padStart(2, "0")}</span><h3>{m}</h3><p>{i === 0 ? "Live city search, current conditions, seven-day outlook and location map." : "Planned for a later implementation phase."}{i === 0 && <><br /><Link href="/weather" className="login-link" style={{display:"inline-block",marginTop:12}}>Open live weather →</Link></>}</p></article>)}</div>
      </section>
      <footer>EarthSystem AI · Phase 1 scaffold · Scientific outputs are not yet enabled.</footer>
    </main>
  );
}
