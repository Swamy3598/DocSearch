import React, { useState, useRef, useEffect } from "react";
import api from "../api";

export default function ChatTab({ user, onLogout }) {
  const [query, setQuery] = useState("");
  const [conversations, setConversations] = useState(() => {
    return JSON.parse(localStorage.getItem(`conversations_${user?.email}`) || '[{"id": 1, "title": "New chat", "messages": []}]');
  });
  const [currentConvId, setCurrentConvId] = useState(1);
  const [sending, setSending] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const currentConv = conversations.find(c => c.id === currentConvId) || conversations[0];

  useEffect(() => {
    localStorage.setItem(`conversations_${user?.email}`, JSON.stringify(conversations));
  }, [conversations, user?.email]);

  // Load chat history from backend on mount
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/chat/history');
        // History is now loaded from backend - optional: merge with localStorage
        // For now, we keep localStorage as primary source of truth
      } catch (err) {
        console.log('History fetch optional:', err);
      }
    };
    
    if (user?.email) {
      fetchHistory();
    }
  }, [user?.email]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSend = async () => {
    if (!query.trim() || sending) return;

    const userMessage = { role: 'user', text: query, ts: Date.now() };
    
    setConversations(prev => prev.map(conv => 
      conv.id === currentConvId 
        ? { ...conv, messages: [...conv.messages, userMessage], title: conv.messages.length === 0 ? query.slice(0, 30) + '...' : conv.title }
        : conv
    ));

    const userQuery = query;
    setQuery("");
    setSending(true);

    try {
      const res = await api.post('/chat', { query: userQuery });
      const answer = res.data.answer || 'No answer received';
      const botMessage = { role: 'bot', text: answer, ts: Date.now() };
      
      setConversations(prev => prev.map(conv => 
        conv.id === currentConvId 
          ? { ...conv, messages: [...conv.messages, botMessage] }
          : conv
      ));
    } catch (err) {
      const errorMsg = err?.response?.data?.error || err.message || 'An error occurred';
      const botMessage = { role: 'bot', text: '❌ ' + errorMsg, ts: Date.now() };
      
      setConversations(prev => prev.map(conv => 
        conv.id === currentConvId 
          ? { ...conv, messages: [...conv.messages, botMessage] }
          : conv
      ));
    } finally {
      setSending(false);
      setTimeout(scrollToBottom, 100);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const createNewChat = () => {
    const newId = Math.max(...conversations.map(c => c.id)) + 1;
    setConversations(prev => [{ id: newId, title: 'New chat', messages: [] }, ...prev]);
    setCurrentConvId(newId);
  };

  const deleteConversation = (id) => {
    if (conversations.length === 1) return;
    setConversations(prev => prev.filter(c => c.id !== id));
    if (currentConvId === id) {
      setCurrentConvId(conversations.find(c => c.id !== id).id);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingDoc(true);
    setUploadStatus(null);

    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/docs/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadStatus('✅ Document uploaded: ' + file.name);
      setTimeout(() => setUploadStatus(null), 3000);
    } catch (err) {
      setUploadStatus('❌ Upload failed: ' + (err?.response?.data?.error || err.message));
    } finally {
      setUploadingDoc(false);
      e.target.value = '';
    }
  };

  return (
    <div className="chatgpt-container">
      {/* Sidebar */}
      <div className={`chatgpt-sidebar ${showSidebar ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <button className="btn-new-chat" onClick={createNewChat}>
            <span className="icon">✏️</span> New chat
          </button>
        </div>

        <div className="sidebar-content">
          <div className="chat-list">
            {conversations.map(conv => (
              <div 
                key={conv.id}
                className={`chat-item ${conv.id === currentConvId ? 'active' : ''}`}
                onClick={() => setCurrentConvId(conv.id)}
              >
                <div className="chat-item-content">
                  <span className="chat-icon">💬</span>
                  <span className="chat-title">{conv.title}</span>
                </div>
                {conversations.length > 1 && (
                  <button 
                    className="btn-delete-chat"
                    onClick={(e) => { e.stopPropagation(); deleteConversation(conv.id); }}
                  >
                    🗑️
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="sidebar-footer">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            style={{ display: 'none' }}
            accept=".pdf,.txt,.md,.html"
          />
          <button className="sidebar-btn" onClick={() => fileInputRef.current?.click()}>
            <span className="icon">📄</span> Upload Document
          </button>
          <button className="sidebar-btn" onClick={onLogout}>
            <span className="icon">👤</span> {user.username}
          </button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="chatgpt-main">
        <div className="chatgpt-header">
          <button className="btn-toggle-sidebar" onClick={() => setShowSidebar(!showSidebar)}>
            ☰
          </button>
          <div className="header-title">Reaidy.io</div>
          <div className="header-spacer"></div>
        </div>

        {uploadStatus && (
          <div className="upload-toast">{uploadStatus}</div>
        )}

        <div className="chatgpt-messages">
          {currentConv.messages.length === 0 ? (
            <div className="welcome-screen">
              <h1>What's on the agenda today?</h1>
              <div className="tagline-container">
                <p className="tagline">✨ Learn 1% Daily, Grow Exponentially ✨</p>
                <p className="subtitle">Master any topic by uploading documents and asking intelligent questions</p>
              </div>
            </div>
          ) : (
            currentConv.messages.map((msg, idx) => (
              <div key={idx} className={`chat-message-row ${msg.role}`}>
                <div className="message-wrapper">
                  <div className="message-avatar">
                    {msg.role === 'user' ? '👤' : '🤖'}
                  </div>
                  <div className="message-content">
                    <div className="message-text">{msg.text}</div>
                  </div>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="chatgpt-input-area">
          <div className="input-wrapper">
            <button className="btn-attach">+</button>
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask anything"
              rows="1"
            />
            <button className="btn-send-circle" onClick={handleSend} disabled={sending || !query.trim()}>
              ↑
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
