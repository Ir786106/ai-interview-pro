import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import StatCard from "../components/StatCard.jsx";
import ScoreBadge from "../components/ScoreBadge.jsx";

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/analytics/summary")
      .then(setSummary)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <main className="container page"><div className="alert">{error}</div></main>;
  if (!summary) return <main className="center-page">Loading dashboard...</main>;

  return (
    <main className="container page">
      <div className="page-header">
        <div>
          <span className="eyebrow">Candidate dashboard</span>
          <h1>Your interview performance</h1>
        </div>
        <Link className="primary-btn" to="/practice">New Interview</Link>
      </div>

      <div className="stats-grid">
        <StatCard label="Total sessions" value={summary.totalSessions} hint="All created practice sessions" />
        <StatCard label="Completed" value={summary.completedSessions} hint="Finished interviews" />
        <StatCard label="Average score" value={`${summary.avgScore}%`} hint="Across scored sessions" />
        <StatCard label="Last score" value={`${summary.lastScore}%`} hint="Most recent scored session" />
      </div>

      <section className="dashboard-grid">
        <article className="panel-card">
          <h2>Competency breakdown</h2>
          {!summary.competencyScores.length && <p>No scored answers yet. Start an interview to generate analytics.</p>}
          {summary.competencyScores.map((item) => (
            <div className="bar-row" key={item.name}>
              <span>{item.name}</span>
              <div className="bar"><i style={{ width: `${item.score}%` }} /></div>
              <b>{item.score}%</b>
            </div>
          ))}
        </article>

        <article className="panel-card">
          <h2>Recent sessions</h2>
          <div className="session-list">
            {summary.recent.map((item) => (
              <Link className="session-row" to={`/interview/${item.id}`} key={item.id}>
                <div><b>{item.title}</b><small>{item.role} · {item.status}</small></div>
                <ScoreBadge score={item.overallScore || 0} />
              </Link>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
}
