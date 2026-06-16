import React, { useEffect, useRef, useState } from "react";

const prompts = [
  "Introduce yourself for the target role in 60 seconds.",
  "Tell me about a time you solved a difficult problem under pressure.",
  "What is one weakness you are actively improving?",
  "Why should this company hire you over another candidate?"
];

export default function VideoInterview() {
  const videoRef = useRef(null);
  const mediaRef = useRef(null);
  const recorderRef = useRef(null);
  const [recording, setRecording] = useState(false);
  const [clips, setClips] = useState([]);
  const [active, setActive] = useState(0);
  const [error, setError] = useState("");

  async function startCamera() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      mediaRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
      setError("Camera/microphone permission denied or unavailable. You can still practice by reading the prompt aloud.");
    }
  }

  function startRecording() {
    const stream = mediaRef.current;
    if (!stream) return setError("Start camera first.");
    const chunks = [];
    const recorder = new MediaRecorder(stream);
    recorder.ondataavailable = (event) => chunks.push(event.data);
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      setClips((prev) => [...prev, { prompt: prompts[active], url: URL.createObjectURL(blob) }]);
    };
    recorderRef.current = recorder;
    recorder.start();
    setRecording(true);
  }

  function stopRecording() {
    recorderRef.current?.stop();
    setRecording(false);
  }

  useEffect(() => {
    return () => {
      mediaRef.current?.getTracks().forEach((track) => track.stop());
      clips.forEach((clip) => URL.revokeObjectURL(clip.url));
    };
  }, [clips]);

  return (
    <main className="container page">
      <div className="page-header">
        <div>
          <span className="eyebrow">One-way video interview</span>
          <h1>Practice camera confidence</h1>
          <p>Record locally in browser, review delivery, then use written session page for AI scoring.</p>
        </div>
      </div>
      {error && <div className="alert">{error}</div>}
      <section className="video-grid">
        <article className="panel-card">
          <h2>Prompt {active + 1}</h2>
          <p className="video-prompt">{prompts[active]}</p>
          <video ref={videoRef} autoPlay playsInline muted className="camera-view" />
          <div className="row-actions">
            <button className="secondary-btn" onClick={startCamera}>Start Camera</button>
            {!recording ? <button className="primary-btn" onClick={startRecording}>Record</button> : <button className="danger-btn" onClick={stopRecording}>Stop</button>}
            <button className="ghost-btn" onClick={() => setActive((active + 1) % prompts.length)}>Next Prompt</button>
          </div>
        </article>
        <article className="panel-card">
          <h2>Recorded clips</h2>
          {!clips.length && <p>No clips recorded yet.</p>}
          {clips.map((clip, index) => (
            <div className="clip" key={clip.url}>
              <b>{index + 1}. {clip.prompt}</b>
              <video src={clip.url} controls />
            </div>
          ))}
        </article>
      </section>
    </main>
  );
}
