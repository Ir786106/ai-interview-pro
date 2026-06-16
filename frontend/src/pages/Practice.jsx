import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";

export default function Practice() {
  const navigate = useNavigate();
  const [roles, setRoles] = useState(["Software Engineer", "Data Analyst", "Product Manager"]);
  const [form, setForm] = useState({
    title: "",
    role: "Software Engineer",
    level: "junior",
    mode: "mixed",
    durationMinutes: 30,
    jobDescription: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api("/questions/roles").then((data) => setRoles(data.roles)).catch(() => {});
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api("/interviews", { method: "POST", body: form });
      navigate(`/interview/${data.interview._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container page">
      <div className="page-header">
        <div>
          <span className="eyebrow">Create practice track</span>
          <h1>Build a targeted mock interview</h1>
          <p>Paste a job description for better role-specific questions and feedback.</p>
        </div>
      </div>
      <form className="builder-card" onSubmit={handleSubmit}>
        {error && <div className="alert">{error}</div>}
        <div className="form-grid">
          <label>Session title<input placeholder="Frontend Developer Round 1" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
          <label>Role<select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>{roles.map((r) => <option key={r}>{r}</option>)}</select></label>
          <label>Level<select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}><option>intern</option><option>junior</option><option>mid</option><option>senior</option><option>lead</option></select></label>
          <label>Mode<select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}><option>mixed</option><option>written</option><option>audio</option><option>video</option><option>mcq</option></select></label>
          <label>Duration<select value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}><option value={15}>15 minutes</option><option value={30}>30 minutes</option><option value={60}>60 minutes</option></select></label>
        </div>
        <label>Job description<textarea rows={8} placeholder="Paste job description, skills, company expectations..." value={form.jobDescription} onChange={(e) => setForm({ ...form, jobDescription: e.target.value })} /></label>
        <button className="primary-btn full" disabled={loading}>{loading ? "Generating with AI..." : "Generate Interview"}</button>
      </form>
    </main>
  );
}
