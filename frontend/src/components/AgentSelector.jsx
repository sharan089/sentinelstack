function AgentSelector({ agents, selected, onChange }) {
  return (
    <select
      value={selected || ""}
      onChange={(e) => onChange(e.target.value)}
      style={styles.select}
    >
      <option value="" disabled>Select agent</option>
      {agents.map(a => (
        <option key={a} value={a}>{a}</option>
      ))}
    </select>
  );
}

const styles = {
  select: {
    padding: "8px",
    background: "#111",
    color: "#fff",
    border: "1px solid #333",
    borderRadius: "6px",
    marginBottom: "16px"
  }
};

export default AgentSelector;
