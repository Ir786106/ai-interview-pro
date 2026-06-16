import React from "react";

export default function ScoreBadge({ score }) {
  const value = typeof score === "number" ? score : 0;
  return <span className={`score-badge ${value >= 75 ? "good" : value >= 55 ? "mid" : "low"}`}>{value}%</span>;
}
