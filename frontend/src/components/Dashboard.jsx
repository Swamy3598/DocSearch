import React, { useState, useEffect } from "react";
import api from "../api";

export default function Dashboard({ user }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const res = await api.get('/docs');
      setFiles(res.data || []);
      setError(null);
    } catch (err) {
      if (err?.response?.status === 401) {
        setError('Not authenticated');
      } else {
        setError(err?.response?.data?.error || 'Failed to load documents');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setUploadStatus(null);
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setUploadStatus(null);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/docs/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadStatus('✅ ' + (res.data.message || 'Document uploaded successfully'));
      setFile(null);
      fetchFiles();
    } catch (err) {
      setError(err?.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <h1>My Documents</h1>
        <div className="upload-section">
          <input
            type="file"
            id="doc-upload"
            onChange={handleFileChange}
            style={{ display: 'none' }}
            accept=".pdf,.txt,.md,.html"
          />
          <label htmlFor="doc-upload" className="btn-upload-label">
            📄 Upload Document
          </label>
          {file && (
            <div className="upload-controls">
              <span className="file-selected">{file.name}</span>
              <button className="btn-primary" onClick={handleUpload} disabled={uploading}>
                {uploading ? 'Uploading...' : 'Confirm Upload'}
              </button>
            </div>
          )}
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {uploadStatus && <div className="success-banner">{uploadStatus}</div>}

      <div className="documents-panel">
        {loading ? (
          <div className="empty-state">Loading documents...</div>
        ) : files.length === 0 ? (
          <div className="empty-state">
            <p>No documents uploaded yet.</p>
            <p>Upload a PDF or TXT file to get started!</p>
          </div>
        ) : (
          <div className="document-list">
            {files.map((filename, idx) => (
              <div key={idx} className="document-item">
                <div className="doc-icon">📄</div>
                <div className="doc-name">{filename}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
