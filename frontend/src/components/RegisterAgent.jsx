import { useState } from "react";

const API_BASE = "http://localhost:8000";

export default function RegisterAgent({ onRegistered }) {
  const [agentName, setAgentName] = useState("");
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const registerAgent = async () => {
    setError("");
    setCopied(false);

    if (!agentName.trim()) {
      setError("Agent name is required");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/agents/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: agentName }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Registration failed");
      }

      const data = await res.json();
      setResult(data);
      setAgentName("");

      // Notify App.jsx to refresh agents list
      onRegistered && onRegistered();
    } catch (err) {
      setError(err.message);
    }
  };

  const copyKey = () => {
    navigator.clipboard.writeText(result.api_key);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={styles.card}>
      <h2>Register Agent</h2>

      <div style={styles.row}>
        <input
          style={styles.input}
          placeholder="Agent name"
          value={agentName}
          onChange={(e) => setAgentName(e.target.value)}
        />
        <button style={styles.button} onClick={registerAgent}>
          Register
        </button>
      </div>

      {error && <p style={styles.error}>{error}</p>}

      {result && (
        <div style={styles.result}>
          <p><b>Agent:</b> {result.name}</p>

          <div style={styles.apiRow}>
            <code style={styles.apiKey}>
              {result.api_key.slice(0, 6)}••••••••••••••
            </code>

            <button style={styles.copyBtn} onClick={copyKey}>
              📋 Copy
            </button>
          </div>

          {copied && <p style={styles.copied}>✔ API key copied</p>}

          <p style={styles.warning}>
            ⚠ Save this API key now. It won’t be shown again.
          </p>
        </div>
      )}
    </div>
  );
}

/* ================= STYLES ================= */

const styles = {
  card: {
    background: "#111",
    padding: "20px",
    borderRadius: "10px",
    marginBottom: "30px",
    maxWidth: "520px",
  },

  row: {
    display: "flex",
    gap: "10px",
  },

  input: {
    flex: 1,
    padding: "10px",
    background: "#222",
    color: "#fff",
    border: "1px solid #333",
    borderRadius: "6px",
  },

  button: {
    padding: "10px 16px",
    background: "#3b82f6",
    border: "none",
    color: "#fff",
    borderRadius: "6px",
    cursor: "pointer",
  },

  result: {
    marginTop: "16px",
    background: "#0b0b0b",
    padding: "12px",
    borderRadius: "8px",
  },

  apiRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginTop: "6px",
  },

  apiKey: {
    background: "#000",
    padding: "6px 10px",
    borderRadius: "6px",
    fontSize: "13px",
  },

  copyBtn: {
    padding: "6px 10px",
    borderRadius: "6px",
    border: "1px solid #444",
    background: "#1f2937",
    color: "#fff",
    cursor: "pointer",
  },

  copied: {
    color: "#22c55e",
    marginTop: "6px",
  },

  warning: {
    fontSize: "12px",
    color: "#fbbf24",
    marginTop: "6px",
  },

  error: {
    color: "red",
    marginTop: "6px",
  },
};
