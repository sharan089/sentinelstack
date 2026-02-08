import { useEffect, useState } from "react";
import HistoryChart from "./components/HistoryChart";
import RegisterAgent from "./components/RegisterAgent";

const API_BASE = "http://backend:8000";


function App() {
  const [agents, setAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState("");
  const [latest, setLatest] = useState(null);
  const [history, setHistory] = useState([]);
  const [minutes, setMinutes] = useState(10);
  const [error, setError] = useState("");

  /* ================= FETCH AGENTS ================= */

  const fetchAgents = async () => {
    try {
      const res = await fetch(`${API_BASE}/agents`);
      const data = await res.json();
      setAgents(data);
      if (!selectedAgent && data.length > 0) {
        setSelectedAgent(data[0].agent_name);
      }
    } catch {
      setError("Failed to fetch agents");
    }
  };

  /* ================= FETCH METRICS ================= */

  const fetchMetrics = async () => {
    if (!selectedAgent) return;

    try {
      const latestRes = await fetch(`${API_BASE}/metrics/latest`);
      const latestData = await latestRes.json();
      const agentLatest = latestData.find(
        (a) => a.agent_name === selectedAgent
      );
      setLatest(agentLatest || null);

      const historyRes = await fetch(
        `${API_BASE}/metrics/history?agent_name=${selectedAgent}&minutes=${minutes}`
      );
      const historyData = await historyRes.json();
      setHistory(historyData);
    } catch {
      setError("Failed to fetch metrics");
    }
  };

  /* ================= EFFECTS ================= */

  useEffect(() => {
    fetchAgents();
  }, []);

  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 5000);
    return () => clearInterval(interval);
  }, [selectedAgent, minutes]);

  /* ================= UI ================= */

  return (
    <div style={styles.page}>
      <div style={styles.wrapper}>
        <h1 style={styles.title}>🛡 SentinelStack Dashboard</h1>

        <div style={styles.dashboard}>
          {/* ========== LEFT PANEL ========== */}
          <div style={styles.leftPanel}>
            <RegisterAgent onRegistered={fetchAgents} />

            <div style={styles.card}>
              <label style={styles.label}>Agent</label>
              <select
                value={selectedAgent}
                onChange={(e) => setSelectedAgent(e.target.value)}
                style={styles.select}
              >
                {agents.map((a) => (
                  <option key={a.agent_name} value={a.agent_name}>
                    {a.agent_name}
                  </option>
                ))}
              </select>

              {latest ? (
                <div style={styles.status}>
                  <span
                    style={{
                      ...styles.dot,
                      background: latest.online ? "#22c55e" : "#ef4444",
                      boxShadow: latest.online
                        ? "0 0 10px #22c55e"
                        : "0 0 10px #ef4444",
                    }}
                  />
                  <strong>{latest.online ? "ONLINE" : "OFFLINE"}</strong>
                </div>
              ) : (
                <p style={styles.muted}>No metrics yet</p>
              )}
            </div>

            <div style={styles.card}>
              <label style={styles.label}>History</label>
              <div style={styles.timeRow}>
                {[5, 10, 30, 60].map((m) => (
                  <button
                    key={m}
                    onClick={() => setMinutes(m)}
                    style={{
                      ...styles.timeBtn,
                      background: minutes === m ? "#2563eb" : "#020617",
                    }}
                  >
                    {m} min
                  </button>
                ))}
              </div>
            </div>

            {error && <p style={{ color: "red" }}>{error}</p>}
          </div>

          {/* ========== RIGHT PANEL ========== */}
          <div style={styles.rightPanel}>
            <div style={styles.chartCard}>
              <HistoryChart data={history} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;

/* ================= STYLES ================= */

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #020617, #020617)",
    display: "flex",
    justifyContent: "center",
  },
  wrapper: {
    width: "100%",
    maxWidth: "1400px",
    padding: "24px",
    color: "#fff",
  },
  title: {
    marginBottom: "24px",
    fontSize: "32px",
  },
  dashboard: {
    display: "grid",
    gridTemplateColumns: "320px 1fr",
    gap: "24px",
  },
  leftPanel: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  rightPanel: {
    display: "flex",
    flexDirection: "column",
  },
  card: {
    background: "#020617",
    border: "1px solid #1e293b",
    borderRadius: "12px",
    padding: "16px",
  },
  chartCard: {
    background: "#020617",
    border: "1px solid #1e293b",
    borderRadius: "12px",
    padding: "16px",
    height: "460px",
  },
  label: {
    fontSize: "14px",
    color: "#94a3b8",
    marginBottom: "6px",
    display: "block",
  },
  select: {
    width: "100%",
    background: "#111",
    color: "#fff",
    padding: "8px",
    borderRadius: "8px",
    border: "1px solid #333",
  },
  status: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginTop: "12px",
  },
  dot: {
    width: "12px",
    height: "12px",
    borderRadius: "50%",
  },
  muted: {
    color: "#64748b",
    marginTop: "10px",
  },
  timeRow: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
  },
  timeBtn: {
    padding: "6px 12px",
    borderRadius: "6px",
    border: "1px solid #334155",
    color: "#fff",
    cursor: "pointer",
  },
};
