export default function PlaceholderPage({ title }) {
  return (
    <div className="fade-in">
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.5rem" }}>{title}</h1>
        <p style={{ color: "var(--text-secondary)" }}>This module is currently under development.</p>
      </div>
      <div className="card" style={{ padding: "4rem", textAlign: "center", borderStyle: "dashed" }}>
        <div style={{ fontSize: "3rem", marginBottom: "1rem", opacity: 0.3 }}>🛠️</div>
        <p style={{ color: "var(--text-muted)" }}>Coming Soon</p>
      </div>
    </div>
  );
}
