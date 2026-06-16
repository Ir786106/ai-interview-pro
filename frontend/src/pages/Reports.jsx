import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import ScoreBadge from "../components/ScoreBadge.jsx";

export default function Reports() {
  const [interviews, setInterviews] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/interviews")
      .then((data) => setInterviews(data.interviews))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <main className="container page">
      <div className="page-header">
        <div>
          <span className="eyebrow">Reports</span>
          <h1>Saved interview history</h1>
        </div>
      </div>
      {error && <div className="alert">{error}</div>}
      <div className="table-card">
        <table>
          <thead><tr><th>Session</th><th>Role</th><th>Status</th><th>Progress</th><th>Score</th><th></th></tr></thead>
          <tbody>
            {interviews.map((item) => (
              <tr key={item.id}>
                <td>{item.title}</td>
                <td>{item.role}</td>
                <td>{item.status}</td>
                <td>{item.answered}/{item.total}</td>
                <td><ScoreBadge score={item.overallScore || 0} /></td>
                <td><Link to={`/interview/${item.id}`}>Open</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!interviews.length && <p className="empty">No reports yet.</p>}
      </div>
    </main>
  );
}
