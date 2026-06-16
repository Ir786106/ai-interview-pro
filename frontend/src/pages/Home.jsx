import React from "react";
import { Link } from "react-router-dom";

const features = [
  ["Role/JD question engine", "Paste a job description or pick a role and generate realistic interview questions."],
  ["STAR-based feedback", "Answers are scored for clarity, structure, impact, role relevance, and confidence."],
  ["Text, audio and video modes", "Practice like real screening calls, one-way interviews, or written assessments."],
  ["Candidate dashboard", "Track scores, weak competencies, transcripts, and improvement areas."],
  ["MERN + Docker", "React, Express, Node, MongoDB, Docker Compose, and local Ollama model integration."],
  ["MCP-ready testing", "VS Code MCP config for Playwright browser testing and Docker MCP Gateway." ]
];

export default function Home() {
  return (
    <main>
      <section className="hero section-grid">
        <div className="hero-copy">
          <div className="eyebrow">AI-powered mock interviews for modern candidates</div>
          <h1>Practice smarter. Answer sharper. Walk in ready.</h1>
          <p>
            AI Interview is a full-stack MERN platform that simulates behavioral, technical, MCQ, audio and video interviews with instant coaching reports.
          </p>
          <div className="hero-actions">
            <Link className="primary-btn" to="/register">Create Free Account</Link>
            <Link className="secondary-btn" to="/login">Try demo login</Link>
          </div>
          <div className="trust-row">
            <span>24/7 practice</span><span>Structured rubrics</span><span>Local AI model support</span>
          </div>
        </div>
        <div className="hero-panel glass-card">
          <div className="interview-widget">
            <div className="widget-header"><span className="live-dot" /> Live Mock Session</div>
            <h3>Software Engineer Interview</h3>
            <p>“Tell me about a production bug you fixed under pressure.”</p>
            <div className="meter"><span style={{ width: "78%" }} /></div>
            <div className="score-grid">
              <b>78%</b><small>Clarity</small>
              <b>82%</b><small>Structure</small>
              <b>69%</b><small>Evidence</small>
            </div>
          </div>
        </div>
      </section>

      <section className="container">
        <div className="section-title">
          <span className="eyebrow">Built from competitor analysis</span>
          <h2>Real-world features, not a basic student demo</h2>
        </div>
        <div className="feature-grid">
          {features.map(([title, body]) => (
            <article className="feature-card" key={title}>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="container split-card">
        <div>
          <span className="eyebrow">Interview flow</span>
          <h2>Generate → Practice → Score → Improve</h2>
          <p>Choose a role, add job description, answer timed questions, then review feedback, follow-ups, sample answer and improvement points.</p>
        </div>
        <ol className="steps">
          <li><b>1</b><span>Create a targeted interview track.</span></li>
          <li><b>2</b><span>Answer written, audio or video questions.</span></li>
          <li><b>3</b><span>Receive rubric-based score and coaching.</span></li>
          <li><b>4</b><span>Track performance in dashboard reports.</span></li>
        </ol>
      </section>
    </main>
  );
}
