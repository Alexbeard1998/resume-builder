export const PageLoader = () => {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#38383e",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            width: "48px",
            height: "48px",
            border: "3px solid #e5e7eb",
            borderTopColor: "#2DD4BF",
            borderRadius: "50%",
            animation: "page-loader-spin 1s linear infinite",
            margin: "0 auto 16px",
          }}
        />
        <p style={{ color: "#6b7280", fontFamily: "IBM Plex Mono, monospace" }}>
          Загрузка...
        </p>
      </div>
      <style>{`
        @keyframes page-loader-spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};