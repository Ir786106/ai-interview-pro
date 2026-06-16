import React, { useEffect, useState } from "react";
import { api } from "../api/client";

export default function McqPractice() {
  const [role, setRole] = useState("Software Engineer");
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function loadQuestions() {
    setError("");
    setResult(null);
    try {
      const data = await api(`/questions/mcq?role=${encodeURIComponent(role)}&difficulty=all`);
      setQuestions(data.questions);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { loadQuestions(); }, []);

  async function submit() {
    const payload = Object.entries(answers).map(([id, answer]) => ({ id, answer }));
    try {
      const data = await api("/questions/mcq/submit", { method: "POST", body: { answers: payload } });
      setResult(data);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="container page">
      <div className="page-header">
        <div>
          <span className="eyebrow">MCQ Assessment</span>
          <h1>Practice role-based screening questions</h1>
        </div>
        <div className="inline-control">
          <input value={role} onChange={(e) => setRole(e.target.value)} />
          <button className="secondary-btn" onClick={loadQuestions}>Load</button>
        </div>
      </div>
      {error && <div className="alert">{error}</div>}
      <section className="mcq-list">
        {questions.map((q, index) => (
          <article className="panel-card" key={q.id}>
            <span className="eyebrow">{q.competency} · {q.difficulty}</span>
            <h3>{index + 1}. {q.question}</h3>
            <div className="option-grid">
              {q.options.map((option) => (
                <label className={answers[q.id] === option ? "option active" : "option"} key={option}>
                  <input type="radio" name={q.id} checked={answers[q.id] === option} onChange={() => setAnswers({ ...answers, [q.id]: option })} />
                  {option}
                </label>
              ))}
            </div>
          </article>
        ))}
      </section>
      <button className="primary-btn" onClick={submit}>Submit MCQ Answers</button>
      {result && <div className="feedback-box"><h2>Your MCQ Score: {result.score}%</h2><p>{result.correct} correct out of {result.total} attempted.</p></div>}
    </main>
  );
}
