import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import './Notes.css';

function Notes() {
  const [notes, setNotes] = useState([]);
  const [currentNote, setCurrentNote] = useState({ id: null, title: '', content: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [fontSize, setFontSize] = useState('16px');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const editorRef = useRef(null);
  const { currentUser, token } = useAuth();
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/notes`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      
      if (data.success) {
        setNotes(data.notes || []);
      }
    } catch (error) {
      console.error('Error fetching notes:', error);
      setNotes([
        {
          _id: '1',
          title: 'Welcome to StudyHub Notes',
          content: 'This is your first note. Start organizing your studies!',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ]);
    } finally {
      setLoading(false);
    }
  }, [API_URL, token]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const initializeEditorContent = useCallback(() => {
    if (editorRef.current && !currentNote.content) {
      editorRef.current.innerHTML = '<p>Start typing your note here...</p>';
      setCurrentNote(prev => ({ ...prev, content: editorRef.current.innerHTML }));
    }
  }, [currentNote.content]);

  useEffect(() => {
    if (isEditing && editorRef.current) {
      editorRef.current.focus();
      initializeEditorContent();
    }
  }, [isEditing, initializeEditorContent]); 

  const handleCreateNote = () => {
    const newNote = {
      id: Date.now(),
      title: 'New Note',
      content: '',
      createdAt: new Date().toLocaleDateString()
    };
    setNotes([newNote, ...notes]);
    setCurrentNote(newNote);
    setIsEditing(true);
  };

  const handleSaveNote = async () => {
    if (!currentNote.title.trim()) {
      alert('Note title is required');
      return;
    }

    setSaving(true);
    try {
      const content = editorRef.current ? editorRef.current.innerHTML : currentNote.content;
      
      const noteToSave = {
        ...currentNote,
        content: content
      };

      if (currentNote._id) {
        const updatedNotes = notes.map(note => 
          note._id === currentNote._id ? noteToSave : note
        );
        setNotes(updatedNotes);
      } else {
        const newNoteWithId = {
          ...noteToSave,
          _id: Date.now().toString(),
          createdAt: new Date(),
          updatedAt: new Date()
        };
        const updatedNotes = [newNoteWithId, ...notes.filter(n => n.id !== currentNote.id)];
        setNotes(updatedNotes);
        setCurrentNote(newNoteWithId);
      }
      
      setTimeout(() => {
        alert('Note saved successfully!');
        setIsEditing(false);
      }, 500);
      
    } catch (error) {
      console.error('Error saving note:', error);
      alert('Error saving note. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!window.confirm('Are you sure you want to delete this note?')) {
      return;
    }

    try {
      const updatedNotes = notes.filter(note => note._id !== noteId);
      setNotes(updatedNotes);
      
      if (currentNote._id === noteId) {
        setCurrentNote({ id: null, title: '', content: '' });
        setIsEditing(false);
      }
      
      alert('Note deleted successfully!');
    } catch (error) {
      console.error('Error deleting note:', error);
      alert('Error deleting note. Please try again.');
    }
  };

  const handleFormatText = (command, value = null) => {
    if (!editorRef.current) return;
    
    editorRef.current.focus();
    
    try {
      const selection = window.getSelection();
      
      if (command !== 'insertUnorderedList' && command !== 'insertOrderedList') {
        if (selection.toString().length === 0) {
          alert('Please select some text to format');
          return;
        }
      }

      document.execCommand(command, false, value);
      
      const newContent = editorRef.current.innerHTML;
      setCurrentNote(prev => ({ ...prev, content: newContent }));
      
    } catch (error) {
      console.error('Error formatting text:', error);
      alert('Error applying formatting. Please try again.');
    }
  };

  const handleInsertList = (type) => {
    if (!editorRef.current) return;
    
    editorRef.current.focus();
    
    try {
      const selection = window.getSelection();
      if (selection.toString().length === 0) {
        const listHTML = type === 'bullet' 
          ? '<ul><li>First item</li><li>Second item</li><li>Third item</li></ul>'
          : '<ol><li>First item</li><li>Second item</li><li>Third item</li></ol>';
        
        document.execCommand('insertHTML', false, listHTML);
      } else {
        const command = type === 'bullet' ? 'insertUnorderedList' : 'insertOrderedList';
        document.execCommand(command, false, null);
      }
      
      const newContent = editorRef.current.innerHTML;
      setCurrentNote(prev => ({ ...prev, content: newContent }));
      
    } catch (error) {
      console.error('Error inserting list:', error);
      const listHTML = type === 'bullet' 
        ? '<ul><li>First item</li><li>Second item</li><li>Third item</li></ul>'
        : '<ol><li>First item</li><li>Second item</li><li>Third item</li></ol>';
      
      document.execCommand('insertHTML', false, listHTML);
      
      const newContent = editorRef.current.innerHTML;
      setCurrentNote(prev => ({ ...prev, content: newContent }));
    }
  };

  const handleClearFormatting = () => {
    if (!editorRef.current) return;
    
    editorRef.current.focus();
    
    try {
      document.execCommand('removeFormat', false, null);
      document.execCommand('unlink', false, null);
      
      const newContent = editorRef.current.innerHTML;
      setCurrentNote(prev => ({ ...prev, content: newContent }));
      
    } catch (error) {
      console.error('Error clearing formatting:', error);
    }
  };

  const handleEditorChange = () => {
    if (editorRef.current) {
      const newContent = editorRef.current.innerHTML;
      setCurrentNote(prev => ({ ...prev, content: newContent }));
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPreviewText = (content) => {
    const plainText = content.replace(/<[^>]*>/g, '');
    return plainText.substring(0, 100) + (plainText.length > 100 ? '...' : '');
  };

  return (
    <div className="notes-page">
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

      <div className="notes-container">
        {/* Sidebar */}
        <div className="notes-sidebar">
          <div className="sidebar-header">
            <h2>My Notes</h2>
            <button className="btn btn-primary" onClick={handleCreateNote} disabled={saving}>
              + New Note
            </button>
          </div>
          
          {loading ? (
            <div className="loading-notes">Loading notes...</div>
          ) : (
            <div className="notes-list">
              {notes.map(note => (
                <div 
                  key={note._id || note.id} 
                  className={`note-item ${currentNote._id === note._id ? 'active' : ''}`}
                  onClick={() => {
                    setCurrentNote(note);
                    setIsEditing(true);
                  }}
                >
                  <div className="note-header">
                    <div className="note-title">{note.title || "Untitled"}</div>
                    <button 
                      className="btn-delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteNote(note._id);
                      }}
                      disabled={saving}
                    >
                      🗑️
                    </button>
                  </div>
                  <div className="note-preview">
                    {getPreviewText(note.content) || 'No content...'}
                  </div>
                  <div className="note-date">
                    {formatDate(note.updatedAt || note.createdAt || new Date())}
                  </div>
                </div>
              ))}
              
              {notes.length === 0 && (
                <div className="empty-notes">
                  <div className="empty-icon">📝</div>
                  <h3>No notes yet</h3>
                  <p>Create your first note to get started</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Editor */}
        <div className="notes-editor">
          {isEditing ? (
            <div className="editor-container">
              <div className="editor-toolbar">
                <div className="toolbar-group">
                  <label>Font Size:</label>
                  <select 
                    value={fontSize} 
                    onChange={(e) => {
                      setFontSize(e.target.value);
                      if (editorRef.current) {
                        editorRef.current.style.fontSize = e.target.value;
                      }
                    }}
                    className="toolbar-select"
                    disabled={saving}
                  >
                    <option value="14px">Small</option>
                    <option value="16px">Medium</option>
                    <option value="18px">Large</option>
                    <option value="20px">X-Large</option>
                  </select>
                </div>
                
                <div className="toolbar-group">
                  <button 
                    type="button"
                    className="toolbar-btn"
                    onClick={() => handleFormatText('bold')}
                    disabled={saving}
                    title="Bold (Ctrl+B)"
                  >
                    <strong>B</strong>
                  </button>
                  <button 
                    type="button"
                    className="toolbar-btn"
                    onClick={() => handleFormatText('italic')}
                    disabled={saving}
                    title="Italic (Ctrl+I)"
                  >
                    <em>I</em>
                  </button>
                  <button 
                    type="button"
                    className="toolbar-btn"
                    onClick={() => handleFormatText('underline')}
                    disabled={saving}
                    title="Underline (Ctrl+U)"
                  >
                    <u>U</u>
                  </button>
                </div>

                <div className="toolbar-group">
                  <button 
                    type="button"
                    className="toolbar-btn"
                    onClick={() => handleInsertList('bullet')}
                    disabled={saving}
                    title="Bullet List"
                  >
                    • List
                  </button>
                  <button 
                    type="button"
                    className="toolbar-btn"
                    onClick={() => handleInsertList('number')}
                    disabled={saving}
                    title="Numbered List"
                  >
                    1. List
                  </button>
                </div>

                <div className="toolbar-group">
                  <button 
                    type="button"
                    className="toolbar-btn"
                    onClick={handleClearFormatting}
                    disabled={saving}
                    title="Clear Formatting"
                  >
                    🧹 Clear
                  </button>
                </div>
                
                <div className="toolbar-actions">
                  <button 
                    className="btn btn-outline" 
                    onClick={() => setIsEditing(false)}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button 
                    className="btn btn-primary" 
                    onClick={handleSaveNote}
                    disabled={saving}
                  >
                    {saving ? 'Saving...' : 'Save Note'}
                  </button>
                </div>
              </div>
              
              <input
                type="text"
                placeholder="Note Title"
                value={currentNote.title}
                onChange={(e) => setCurrentNote({...currentNote, title: e.target.value})}
                className="note-title-input"
                disabled={saving}
              />
              
              <div className="formatting-help">
                <small>
                  <strong>How to use:</strong> Select text and click formatting buttons. 
                  For lists, click the list buttons to insert sample lists.
                </small>
              </div>
              
              <div
                ref={editorRef}
                className="note-content-editor"
                contentEditable={!saving}
                dangerouslySetInnerHTML={{ __html: currentNote.content }}
                onInput={handleEditorChange}
                style={{ fontSize: fontSize }}
                placeholder="Start writing your note... Select text and use the formatting tools above."
                disabled={saving}
              />
            </div>
          ) : (
            <div className="editor-placeholder">
              <div className="placeholder-content">
                <div className="placeholder-icon">📝</div>
                <h3>Select a note or create a new one</h3>
                <p>Start organizing your thoughts and knowledge with our rich text editor</p>
                <div className="placeholder-features">
                  <div className="feature">
                    <span>🔤</span> Rich Text Formatting
                  </div>
                  <div className="feature">
                    <span>📋</span> Lists & Bullet Points
                  </div>
                  <div className="feature">
                    <span>💾</span> Auto Save
                  </div>
                </div>
                <button 
                  className="btn btn-primary" 
                  onClick={handleCreateNote}
                  disabled={saving}
                >
                  Create Your First Note
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Notes;