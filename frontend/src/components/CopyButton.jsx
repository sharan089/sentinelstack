function CopyButton({ text }) {
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    alert("API key copied");
  };

  return (
    <button onClick={copy} style={styles.btn}>
      📋 Copy
    </button>
  );
}

const styles = {
  btn: {
    padding: "6px 10px",
    background: "#222",
    color: "#fff",
    border: "1px solid #444",
    borderRadius: "6px",
    cursor: "pointer"
  }
};

export default CopyButton;
