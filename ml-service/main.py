import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.cluster import KMeans
from sklearn.linear_model import LinearRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.svm import SVC
from sklearn.preprocessing import StandardScaler

app = FastAPI(title="HireReady PK — ML Microservice", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =====================================================================
# INITIALIZE AND TRAIN ML MODELS WITH DUMMY DATA ON STARTUP
# =====================================================================

# 1. Adaptive Difficulty Model (Random Forest)
difficulty_model = RandomForestClassifier(n_estimators=10, random_state=42)
# X: [recent_correct_rate (0-1), avg_response_time_sec, streak_correct, streak_wrong, current_difficulty (0-2), topic_mastery_score (0-1)]
# y: next difficulty (0: easy, 1: medium, 2: hard)
X_diff = np.array([
    [0.9, 15.0, 3, 0, 1, 0.8], # Good performance -> medium/hard
    [0.2, 45.0, 0, 3, 1, 0.2], # Poor performance -> easy
    [0.5, 30.0, 1, 1, 1, 0.5], # Average performance -> medium
    [1.0, 10.0, 5, 0, 2, 0.9], # Excellent -> hard
    [0.0, 60.0, 0, 5, 0, 0.1], # Extremely poor -> easy
    [0.7, 20.0, 2, 0, 0, 0.6], # Good on easy -> medium
])
y_diff = np.array([2, 0, 1, 2, 0, 1])
difficulty_model.fit(X_diff, y_diff)

# 2. Candidate Skill Clustering (K-Means)
# Features: [quiz_score, coding_score, written_score, video_score, speed_score]
X_clust = np.array([
    [90, 95, 90, 85, 95], # Expert
    [75, 70, 75, 80, 80], # Proficient
    [50, 45, 60, 55, 60], # Developing
    [20, 10, 30, 25, 40], # Beginner
    [95, 90, 95, 90, 90], # Expert
    [70, 75, 70, 75, 75], # Proficient
    [45, 50, 40, 40, 50], # Developing
    [30, 20, 25, 30, 30], # Beginner
])
cluster_model = KMeans(n_clusters=4, random_state=42, n_init=10)
cluster_model.fit(X_clust)
cluster_labels = ['Beginner', 'Developing', 'Proficient', 'Expert']

# 3. Performance Score Predictor (Linear Regression)
# Features: [quiz_score, code_passed_tests, written_quality, eye_contact_score, speech_clarity_score, filler_word_rate, response_completeness]
X_score = np.array([
    [90, 100, 90, 95, 90, 2, 95],
    [50, 33, 60, 70, 70, 15, 60],
    [75, 66, 75, 85, 80, 5, 80],
    [30, 0, 40, 50, 55, 25, 30],
    [95, 100, 95, 90, 95, 1, 90],
])
y_score = np.array([92.5, 54.0, 75.8, 32.5, 94.0])
score_predictor = LinearRegression()
score_predictor.fit(X_score, y_score)

# 4. Answer Quality Classifier (Decision Tree)
# Features: [word_count, keyword_coverage (0-1), sentence_complexity, technical_terms_count, structure_score (0-10)]
# y: quality class (0: Poor, 1: Below Average, 2: Average, 3: Good, 4: Excellent)
X_qual = np.array([
    [15, 0.1, 1, 0, 2], # Poor
    [40, 0.3, 2, 1, 4], # Below Average
    [80, 0.5, 3, 3, 6], # Average
    [150, 0.75, 4, 6, 8], # Good
    [250, 0.9, 5, 10, 10], # Excellent
])
y_qual = np.array([0, 1, 2, 3, 4])
quality_model = DecisionTreeClassifier(random_state=42)
quality_model.fit(X_qual, y_qual)
quality_levels = ['Poor', 'Below Average', 'Average', 'Good', 'Excellent']

# 5. SVM Cheat Detector (SVM)
# Features: [tab_switch_count, focus_loss_duration_sec, keyboard_shortcut_count, copy_paste_count, eye_contact_ratio, multiple_faces_detected, response_similarity_score]
X_cheat = np.array([
    [0, 0, 0, 0, 0.95, 0, 0.1],  # Normal
    [5, 45, 10, 2, 0.20, 1, 0.8], # Cheating
    [1, 5, 1, 0, 0.85, 0, 0.2],  # Normal
    [8, 120, 15, 5, 0.10, 1, 0.9], # Cheating
    [0, 2, 0, 0, 0.90, 0, 0.15], # Normal
    [3, 30, 4, 1, 0.40, 0, 0.5],  # Suspicious (medium)
])
y_cheat = np.array([0, 1, 0, 1, 0, 1])
cheat_scaler = StandardScaler()
X_cheat_scaled = cheat_scaler.fit_transform(X_cheat)
cheat_detector = SVC(kernel='rbf', probability=True, C=10, random_state=42)
cheat_detector.fit(X_cheat_scaled, y_cheat)

# 6. Q-Learning (Reinforcement Learning) placeholder variables
q_table = np.zeros((100, 5)) # 100 states, 5 actions

# 7. Expression Analyzer (Simple Neural Network Mock)
# Using a dense classification logic via numpy matrix operations to simulate the CNN output
def analyze_expression_mock(landmarks_flat: List[float]) -> Dict[str, float]:
    # Sum coordinates to generate stable mock probabilities based on inputs
    s = sum(landmarks_flat)
    p_conf = abs(np.sin(s))
    p_nerv = abs(np.cos(s))
    p_eng = abs(np.sin(s * 2))
    p_confu = abs(np.cos(s * 2))
    
    total = p_conf + p_nerv + p_eng + p_confu
    if total == 0: total = 1
    return {
        "confident": round(p_conf / total, 3),
        "nervous": round(p_nerv / total, 3),
        "engaged": round(p_eng / total, 3),
        "confused": round(p_confu / total, 3)
    }

# =====================================================================
# PYDANTIC SCHEMAS FOR API INPUTS
# =====================================================================

class DifficultyRequest(BaseModel):
    recent_correct_rate: float
    avg_response_time_ms: float
    streak_correct: int
    streak_wrong: int
    current_difficulty: str # 'easy', 'medium', 'hard'
    topic_mastery_score: float

class ClusteringRequest(BaseModel):
    quiz_score: float
    coding_score: float
    written_score: float
    video_score: float
    speed_score: float

class ScoreRequest(BaseModel):
    quiz_score: float
    code_passed_tests: float # percentage 0-100
    written_quality: float # 0-100
    eye_contact_score: float # 0-100
    speech_clarity_score: float # 0-100
    filler_word_rate: float # words per minute
    response_completeness: float # 0-100

class AnswerClassificationRequest(BaseModel):
    word_count: int
    keyword_coverage: float # 0-1
    sentence_complexity: float # 1-5
    technical_terms_count: int
    structure_score: float # 0-10

class CheatRequest(BaseModel):
    tab_switch_count: int
    focus_loss_duration_sec: float
    keyboard_shortcut_count: int
    copy_paste_count: int
    eye_contact_ratio: float # 0-1
    multiple_faces_detected: int # 0 or 1
    response_similarity_score: float # 0-1

class RLRequest(BaseModel):
    state: int
    action: Optional[int] = None
    reward: Optional[float] = None
    next_state: Optional[int] = None

class ExpressionRequest(BaseModel):
    landmarks: List[float] # Flat list of x,y,z coordinates (468 * 3 = 1404 values)

# =====================================================================
# ENDPOINTS
# =====================================================================

@app.get("/health")
def health():
    return {"status": "ok", "service": "hireready-pk-ml"}

@app.post("/predict-difficulty")
def predict_difficulty(req: DifficultyRequest):
    diff_map = {'easy': 0, 'medium': 1, 'hard': 2}
    curr_diff_val = diff_map.get(req.current_difficulty.lower(), 1)
    
    features = [[
        req.recent_correct_rate,
        req.avg_response_time_ms / 1000.0, # convert to seconds
        req.streak_correct,
        req.streak_wrong,
        curr_diff_val,
        req.topic_mastery_score
    ]]
    pred = int(difficulty_model.predict(features)[0])
    diff_labels = ['easy', 'medium', 'hard']
    return {"suggested_difficulty": diff_labels[pred]}

@app.post("/cluster-candidate")
def cluster_candidate(req: ClusteringRequest):
    features = [[
        req.quiz_score,
        req.coding_score,
        req.written_score,
        req.video_score,
        req.speed_score
    ]]
    cluster_id = int(cluster_model.predict(features)[0])
    
    # Calculate relative percentile mock
    percentiles = [25.0, 55.0, 78.0, 94.0]
    return {
        "skill_level": cluster_labels[cluster_id],
        "cluster_id": cluster_id,
        "percentile": percentiles[cluster_id]
    }

@app.post("/predict-score")
def predict_score(req: ScoreRequest):
    features = [[
        req.quiz_score,
        req.code_passed_tests,
        req.written_quality,
        req.eye_contact_score,
        req.speech_clarity_score,
        req.filler_word_rate,
        req.response_completeness
    ]]
    pred = float(score_predictor.predict(features)[0])
    # bound within 0 - 100
    pred = max(0.0, min(100.0, pred))
    return {"predicted_final_score": round(pred, 2)}

@app.post("/classify-answer")
def classify_answer(req: AnswerClassificationRequest):
    features = [[
        req.word_count,
        req.keyword_coverage,
        req.sentence_complexity,
        req.technical_terms_count,
        req.structure_score
    ]]
    pred = int(quality_model.predict(features)[0])
    return {
        "quality": quality_levels[pred],
        "quality_score": pred * 25 # 0-100 scale
    }

@app.post("/detect-anomaly")
def detect_anomaly(req: CheatRequest):
    features = np.array([[
        req.tab_switch_count,
        req.focus_loss_duration_sec,
        req.keyboard_shortcut_count,
        req.copy_paste_count,
        req.eye_contact_ratio,
        req.multiple_faces_detected,
        req.response_similarity_score
    ]])
    features_scaled = cheat_scaler.transform(features)
    prob = float(cheat_detector.predict_proba(features_scaled)[0][1])
    return {
        "cheating_probability": round(prob, 3),
        "flagged": prob > 0.65,
        "integrity_score": round((1.0 - prob) * 100, 1)
    }

@app.post("/adaptive-rl")
def adaptive_rl(req: RLRequest):
    # Epsilon-greedy action selection
    epsilon = 0.15
    if req.action is None:
        if np.random.random() < epsilon:
            action = int(np.random.randint(5))
        else:
            action = int(np.argmax(q_table[req.state]))
        return {"suggested_action_id": action}
    else:
        # RL update step
        alpha = 0.1
        gamma = 0.9
        reward = req.reward or 0.0
        next_state = req.next_state or 0
        
        q_table[req.state][req.action] += alpha * (
            reward + gamma * np.max(q_table[next_state]) - q_table[req.state][req.action]
        )
        return {"status": "updated"}

@app.post("/analyze-expression")
def analyze_expression(req: ExpressionRequest):
    if len(req.landmarks) < 10:
        raise HTTPException(status_code=400, detail="Invalid landmarks list length")
    
    result = analyze_expression_mock(req.landmarks)
    return result

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
