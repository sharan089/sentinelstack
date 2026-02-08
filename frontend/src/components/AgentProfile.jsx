import CopyButton from "./CopyButton";

function AgentProfile({ agentName, apiKey }) {
  if (!agentName) return null;

  return (
    <div style={styles.card}>
      <h2>{agentName}</h2>
      <p style={{ opacity: 0.7 }}>Registered Agent</p>

      {apiKey && (
        <div style={styles.apiRow}>
          <code>{apiKey}</code>
          <CopyButton text={apiKey} />
        </div>
      )}
    </div>
  );
}

const styles = {
  card: {
    background: "#111",
    padding: "16px",
    borderRadius: "8px",
    marginBottom: "24px"
  },
  apiRow: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
    marginTop: "8px"
  }
};

export default AgentProfile;
