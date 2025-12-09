import { useState } from "react";
import axios from "axios";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";


function App() {
  const [docV1, setDocV1] = useState(null);
  const [docV2, setDocV2] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleAnalyze = async () => {
    if (!docV1 || !docV2) {
      setError("Please upload both Version 1 and Version 2 PDFs.");
      return;
    }

    setError(null);
    setLoading(true);

    const formData = new FormData();
    formData.append("doc_v1", docV1);
    formData.append("doc_v2", docV2);

    try {
      const res = await axios.post(`${API_BASE}/api/analyze`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(res.data);
    } catch (err) {
      console.error(err);
      setError("Analysis failed. Please check backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const renderSummaryCard = () => {
    if (!result) return null;

    const termsV2 = result.key_terms_v2 || {};

    return (
      <div
        style={{
          border: "1px solid #ddd",
          borderRadius: "8px",
          padding: "16px",
          marginBottom: "24px",
          backgroundColor: "#f8fafc",
        }}
      >
        <h2 style={{ marginTop: 0, marginBottom: "8px" }}>Deal Snapshot</h2>
        <p style={{ margin: "4px 0" }}>
          <strong>Borrower:</strong> {termsV2.borrower}
        </p>
        <p style={{ margin: "4px 0" }}>
          <strong>Facility Amount:</strong> {termsV2.facility_amount}
        </p>
        <p style={{ margin: "4px 0" }}>
          <strong>Margin:</strong> {termsV2.margin}
        </p>
        <p style={{ margin: "4px 0" }}>
          <strong>Maturity:</strong> {termsV2.maturity_date}
        </p>
      </div>
    );
  };

  const renderChangesBadge = () => {
    if (!result) return null;
    const count = result.changes?.length || 0;
    const esgFlags = result.esg_checks?.filter((c) => !c.passed).length || 0;

    return (
      <div style={{ marginBottom: "16px" }}>
        <span
          style={{
            display: "inline-block",
            padding: "6px 10px",
            borderRadius: "999px",
            border: "1px solid #e5e7eb",
            marginRight: "8px",
            fontSize: "12px",
          }}
        >
          🔍 {count} key changes detected
        </span>
        <span
          style={{
            display: "inline-block",
            padding: "6px 10px",
            borderRadius: "999px",
            border: "1px solid #e5e7eb",
            fontSize: "12px",
          }}
        >
          🌱 {esgFlags} ESG items need attention
        </span>
      </div>
    );
  };

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        backgroundColor: "#f3f4f6",
      }}
    >
      {/* Left panel – uploads */}
      <div
        style={{
          flex: 1,
          padding: "24px",
          borderRight: "1px solid #e5e7eb",
          backgroundColor: "#ffffff",
        }}
      >
        <h1 style={{ marginTop: 0 }}>LoanDocCopilot</h1>
        <p style={{ color: "#4b5563", fontSize: "14px", maxWidth: "360px" }}>
          Compare two versions of a loan facility agreement and instantly see key term
          changes and high-level ESG alignment checks.
        </p>

        <div
          style={{
            marginTop: "24px",
            padding: "16px",
            borderRadius: "8px",
            border: "1px dashed #cbd5f5",
            backgroundColor: "#f9fafb",
          }}
        >
          <h3 style={{ marginTop: 0 }}>Upload documents</h3>
          <p style={{ fontSize: "13px", color: "#6b7280" }}>
            Use your curated demo PDFs: <strong>Loan_V1.pdf</strong> (earlier draft) and{" "}
            <strong>Loan_V2.pdf</strong> (latest draft).
          </p>

          <div style={{ marginTop: "12px" }}>
            <p style={{ marginBottom: "4px" }}>Version 1 (earlier draft)</p>
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setDocV1(e.target.files[0] || null)}
            />
          </div>

          <div style={{ marginTop: "16px" }}>
            <p style={{ marginBottom: "4px" }}>Version 2 (latest draft)</p>
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setDocV2(e.target.files[0] || null)}
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={loading}
            style={{
              marginTop: "20px",
              padding: "8px 16px",
              borderRadius: "6px",
              border: "none",
              cursor: loading ? "default" : "pointer",
              backgroundColor: loading ? "#9ca3af" : "#2563eb",
              color: "#ffffff",
              fontWeight: 500,
              fontSize: "14px",
            }}
          >
            {loading ? "Analyzing…" : "Analyze documents"}
          </button>

          {error && (
            <p style={{ color: "#b91c1c", marginTop: "10px", fontSize: "13px" }}>
              {error}
            </p>
          )}
        </div>

        <div style={{ marginTop: "32px", fontSize: "12px", color: "#6b7280" }}>
          <p style={{ marginBottom: "4px", fontWeight: 600 }}>How to demo</p>
          <ol style={{ paddingLeft: "18px" }}>
            <li>Upload Version 1 and Version 2 PDFs.</li>
            <li>Click <strong>Analyze documents</strong>.</li>
            <li>Walk judges through key terms, changes, and ESG checks on the right.</li>
          </ol>
        </div>
      </div>

      {/* Right panel – analysis */}
      <div style={{ flex: 2, padding: "24px" }}>
        {!result && (
          <div style={{ color: "#6b7280", marginTop: "40px" }}>
            <h2 style={{ marginTop: 0 }}>No analysis yet</h2>
            <p>
              Upload two versions of a loan document on the left and click{" "}
              <strong>Analyze documents</strong> to see key terms, changes, and ESG
              checks here.
            </p>
          </div>
        )}

        {result && (
          <div>
            {renderSummaryCard()}
            {renderChangesBadge()}

            {/* Key terms table */}
            <h3>Key terms (V1 vs V2)</h3>
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  borderCollapse: "collapse",
                  width: "100%",
                  marginTop: "8px",
                  fontSize: "14px",
                  backgroundColor: "#ffffff",
                }}
              >
                <thead>
                  <tr>
                    <th
                      style={{
                        border: "1px solid #e5e7eb",
                        padding: "8px",
                        textAlign: "left",
                        backgroundColor: "#f9fafb",
                      }}
                    >
                      Field
                    </th>
                    <th
                      style={{
                        border: "1px solid #e5e7eb",
                        padding: "8px",
                        textAlign: "left",
                        backgroundColor: "#f9fafb",
                      }}
                    >
                      Version 1
                    </th>
                    <th
                      style={{
                        border: "1px solid #e5e7eb",
                        padding: "8px",
                        textAlign: "left",
                        backgroundColor: "#f9fafb",
                      }}
                    >
                      Version 2
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {Object.keys(result.key_terms_v1 || {}).map((field) => (
                    <tr key={field}>
                      <td
                        style={{
                          border: "1px solid #e5e7eb",
                          padding: "8px",
                          fontWeight: 500,
                        }}
                      >
                        {field}
                      </td>
                      <td
                        style={{
                          border: "1px solid #e5e7eb",
                          padding: "8px",
                        }}
                      >
                        {result.key_terms_v1[field]}
                      </td>
                      <td
                        style={{
                          border: "1px solid #e5e7eb",
                          padding: "8px",
                        }}
                      >
                        {result.key_terms_v2[field]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Changes list */}
            <h3 style={{ marginTop: "24px" }}>Key changes</h3>
            {(!result.changes || result.changes.length === 0) && (
              <p style={{ color: "#6b7280" }}>No key changes detected.</p>
            )}
            {result.changes && result.changes.length > 0 && (
              <ul style={{ paddingLeft: "18px", fontSize: "14px" }}>
                {result.changes.map((chg, idx) => (
                  <li key={idx} style={{ marginBottom: "6px" }}>
                    <strong>{chg.field}</strong>: {chg.from_value} → {chg.to_value}{" "}
                    <span style={{ color: "#6b7280" }}>({chg.impact})</span>
                  </li>
                ))}
              </ul>
            )}

            {/* ESG checks */}
            <h3 style={{ marginTop: "24px" }}>ESG / Green lending checks</h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: "12px",
                marginTop: "8px",
              }}
            >
              {result.esg_checks?.map((check, idx) => (
                <div
                  key={idx}
                  style={{
                    borderRadius: "8px",
                    border: "1px solid #e5e7eb",
                    padding: "12px",
                    backgroundColor: "#ffffff",
                    fontSize: "13px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <strong style={{ fontSize: "13px" }}>{check.rule_name}</strong>
                    <span>
                      {check.passed ? "✅" : "⚠️"}
                    </span>
                  </div>
                  <p style={{ marginTop: "6px", color: "#6b7280" }}>
                    {check.comment}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
