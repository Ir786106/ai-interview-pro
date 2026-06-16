import React, { useEffect, useState } from "react";
import { api } from "../api/client";
import ScoreBadge from "../components/ScoreBadge.jsx";

export default function Recruiter() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/interviews/recruiter/candidates")
      .then((data) => setItems(data.interviews))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <main className="container page">
      <div className="page-header">
        <div>
          <span className="eyebrow">Recruiter review</span>
          <h1>Candidate shortlisting view</h1>
          <p>This route is protected for recruiter/admin users.</p>
        </div>
      </div>
      {error && <div className="alert">{error}</div>}
      <section className="feature-grid">
        {items.map((item) => (
          <article className="feature-card" key={item._id}>
            <div className="feedback-head"><h3>{item.user?.name || "Candidate"}</h3><ScoreBadge score={item.overallScore || 0} /></div>
            <p>{item.role} · {item.level} · {item.mode}</p>
            <small>{item.user?.email}</small>
          </article>
        ))}
      </section>
    </main>
  );
}
