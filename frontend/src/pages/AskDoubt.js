import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import './AskDoubt.css';

function AskDoubt() {
  const [doubts, setDoubts] = useState([]);
  const [newDoubt, setNewDoubt] = useState({ question: '', description: '', tags: [] });
  const [selectedTags, setSelectedTags] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const { currentUser, token } = useAuth();
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  const tags = ['python', 'javascript', 'math', 'web-development', 'algorithms', 'database', 'react', 'nodejs', 'java', 'cloud', 'html', 'css', 'data-science'];

  useEffect(() => {
    fetchDoubts();
  }, []);

  const fetchDoubts = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/doubts`);
      const data = await response.json();
      
      if (data.success) {
        setDoubts(data.doubts || []);
      }
    } catch (error) {
      console.error('Error fetching doubts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitDoubt = async (e) => {
    e.preventDefault();
    if (!newDoubt.question.trim()) {
      alert('Please enter your question');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/doubts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: newDoubt.question,
          description: newDoubt.description,
          tags: selectedTags
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setNewDoubt({ question: '', description: '', tags: [] });
        setSelectedTags([]);
        await fetchDoubts();
        alert('Your doubt has been posted successfully!');
      } else {
        alert(data.message || 'Failed to post doubt');
      }
    } catch (error) {
      console.error('Error posting doubt:', error);
      alert('Error posting doubt. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitAnswer = async (doubtId) => {
    const answerText = answers[doubtId];
    if (!answerText?.trim()) {
      alert('Please enter your answer');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/doubts/${doubtId}/answers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: answerText })
      });

      const data = await response.json();
      
      if (data.success) {
        setAnswers({ ...answers, [doubtId]: '' });
        await fetchDoubts();
        alert('Answer posted successfully!');
      } else {
        alert(data.message || 'Failed to post answer');
      }
    } catch (error) {
      console.error('Error posting answer:', error);
      alert('Error posting answer. Please try again.');
    }
  };

  const handleResolveDoubt = async (doubtId) => {
    if (!window.confirm('Mark this doubt as resolved?')) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/doubts/${doubtId}/resolve`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const data = await response.json();
      
      if (data.success) {
        await fetchDoubts();
        alert('Doubt marked as resolved!');
      }
    } catch (error) {
      console.error('Error resolving doubt:', error);
      alert('Error resolving doubt. Please try again.');
    }
  };

  const toggleTag = (tag) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else if (diffInHours < 168) {
      return `${Math.floor(diffInHours / 24)}d ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
    }
  };

  const filteredDoubts = doubts.filter(doubt => {
    if (activeFilter === 'resolved' && !doubt.isResolved) return false;
    if (activeFilter === 'unresolved' && doubt.isResolved) return false;

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return (
        doubt.question.toLowerCase().includes(term) ||
        doubt.description.toLowerCase().includes(term) ||
        doubt.tags.some(tag => tag.toLowerCase().includes(term))
      );
    }
    
    return true;
  });

  const getDoubtStats = () => {
    const total = doubts.length;
    const resolved = doubts.filter(d => d.isResolved).length;
    const unresolved = total - resolved;
    
    return { total, resolved, unresolved };
  };

  const stats = getDoubtStats();

  return (
    <div className="ask-doubt-page">
      <header className="topbar">
        <div className="brand">
          <span className="logo">📚</span>
          <Link to="/" className="title">StudyHub</Link>
        </div>
        <nav className="nav">
          <Link to="/notes" className="nav-link">Notes</Link>
          <Link to="/courses" className="nav-link">Courses</Link>
          <Link to="/timetable" className="nav-link">Timetable</Link>
          <a href="https://drive.google.com/drive/folders/1IWg3sxnK0abUSWn3UUJckaoSMRSS19UD" 
             target="_blank" 
             rel="noopener noreferrer" 
             className="nav-link">
            PYQs
          </a>
          <Link to="/ask-doubt" className="nav-link">AskDoubt</Link>
        </nav>
        <div className="actions">
          <div className="user-menu">
            <span className="user-greeting">Hello, {currentUser?.name}</span>
            <Link to="/" className="btn btn-outline">Back to Home</Link>
          </div>
        </div>
      </header>

      <div className="doubt-container">
        <div className="doubt-header">
          <h1>Community Help Forum</h1>
          <p>Ask questions, share knowledge, and help each other learn</p>
        </div>

        {/* Stats Overview */}
        <div className="stats-overview">
          <div className="stat-card">
            <div className="stat-icon">❓</div>
            <div className="stat-info">
              <div className="stat-number">{stats.total}</div>
              <div className="stat-label">Total Questions</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-info">
              <div className="stat-number">{stats.resolved}</div>
              <div className="stat-label">Resolved</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⏳</div>
            <div className="stat-info">
              <div className="stat-number">{stats.unresolved}</div>
              <div className="stat-label">Unresolved</div>
            </div>
          </div>
        </div>

        <div className="doubt-content">
          {/* Ask Doubt Form */}
          <div className="ask-doubt-section">
            <div className="section-header">
              <h2>Ask a Question</h2>
              <div className="section-tip">
                💡 Be specific and include relevant details for better answers
              </div>
            </div>
            
            <form onSubmit={handleSubmitDoubt} className="doubt-form">
              <div className="form-group">
                <label htmlFor="question">Your Question *</label>
                <input
                  type="text"
                  id="question"
                  value={newDoubt.question}
                  onChange={(e) => setNewDoubt({...newDoubt, question: e.target.value})}
                  placeholder="What do you need help with?"
                  required
                  disabled={submitting}
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Additional Details</label>
                <textarea
                  id="description"
                  value={newDoubt.description}
                  onChange={(e) => setNewDoubt({...newDoubt, description: e.target.value})}
                  placeholder="Provide more context about your question. Include code snippets, error messages, or specific concepts you're struggling with."
                  rows="4"
                  disabled={submitting}
                />
                <div className="char-count">
                  {newDoubt.description.length}/500 characters
                </div>
              </div>

              <div className="form-group">
                <label>Add Tags</label>
                <div className="tags-container">
                  {tags.map(tag => (
                    <button
                      key={tag}
                      type="button"
                      className={`tag ${selectedTags.includes(tag) ? 'selected' : ''}`}
                      onClick={() => toggleTag(tag)}
                      disabled={submitting}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
                <div className="selected-tags">
                  {selectedTags.map(tag => (
                    <span key={tag} className="selected-tag">
                      #{tag}
                      <button 
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className="remove-tag"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-accent submit-btn"
                disabled={submitting || !newDoubt.question.trim()}
              >
                {submitting ? (
                  <>
                    <span className="spinner"></span>
                    Posting Question...
                  </>
                ) : (
                  'Post Your Question'
                )}
              </button>
            </form>
          </div>

          {/* Doubts List */}
          <div className="doubts-section">
            <div className="section-header">
              <h2>Community Questions</h2>
              <div className="filters">
                <div className="search-box">
                  <input
                    type="text"
                    placeholder="Search questions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                  />
                  <span className="search-icon">🔍</span>
                </div>
                <div className="filter-buttons">
                  <button 
                    className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setActiveFilter('all')}
                  >
                    All ({stats.total})
                  </button>
                  <button 
                    className={`filter-btn ${activeFilter === 'unresolved' ? 'active' : ''}`}
                    onClick={() => setActiveFilter('unresolved')}
                  >
                    Unresolved ({stats.unresolved})
                  </button>
                  <button 
                    className={`filter-btn ${activeFilter === 'resolved' ? 'active' : ''}`}
                    onClick={() => setActiveFilter('resolved')}
                  >
                    Resolved ({stats.resolved})
                  </button>
                </div>
              </div>
            </div>
            
            {loading ? (
              <div className="loading-doubts">
                <div className="loading-spinner"></div>
                <p>Loading questions...</p>
              </div>
            ) : filteredDoubts.length === 0 ? (
              <div className="empty-doubts">
                <div className="empty-icon">❓</div>
                <h3>No questions found</h3>
                <p>
                  {searchTerm || activeFilter !== 'all' 
                    ? 'Try changing your search or filter criteria'
                    : 'Be the first to ask a question!'
                  }
                </p>
              </div>
            ) : (
              <div className="doubts-grid">
                {filteredDoubts.map(doubt => (
                  <div key={doubt._id} className="doubt-card">
                    <div className="doubt-header-info">
                      <div className="author-info">
                        <span className="author-avatar">{doubt.author.avatar}</span>
                        <div className="author-details">
                          <div className="author-name">{doubt.author.name}</div>
                          <div className="doubt-date">{formatDate(doubt.createdAt)}</div>
                        </div>
                      </div>
                      <div className="doubt-status">
                        {doubt.isResolved ? (
                          <span className="status resolved">
                            <span className="status-icon">✅</span>
                            Resolved
                          </span>
                        ) : (
                          <span className="status pending">
                            <span className="status-icon">⏳</span>
                            Needs Answer
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="doubt-content">
                      <h3 className="doubt-title">{doubt.question}</h3>
                      {doubt.description && (
                        <p className="doubt-description">{doubt.description}</p>
                      )}
                      
                      <div className="doubt-tags">
                        {doubt.tags.map(tag => (
                          <span key={tag} className="doubt-tag">#{tag}</span>
                        ))}
                      </div>
                    </div>

                    {/* Answers Section */}
                    <div className="answers-section">
                      <div className="answers-header">
                        <h4>
                          {doubt.answers.length === 0 ? 'No answers yet' : 
                           `${doubt.answers.length} answer${doubt.answers.length === 1 ? '' : 's'}`}
                        </h4>
                        {!doubt.isResolved && currentUser && (
                          <button 
                            className="btn btn-small resolve-btn"
                            onClick={() => handleResolveDoubt(doubt._id)}
                          >
                            Mark as Resolved
                          </button>
                        )}
                      </div>
                      
                      {doubt.answers.map((answer) => (
                        <div key={answer._id} className="answer-card">
                          <div className="answer-header">
                            <div className="answer-author">
                              <span className="author-avatar">{answer.author.avatar}</span>
                              <span className="author-name">{answer.author.name}</span>
                            </div>
                            <div className="answer-date">
                              {formatDate(answer.createdAt)}
                            </div>
                          </div>
                          <div className="answer-text">{answer.text}</div>
                        </div>
                      ))}

                      {/* Answer Input */}
                      {currentUser && (
                        <div className="answer-form">
                          <textarea
                            placeholder="Write your answer..."
                            value={answers[doubt._id] || ''}
                            onChange={(e) => setAnswers({...answers, [doubt._id]: e.target.value})}
                            rows="3"
                          />
                          <div className="answer-actions">
                            <div className="char-count">
                              {answers[doubt._id]?.length || 0}/1000 characters
                            </div>
                            <button 
                              className="btn btn-primary"
                              onClick={() => handleSubmitAnswer(doubt._id)}
                              disabled={!answers[doubt._id]?.trim()}
                            >
                              Post Answer
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AskDoubt;