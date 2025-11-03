import React, { useState, useEffect } from 'react';
import { formatCitation, CITATION_STYLES } from '../utils/citations.js';
import { getAllSources, getAllConflicts, getSettings, updateSettings, updateSource, getAllTags, addTag, getAllProjects, addProject, addSourceToProject, removeSourceFromProject, getRelatedSources } from '../utils/storage.js';
import { formatReadingTime } from '../utils/metadata-extractor.js';

export default function PopupApp() {
  const [currentPage, setCurrentPage] = useState(null);
  const [currentSource, setCurrentSource] = useState(null);
  const [sources, setSources] = useState([]);
  const [conflicts, setConflicts] = useState([]);
  const [settings, setSettings] = useState(null);
  const [activeTab, setActiveTab] = useState('current'); // current, library, conflicts, settings
  const [citation, setCitation] = useState('');
  const [allTags, setAllTags] = useState([]);
  const [allProjects, setAllProjects] = useState([]);
  const [relatedSources, setRelatedSources] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (currentSource) {
      loadRelatedSources();
    }
  }, [currentSource]);

  async function loadRelatedSources() {
    if (!currentSource) return;

    const related = await getRelatedSources(currentSource.id, 3);
    setRelatedSources(related);
  }

  async function loadData() {
    // Get current page
    chrome.runtime.sendMessage({ action: 'getCurrentTab' }, (response) => {
      if (response && response.metadata) {
        setCurrentPage(response.metadata);

        // Find if this page is already saved as a source
        getAllSources().then(allSources => {
          const existingSource = allSources.find(s => s.url === response.metadata.url);
          setCurrentSource(existingSource);
        });
      }
    });

    // Load sources
    const allSources = await getAllSources();
    setSources(allSources);

    // Load conflicts
    const allConflicts = await getAllConflicts();
    setConflicts(allConflicts);

    // Load settings
    const currentSettings = await getSettings();
    setSettings(currentSettings);

    // Load tags
    const tags = await getAllTags();
    setAllTags(tags);

    // Load projects
    const projects = await getAllProjects();
    setAllProjects(projects);
  }

  function handleGenerateCitation(style) {
    if (currentPage) {
      const formatted = formatCitation(currentPage, style);
      setCitation(formatted);
    }
  }

  function handleCopyCitation() {
    navigator.clipboard.writeText(citation);
    alert('Citation copied to clipboard!');
  }

  function openDashboard() {
    chrome.runtime.sendMessage({ action: 'openDashboard' });
  }

  async function toggleResearchMode() {
    const newSettings = { ...settings, researchMode: !settings.researchMode };
    await updateSettings(newSettings);
    setSettings(newSettings);
    // Reload to refresh tracking
    setTimeout(() => loadData(), 100);
  }

  async function toggleConflictDetection() {
    const newSettings = { ...settings, conflictDetection: !settings.conflictDetection };
    await updateSettings(newSettings);
    setSettings(newSettings);
  }

  async function handleUpdateReadingStatus(status) {
    if (!currentSource) return;

    const updated = await updateSource(currentSource.id, { readingStatus: status });
    setCurrentSource(updated);
    await loadData();
  }

  async function handleToggleTag(tagName) {
    if (!currentSource) return;

    const currentTags = currentSource.tags || [];
    const newTags = currentTags.includes(tagName)
      ? currentTags.filter(t => t !== tagName)
      : [...currentTags, tagName];

    const updated = await updateSource(currentSource.id, { tags: newTags });
    setCurrentSource(updated);
    await loadData();
  }

  async function handleAddNewTag(tagName) {
    if (!tagName.trim()) return;

    await addTag(tagName.trim());
    await loadData();
  }

  async function handleAssignToProject(projectId) {
    if (!currentSource) return;

    // Remove from current project if any
    if (currentSource.projectId) {
      await removeSourceFromProject(currentSource.projectId, currentSource.id);
    }

    // Add to new project
    if (projectId) {
      await addSourceToProject(projectId, currentSource.id);
      await updateSource(currentSource.id, { projectId });
    } else {
      // Unassign from project
      await updateSource(currentSource.id, { projectId: null });
    }

    await loadData();
  }

  async function handleAddNewProject(projectName) {
    if (!projectName.trim()) return;

    await addProject(projectName.trim());
    await loadData();
  }

  if (!settings) {
    return <div className="popup-container loading">Loading...</div>;
  }

  return (
    <div className="popup-container">
      <header className="popup-header">
        <h1>Research Assistant Pro</h1>
        <div className="stats">
          <span className="stat">{sources.length} sources</span>
          {conflicts.length > 0 && (
            <span className="stat conflicts">{conflicts.length} conflicts</span>
          )}
        </div>
      </header>

      {/* Research Mode Toggle - Prominent */}
      <div className={`research-mode-toggle ${settings.researchMode ? 'active' : ''}`}>
        <div className="toggle-content">
          <div className="toggle-info">
            <span className="toggle-label">Research Mode</span>
            <span className="toggle-status">
              {settings.researchMode ? 'ON - Tracking academic sources' : 'OFF - Not tracking'}
            </span>
          </div>
          <button onClick={toggleResearchMode} className="toggle-btn">
            <div className={`toggle-switch ${settings.researchMode ? 'on' : 'off'}`}>
              <div className="toggle-slider"></div>
            </div>
          </button>
        </div>
        {settings.researchMode && (
          <p className="toggle-hint">
            ✓ Auto-tracking PubMed, arXiv, IEEE, and other academic sites
          </p>
        )}
      </div>

      <nav className="popup-nav">
        <button
          className={activeTab === 'current' ? 'active' : ''}
          onClick={() => setActiveTab('current')}
        >
          Current Page
        </button>
        <button
          className={activeTab === 'library' ? 'active' : ''}
          onClick={() => setActiveTab('library')}
        >
          Library
        </button>
        {conflicts.length > 0 && (
          <button
            className={activeTab === 'conflicts' ? 'active' : ''}
            onClick={() => setActiveTab('conflicts')}
          >
            Conflicts
          </button>
        )}
        <button
          className={activeTab === 'settings' ? 'active' : ''}
          onClick={() => setActiveTab('settings')}
        >
          Settings
        </button>
      </nav>

      <div className="popup-content">
        {activeTab === 'current' && (
          <div className="current-page">
            {currentPage ? (
              <>
                <h2>{currentPage.title || 'Untitled'}</h2>
                {currentPage.author && <p className="author">By {currentPage.author}</p>}

                {currentPage.readingTime > 0 && (
                  <div className="reading-time">
                    📖 {formatReadingTime(currentPage.readingTime)} read
                  </div>
                )}

                {currentPage.description && (
                  <p className="description">{currentPage.description}</p>
                )}

                {currentSource && currentSource.summary && (
                  <div className="ai-summary">
                    <h3>AI Summary</h3>
                    <p>{currentSource.summary}</p>
                  </div>
                )}

                {currentSource && currentSource.keyFindings && currentSource.keyFindings.length > 0 && (
                  <div className="key-findings">
                    <h3>Key Findings</h3>
                    {currentSource.keyFindings.map((finding, i) => (
                      <div key={i} className="finding-item">
                        <div className="finding-text">{finding.finding}</div>
                        {finding.significance && (
                          <div className="finding-significance">{finding.significance}</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {currentPage.qualityFlags && currentPage.qualityFlags.length > 0 && (
                  <div className="quality-flags">
                    {currentPage.qualityFlags.map((flag, i) => (
                      <div key={i} className={`flag ${flag.type}`}>
                        {flag.message}
                      </div>
                    ))}
                  </div>
                )}

                {currentSource && (
                  <>
                    <div className="reading-status-section">
                      <h3>Reading Status</h3>
                      <div className="status-buttons">
                        <button
                          className={`status-btn ${currentSource.readingStatus === 'to-read' ? 'active' : ''}`}
                          onClick={() => handleUpdateReadingStatus('to-read')}
                        >
                          To Read
                        </button>
                        <button
                          className={`status-btn ${currentSource.readingStatus === 'reading' ? 'active' : ''}`}
                          onClick={() => handleUpdateReadingStatus('reading')}
                        >
                          Reading
                        </button>
                        <button
                          className={`status-btn ${currentSource.readingStatus === 'completed' ? 'active' : ''}`}
                          onClick={() => handleUpdateReadingStatus('completed')}
                        >
                          ✓ Completed
                        </button>
                      </div>
                    </div>

                    <div className="tags-section">
                      <h3>Tags</h3>
                      <div className="tags-list">
                        {allTags.map(tag => (
                          <button
                            key={tag.id}
                            className={`tag-btn ${currentSource.tags?.includes(tag.name) ? 'active' : ''}`}
                            onClick={() => handleToggleTag(tag.name)}
                          >
                            {tag.name}
                          </button>
                        ))}
                        <button
                          className="tag-btn add-tag"
                          onClick={() => {
                            const tagName = prompt('Enter new tag name:');
                            if (tagName) handleAddNewTag(tagName);
                          }}
                        >
                          + Add Tag
                        </button>
                      </div>
                    </div>

                    <div className="project-section">
                      <h3>Project</h3>
                      <select
                        value={currentSource.projectId || ''}
                        onChange={(e) => handleAssignToProject(e.target.value || null)}
                        className="project-select"
                      >
                        <option value="">No Project</option>
                        {allProjects.map(project => (
                          <option key={project.id} value={project.id}>
                            {project.name}
                          </option>
                        ))}
                      </select>
                      <button
                        className="add-project-btn"
                        onClick={() => {
                          const projectName = prompt('Enter new project name:');
                          if (projectName) handleAddNewProject(projectName);
                        }}
                      >
                        + New Project
                      </button>
                    </div>

                    {relatedSources.length > 0 && (
                      <div className="related-sources-section">
                        <h3>Related Sources</h3>
                        <div className="related-list">
                          {relatedSources.map(source => (
                            <div key={source.id} className="related-item">
                              <div className="related-title">{source.title}</div>
                              {source.author && (
                                <div className="related-author">{source.author}</div>
                              )}
                              <div className="related-connection">
                                {source.tags?.filter(t => currentSource.tags?.includes(t)).length > 0 && (
                                  <span className="connection-badge">Shared tags</span>
                                )}
                                {source.projectId === currentSource.projectId && source.projectId && (
                                  <span className="connection-badge">Same project</span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {!currentSource && (
                  <div className="not-saved-notice">
                    <p>This page is not saved yet. Turn on Research Mode to auto-track, or use "Save to Research Library" from the right-click menu.</p>
                  </div>
                )}

                <div className="citation-section">
                  <h3>Generate Citation</h3>
                  <div className="citation-styles">
                    {CITATION_STYLES.map(style => (
                      <button
                        key={style}
                        onClick={() => handleGenerateCitation(style)}
                        className="style-btn"
                      >
                        {style}
                      </button>
                    ))}
                  </div>

                  {citation && (
                    <div className="citation-output">
                      <p>{citation}</p>
                      <button onClick={handleCopyCitation} className="copy-btn">
                        Copy
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <p className="no-data">No page data available</p>
            )}
          </div>
        )}

        {activeTab === 'library' && (
          <div className="library">
            <div className="library-header">
              <h3>Your Sources ({sources.length})</h3>
              <button onClick={openDashboard} className="open-dashboard-btn">
                Open Full Library
              </button>
            </div>
            <div className="source-list">
              {sources.slice(0, 5).map(source => (
                <div key={source.id} className="source-item">
                  <div className="source-header">
                    <div className="source-title">{source.title}</div>
                    {source.readingStatus && (
                      <span className={`status-badge ${source.readingStatus}`}>
                        {source.readingStatus === 'to-read' ? '📚' : source.readingStatus === 'reading' ? '📖' : '✓'}
                      </span>
                    )}
                  </div>
                  {source.author && <div className="source-author">{source.author}</div>}
                  <div className="source-meta">
                    <span className="source-date">
                      {new Date(source.dateAdded).toLocaleDateString()}
                    </span>
                    {source.readingTime > 0 && (
                      <span className="source-reading-time">
                        • {formatReadingTime(source.readingTime)}
                      </span>
                    )}
                  </div>
                  {source.tags && source.tags.length > 0 && (
                    <div className="source-tags">
                      {source.tags.slice(0, 3).map((tag, i) => (
                        <span key={i} className="tag-badge">{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
            {sources.length > 5 && (
              <button onClick={openDashboard} className="view-all-btn">
                View all {sources.length} sources
              </button>
            )}
          </div>
        )}

        {activeTab === 'conflicts' && (
          <div className="conflicts">
            <h3>Detected Conflicts</h3>
            {conflicts.length > 0 ? (
              <div className="conflict-list">
                {conflicts.slice(0, 3).map(conflict => (
                  <div key={conflict.id} className={`conflict-item severity-${conflict.severity}`}>
                    <div className="conflict-type">{conflict.conflictType}</div>
                    <div className="conflict-explanation">{conflict.explanation}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-data">No conflicts detected</p>
            )}
            <button onClick={openDashboard} className="view-all-btn">
              View in Dashboard
            </button>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="settings">
            <h3>Settings</h3>
            <div className="setting-info-box">
              <p><strong>Research Mode:</strong> Use the toggle above to turn tracking on/off</p>
              <p>Only academic/research domains are tracked (PubMed, arXiv, IEEE, .edu sites, etc.)</p>
            </div>

            <div className="setting-item">
              <label>
                <input
                  type="checkbox"
                  checked={settings.conflictDetection}
                  onChange={toggleConflictDetection}
                />
                <span>Conflict detection</span>
              </label>
              <p className="setting-description">
                Detect contradictions between sources
              </p>
            </div>

            <button onClick={openDashboard} className="open-dashboard-btn">
              More Settings
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
