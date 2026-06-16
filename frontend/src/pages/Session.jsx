import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client";
import ScoreBadge from "../components/ScoreBadge.jsx";

export default function Session() {
  const { id } = useParams();
  const [interview, setInterview] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api(`/interviews/${id}`)
      .then((data) => setInterview(data.interview))
      .catch((err) => setError(err.message));
  }, [id]);

  const question = useMemo(() => interview?.questions?.[activeIndex], [interview, activeIndex]);

  useEffect(() => {
    setAnswer(question?.userAnswer || "");
  }, [question?._id]);

  async function submitAnswer() {
    if (!question) return;
    setError("");
    setLoading(true);
    try {
      await api(`/interviews/${id}/answer/${question._id}`, {
        method: "POST",
        body: { answer, recordingType: "text" }
      });
      const fresh = await api(`/interviews/${id}`);
      setInterview(fresh.interview);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function completeInterview() {
    setLoading(true);
    try {
      const data = await api(`/interviews/${id}/complete`, { method: "POST" });
      setInterview(data.interview);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (error) return <main className="container page"><div className="alert">{error}</div></main>;
  if (!interview) return <main className="center-page">Loading interview...</main>;

  return (
    <main className="container page">
      <div className="page-header">
        <div>
          <span className="eyebrow">{interview.role} · {interview.level}</span>
          <h1>{interview.title}</h1>
          <p>Status: {interview.status} · Mode: {interview.mode}</p>
        </div>
        <div className="header-actions">
          <ScoreBadge score={interview.overallScore || 0} />
          <button className="secondary-btn" onClick={completeInterview} disabled={loading}>Finish</button>
        </div>
      </div>

      <section className="interview-layout">
        <aside className="question-nav panel-card">
          <h2>Questions</h2>
          {interview.questions.map((item, index) => (
            <button key={item._id} className={index === activeIndex ? "active" : ""} onClick={() => setActiveIndex(index)}>
              <span>Q{index + 1}</span>
              <small>{item.score !== null ? `${item.score}%` : "Pending"}</small>
            </button>
          ))}
          <Link className="secondary-btn full" to="/video">Open video practice</Link>
        </aside>

        <article className="question-panel panel-card">
          <div className="question-meta"><span>{question.type}</span><span>{question.competency}</span></div>
          <h2>{question.text}</h2>
          <p className="rubric"><b>Rubric:</b> {question.rubric}</p>
          <textarea rows={9} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Write your answer. Use STAR: Situation, Task, Action, Result. Add metrics where possible." />
          <div className="row-actions">
            <button className="primary-btn" onClick={submitAnswer} disabled={loading}>{loading ? "Evaluating..." : "Submit & Get Feedback"}</button>
            <button className="ghost-btn" onClick={() => setActiveIndex(Math.min(activeIndex + 1, interview.questions.length - 1))}>Next</button>
          </div>

          {question.score !== null && (
            <div className="feedback-box">
              <div className="feedback-head"><h3>AI Feedback</h3><ScoreBadge score={question.score} /></div>
              <p>{question.feedback}</p>
              <h4>Sample stronger answer</h4>
              <p>{question.sampleAnswer}</p>
              <h4>Follow-up question</h4>
              <p>{question.followUp}</p>
            </div>
          )}
        </article>
      </section>
    </main>
  );
}
