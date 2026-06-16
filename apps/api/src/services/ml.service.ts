const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://127.0.0.1:8000";

async function postToML(endpoint: string, payload: any): Promise<any> {
  try {
    const response = await fetch(`${ML_SERVICE_URL}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      throw new Error(`ML microservice error: ${response.status}`);
    }
    return response.json();
  } catch (err) {
    console.warn(`Could not connect to ML service at ${endpoint}, using fallback:`, err);
    throw err;
  }
}

export async function predictDifficulty(features: {
  recent_correct_rate: number;
  avg_response_time_ms: number;
  streak_correct: number;
  streak_wrong: number;
  current_difficulty: string;
  topic_mastery_score: number;
}): Promise<string> {
  try {
    const res = await postToML("/predict-difficulty", features);
    return res.suggested_difficulty;
  } catch {
    // Fallback: simple logic
    if (features.recent_correct_rate >= 0.8) return "hard";
    if (features.recent_correct_rate <= 0.4) return "easy";
    return features.current_difficulty;
  }
}

export async function clusterCandidate(scores: {
  quiz_score: number;
  coding_score: number;
  written_score: number;
  video_score: number;
  speed_score: number;
}): Promise<{ skill_level: string; cluster_id: number; percentile: number }> {
  try {
    return await postToML("/cluster-candidate", scores);
  } catch {
    // Fallback
    const avg = (scores.quiz_score + scores.coding_score + scores.written_score + scores.video_score) / 4;
    let level = "Beginner";
    let cid = 0;
    let pct = 15.0;
    if (avg >= 85) { level = "Expert"; cid = 3; pct = 92.5; }
    else if (avg >= 70) { level = "Proficient"; cid = 2; pct = 74.0; }
    else if (avg >= 45) { level = "Developing"; cid = 1; pct = 48.0; }
    return { skill_level: level, cluster_id: cid, percentile: pct };
  }
}

export async function predictScore(midInterviewData: {
  quiz_score: number;
  code_passed_tests: number;
  written_quality: number;
  eye_contact_score: number;
  speech_clarity_score: number;
  filler_word_rate: number;
  response_completeness: number;
}): Promise<number> {
  try {
    const res = await postToML("/predict-score", midInterviewData);
    return res.predicted_final_score;
  } catch {
    // Fallback: weighted average
    const w = (
      midInterviewData.quiz_score * 0.2 +
      midInterviewData.code_passed_tests * 0.25 +
      midInterviewData.written_quality * 0.2 +
      midInterviewData.eye_contact_score * 0.1 +
      midInterviewData.speech_clarity_score * 0.1 +
      midInterviewData.response_completeness * 0.15
    );
    return Math.round(w);
  }
}

export async function classifyAnswer(features: {
  word_count: number;
  keyword_coverage: number;
  sentence_complexity: number;
  technical_terms_count: number;
  structure_score: number;
}): Promise<{ quality: string; quality_score: number }> {
  try {
    return await postToML("/classify-answer", features);
  } catch {
    // Fallback: heuristic score
    let score = features.word_count > 100 ? 50 : 30;
    score += features.keyword_coverage * 30;
    score += features.technical_terms_count * 5;
    score = Math.min(100, score);
    
    let quality = "Average";
    if (score >= 85) quality = "Excellent";
    else if (score >= 70) quality = "Good";
    else if (score < 40) quality = "Poor";
    
    return { quality, quality_score: score };
  }
}

export async function detectAnomaly(sessionData: {
  tab_switch_count: number;
  focus_loss_duration_sec: number;
  keyboard_shortcut_count: number;
  copy_paste_count: number;
  eye_contact_ratio: number;
  multiple_faces_detected: number;
  response_similarity_score: number;
}): Promise<{ cheating_probability: number; flagged: boolean; integrity_score: number }> {
  try {
    return await postToML("/detect-anomaly", sessionData);
  } catch {
    // Fallback: basic heuristics
    let prob = 0.05;
    if (sessionData.tab_switch_count > 3) prob += 0.2;
    if (sessionData.focus_loss_duration_sec > 15) prob += 0.15;
    if (sessionData.copy_paste_count > 0) prob += 0.3;
    if (sessionData.eye_contact_ratio < 0.4) prob += 0.1;
    if (sessionData.multiple_faces_detected > 0) prob += 0.5;
    prob = Math.min(1.0, prob);
    return {
      cheating_probability: prob,
      flagged: prob > 0.65,
      integrity_score: Math.round((1.0 - prob) * 100)
    };
  }
}

export async function analyzeExpression(landmarks: number[]): Promise<{
  confident: number;
  nervous: number;
  engaged: number;
  confused: number;
}> {
  try {
    return await postToML("/analyze-expression", { landmarks });
  } catch {
    return { confident: 0.6, nervous: 0.1, engaged: 0.2, confused: 0.1 };
  }
}
