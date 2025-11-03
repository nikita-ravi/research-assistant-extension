import React from 'react';

export default function ConflictPanel({ conflicts, sources }) {
  function getSourceById(sourceId) {
    return sources.find(s => s.id === sourceId);
  }

  function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  return (
    <div className="conflict-panel">
      <div className="conflict-header">
        <h2>Detected Conflicts</h2>
        <p className="conflict-subtitle">
          AI has identified potential contradictions between your sources
        </p>
      </div>

      <div className="conflict-list">
        {conflicts.length > 0 ? (
          conflicts.map(conflict => {
            const source1 = getSourceById(conflict.source1Id);
            const source2 = getSourceById(conflict.source2Id);

            if (!source1 || !source2) return null;

            return (
              <div key={conflict.id} className={`conflict-card severity-${conflict.severity}`}>
                <div className="conflict-card-header">
                  <span className={`severity-badge ${conflict.severity}`}>
                    {conflict.severity} severity
                  </span>
                  <span className="conflict-type">{conflict.conflictType}</span>
                </div>

                <div className="conflict-explanation">
                  <h4>What's conflicting:</h4>
                  <p>{conflict.explanation}</p>
                </div>

                <div className="conflict-sources">
                  <div className="conflict-source">
                    <h5>Source 1</h5>
                    <a href={source1.url} target="_blank" rel="noopener noreferrer">
                      <div className="source-title">{source1.title}</div>
                    </a>
                    {source1.author && <div className="source-author">By {source1.author}</div>}
                    <div className="source-meta">{source1.siteName || new URL(source1.url).hostname}</div>
                  </div>

                  <div className="conflict-divider">
                    <span>⚠️ CONFLICTS WITH</span>
                  </div>

                  <div className="conflict-source">
                    <h5>Source 2</h5>
                    <a href={source2.url} target="_blank" rel="noopener noreferrer">
                      <div className="source-title">{source2.title}</div>
                    </a>
                    {source2.author && <div className="source-author">By {source2.author}</div>}
                    <div className="source-meta">{source2.siteName || new URL(source2.url).hostname}</div>
                  </div>
                </div>

                <div className="conflict-footer">
                  <span className="conflict-detected">
                    Detected {formatDate(conflict.detectedAt)}
                  </span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="conflict-empty">
            <h3>No conflicts detected</h3>
            <p>Your sources appear to be consistent with each other!</p>
          </div>
        )}
      </div>
    </div>
  );
}
