import { useState } from "react";
import "./index.css";

const URGENCY_COLORS = {
  Low:      { bg: "#d1fae5", text: "#065f46", border: "#6ee7b7", dot: "#10b981" },
  Medium:   { bg: "#fef3c7", text: "#92400e", border: "#fcd34d", dot: "#f59e0b" },
  High:     { bg: "#fee2e2", text: "#991b1b", border: "#fca5a5", dot: "#ef4444" },
  Critical: { bg: "#fce7f3", text: "#831843", border: "#f9a8d4", dot: "#ec4899" },
};

const INTENT_ICONS = {
  Inquiry:      "🔍",
  Complaint:    "⚠️",
  Booking:      "📅",
  Cancellation: "❌",
  Emergency:    "🚨",
  General:      "💬",
};

const SAMPLES = [
  {
    label: "Inquiry",
    icon: "🔍",
    msg: "Hi, I'm Sarah Johnson. I'd like to check the availability for Property ID PROP-2234 from March 10 to March 17. Could you confirm if it's available?",
  },
  {
    label: "Complaint",
    icon: "⚠️",
    msg: "This is absolutely unacceptable! The AC in unit PROP-1010 (Booking #BK-5521) has been broken for 3 days! We checked in on June 1st and I need this fixed NOW!",
  },
  {
    label: "Emergency",
    icon: "🚨",
    msg: "EMERGENCY! There is water flooding from the ceiling in Room 204 at the Oceanview property (PROP-3301). We need immediate help!",
  },
  {
    label: "Cancellation",
    icon: "❌",
    msg: "I need to cancel my booking BK-9923 for Property PROP-4450. Check-in was scheduled for July 20. Please process the cancellation.",
  },
];

// ✅ FIXED for AWS: Uses environment variable, falls back to localhost for local dev
const API_BASE = process.env.REACT_APP_API_BASE_URL || "http://localhost:5000";

export default function App() {
  const [input, setInput]   = useState("");
  const [output, setOutput] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState(null);
  const [activeTab, setActiveTab] = useState("response");

  const handleAnalyze = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setError(null);
    setOutput(null);
    try {
      const res = await fetch(`${API_BASE}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
      });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setOutput(data);
      setActiveTab("response");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const urgencyStyle = output?.urgency ? URGENCY_COLORS[output.urgency] || URGENCY_COLORS.Low : null;

  return (
    <div className="app-shell">
      {/* Decorative blobs */}
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />

      <div className="container">
        {/* ── Header ── */}
        <header className="header">
          <div className="header-icon">🏡</div>
          <h1 className="header-title">Real Estate Triage Agent</h1>
          <p className="header-sub">AI-powered message classification &amp; intelligent response generation</p>
          <div className="header-pill">
            <span className="pulse-dot" /> Powered by GPT-4o-mini via OpenRouter
          </div>
        </header>

        {/* ── Input Card ── */}
        <div className="card input-card">
          <label className="field-label">✉️ Customer Message</label>
          <textarea
            className="textarea"
            placeholder="Paste or type a customer support message here…"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.ctrlKey && e.key === "Enter" && handleAnalyze()}
          />

          <div className="samples-row">
            <span className="samples-label">Try a sample:</span>
            {SAMPLES.map((s, i) => (
              <button
                key={s.label}
                className="sample-chip"
                onClick={() => setInput(s.msg)}
              >
                {s.icon} {s.label}
              </button>
            ))}
          </div>

          <button
            className={`analyze-btn ${loading ? "loading" : ""}`}
            onClick={handleAnalyze}
            disabled={loading || !input.trim()}
          >
            {loading
              ? <><span className="spinner" /> Analyzing…</>
              : <><span>🔎</span> Analyze Message</>}
          </button>
          <p className="hint-text">Tip: Press Ctrl+Enter to analyze</p>
        </div>

        {/* ── Error ── */}
        {error && (
          <div className="error-box">
            <span className="error-icon">⚠️</span>
            <div>
              <strong>Connection Error:</strong> {error}
              <br />
              <span className="error-hint">Make sure the backend is running at {API_BASE}</span>
            </div>
          </div>
        )}

        {/* ── Results ── */}
        {output && (
          <div className="results-grid">

            {/* Intent + Urgency side by side */}
            <div className="meta-row">
              <div className="card meta-card">
                <p className="card-eyebrow">INTENT</p>
                <div className="intent-display">
                  <span className="intent-emoji">{INTENT_ICONS[output.intent] || "💬"}</span>
                  <span className="intent-label">{output.intent}</span>
                </div>
              </div>

              <div className="card meta-card">
                <p className="card-eyebrow">URGENCY</p>
                <div
                  className="urgency-badge"
                  style={{
                    background: urgencyStyle?.bg,
                    border: `2px solid ${urgencyStyle?.border}`,
                    color: urgencyStyle?.text,
                  }}
                >
                  <span
                    className="urgency-dot"
                    style={{ background: urgencyStyle?.dot }}
                  />
                  {output.urgency}
                </div>
              </div>
            </div>

            {/* Entities */}
            <div className="card entities-card">
              <p className="card-eyebrow">EXTRACTED ENTITIES</p>
              <div className="entities-grid">
                {Object.entries(output.entities || {}).map(([key, val]) => (
                  <div key={key} className="entity-item">
                    <p className="entity-key">{key.replace(/_/g, " ")}</p>
                    <p className={`entity-val ${!val ? "entity-val--empty" : ""}`}>
                      {typeof val === "object"
                        ? Object.entries(val).map(([k, v]) => `${k}: ${v}`).join(" | ")
                        : val || "—"}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Tabs: Response / Raw JSON */}
            <div className="card response-card">
              <div className="tab-bar">
                <button
                  className={`tab-btn ${activeTab === "response" ? "active" : ""}`}
                  onClick={() => setActiveTab("response")}
                >
                  💬 AI Response
                </button>
                <button
                  className={`tab-btn ${activeTab === "json" ? "active" : ""}`}
                  onClick={() => setActiveTab("json")}
                >
                  📄 Raw JSON
                </button>
              </div>
              {activeTab === "response" ? (
                <div className="response-body">
                  <p className="response-text">{output.response}</p>
                </div>
              ) : (
                <pre className="json-block">{JSON.stringify(output, null, 2)}</pre>
              )}
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
