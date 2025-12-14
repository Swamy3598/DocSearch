import React, { useState, useEffect } from "react";

export default function HistoryTab({ user }) {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('ri_history') || '[]');
    setHistory(stored);
  }, []);

  const clearHistory = () => {
    if (confirm('Are you sure you want to clear all history?')) {
      localStorage.removeItem('ri_history');
      setHistory([]);
    }
  };

  return (
    <div className="history-container">
      <div className="history-header-section">
        <h2>📋 Query History</h2>
        <p>View your previous questions and answers</p>
        {history.length > 0 && (
          <button className="btn-clear" onClick={clearHistory}>Clear History</button>
        )}
      </div>

      <div className="history-content">
        {history.length === 0 ? (
          <div className="empty-history">
            <p>No query history yet.</p>
            <p>Start asking questions in the Chat section!</p>
          </div>
        ) : (
          <div className="history-list">
            {history.map((item, idx) => (
              <div key={idx} className="history-entry">
                <div className="history-question">
                  <strong>Q:</strong> {item.question}
                </div>
                <div className="history-answer">
                  <strong>A:</strong> {item.answer}
                </div>
                <div className="history-meta">
                  {new Date(item.ts).toLocaleString()}
                  {item.references && item.references.length > 0 && (
                    <span className="ref-count"> • {item.references.length} reference(s)</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
