import React, { useState } from 'react';
import { formatCitation } from '../utils/citations.js';

export default function SourceCard({ source, citationStyle, isSelected, onSelect, onDelete, onUpdate }) {
  const [showCitation, setShowCitation] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [notes, setNotes] = useState(source.notes || '');

  function handleCopyCitation() {
    const citation = formatCitation(source, citationStyle);
    navigator.clipboard.writeText(citation);
    alert('Citation copied to clipboard!');
  }

  function handleSaveNotes() {
    onUpdate(source.id, { notes });
    setIsEditing(false);
  }

  function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  return (
    <div className={`source-card ${isSelected ? 'selected' : ''}`}>
      <div className="source-card-header">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onSelect(source.id)}
          className="source-checkbox"
        />
        <div className="source-info">
          <h3 className="source-title">
            <a href={source.url} target="_blank" rel="noopener noreferrer">
              {source.title || 'Untitled'}
            </a>
          </h3>
          {source.author && <p className="source-author">By {source.author}</p>}
        </div>
      </div>

      {source.description && (
        <p className="source-description">{source.description}</p>
      )}

      <div className="source-meta">
        <span className="meta-item">
          {source.siteName || new URL(source.url).hostname}
        </span>
        {source.publishDate && (
          <span className="meta-item">
            Published: {formatDate(source.publishDate)}
          </span>
        )}
        <span className="meta-item">
          Added: {formatDate(source.dateAdded)}
        </span>
        {source.visitCount > 1 && (
          <span className="meta-item">
            Visited {source.visitCount} times
          </span>
        )}
      </div>

      {source.qualityFlags && source.qualityFlags.length > 0 && (
        <div className="quality-flags">
          {source.qualityFlags.map((flag, i) => (
            <span key={i} className={`flag ${flag.type}`}>
              {flag.message}
            </span>
          ))}
        </div>
      )}

      {source.tags && source.tags.length > 0 && (
        <div className="source-tags">
          {source.tags.map((tag, i) => (
            <span key={i} className="tag">{tag}</span>
          ))}
        </div>
      )}

      <div className="source-notes">
        {isEditing ? (
          <>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes about this source..."
              rows="3"
            />
            <div className="notes-actions">
              <button onClick={handleSaveNotes} className="btn-save">Save</button>
              <button onClick={() => setIsEditing(false)} className="btn-cancel">Cancel</button>
            </div>
          </>
        ) : (
          <>
            {notes ? (
              <p className="notes-text" onClick={() => setIsEditing(true)}>{notes}</p>
            ) : (
              <button onClick={() => setIsEditing(true)} className="btn-add-notes">
                Add notes
              </button>
            )}
          </>
        )}
      </div>

      <div className="source-actions">
        <button onClick={() => setShowCitation(!showCitation)} className="btn-action">
          {showCitation ? 'Hide' : 'Show'} Citation
        </button>
        <button onClick={handleCopyCitation} className="btn-action">
          Copy Citation
        </button>
        <button onClick={() => onDelete(source.id)} className="btn-action danger">
          Delete
        </button>
      </div>

      {showCitation && (
        <div className="citation-box">
          <p>{formatCitation(source, citationStyle)}</p>
        </div>
      )}
    </div>
  );
}
