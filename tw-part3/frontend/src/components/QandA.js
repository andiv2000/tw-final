import React, { useState, useEffect } from 'react';
import '../styles/QandA.css';

function QandA({ messages, event, user, onAnswerQuestion }) {
  const [expandedAnswers, setExpandedAnswers] = useState({});
  const [filterAnswered, setFilterAnswered] = useState(false);

  const qaMessages = messages.filter(m => m.message_type === 'qa');
  const unansweredQuestions = qaMessages.filter(m => !m.question_answered);
  const answeredQuestions = qaMessages.filter(m => m.question_answered);

  const displayedQuestions = filterAnswered ? answeredQuestions : unansweredQuestions;

  const toggleAnswerExpand = (messageId) => {
    setExpandedAnswers(prev => ({
      ...prev,
      [messageId]: !prev[messageId]
    }));
  };

  const isOrganizer = user && event && user.id === event.organizer_id;

  return (
    <div className="qanda-container">
      <div className="qanda-header">
        <h3>Q&A Section</h3>
        <div className="qanda-stats">
          <span className="stat-badge">{unansweredQuestions.length} Pending</span>
          <span className="stat-badge answered">{answeredQuestions.length} Answered</span>
        </div>
      </div>

      <div className="qanda-filters">
        <label>
          <input
            type="checkbox"
            checked={filterAnswered}
            onChange={(e) => setFilterAnswered(e.target.checked)}
          />
          Show answered questions only
        </label>
      </div>

      {displayedQuestions.length === 0 ? (
        <div className="empty-state">
          <p>
            {filterAnswered 
              ? 'No answered questions yet' 
              : 'No unanswered questions. Feel free to ask!'}
          </p>
        </div>
      ) : (
        <div className="questions-list">
          {displayedQuestions.map((question) => (
            <div key={question.id} className={`question-item ${question.question_answered ? 'answered' : 'pending'}`}>
              <div className="question-header">
                <div className="question-meta">
                  <div className="asker-info">
                    <strong>{question.sender?.full_name || 'Anonymous'}</strong>
                    <span className="timestamp">
                      {new Date(question.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  {question.question_answered && (
                    <span className="badge-answered">✓ Answered</span>
                  )}
                </div>
              </div>

              <div className="question-content">
                <p className="question-text">{question.content}</p>
              </div>

              {question.question_answered && (
                <div className="question-answer-section">
                  <button
                    className="expand-answer-btn"
                    onClick={() => toggleAnswerExpand(question.id)}
                  >
                    {expandedAnswers[question.id] ? '▼' : '▶'} Organizer's Answer
                  </button>
                  {expandedAnswers[question.id] && (
                    <div className="answer-content">
                      <p>{question.answer_content}</p>
                    </div>
                  )}
                </div>
              )}

              {!question.question_answered && isOrganizer && (
                <div className="answer-form">
                  <textarea
                    placeholder="Write your answer here..."
                    className="answer-input"
                    rows="3"
                    id={`answer-${question.id}`}
                  />
                  <button
                    className="btn-answer"
                    onClick={() => {
                      const textarea = document.getElementById(`answer-${question.id}`);
                      if (textarea.value.trim()) {
                        onAnswerQuestion(question.id, textarea.value);
                        textarea.value = '';
                      }
                    }}
                  >
                    Post Answer
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default QandA;
