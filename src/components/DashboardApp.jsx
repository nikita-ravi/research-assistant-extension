import React, { useState, useEffect } from 'react';
import {
  getAllSources,
  getAllConflicts,
  deleteSource,
  updateSource,
  searchSources,
  getAllTags,
  addTag,
} from '../utils/storage.js';
import { formatCitation, exportBibliography, CITATION_STYLES } from '../utils/citations.js';
import SourceCard from './SourceCard';
import Timeline from './Timeline';
import ConflictPanel from './ConflictPanel';

export default function DashboardApp() {
  const [sources, setSources] = useState([]);
  const [filteredSources, setFilteredSources] = useState([]);
  const [conflicts, setConflicts] = useState([]);
  const [tags, setTags] = useState([]);
  const [activeView, setActiveView] = useState('library'); // library, timeline, conflicts
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState(null);
  const [citationStyle, setCitationStyle] = useState('APA');
  const [selectedSources, setSelectedSources] = useState(new Set());

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterSources();
  }, [sources, searchQuery, selectedTag]);

  async function loadData() {
    const allSources = await getAllSources();
    setSources(allSources);
    setFilteredSources(allSources);

    const allConflicts = await getAllConflicts();
    setConflicts(allConflicts);

    const allTags = await getAllTags();
    setTags(allTags);
  }

  async function filterSources() {
    let filtered = sources;

    // Filter by search query
    if (searchQuery) {
      filtered = await searchSources(searchQuery);
    }

    // Filter by tag
    if (selectedTag) {
      filtered = filtered.filter(source =>
        source.tags && source.tags.includes(selectedTag)
      );
    }

    // Sort by date (newest first)
    filtered.sort((a, b) => new Date(b.dateAdded) - new Date(b.dateAdded));

    setFilteredSources(filtered);
  }

  async function handleDeleteSource(sourceId) {
    if (confirm('Are you sure you want to delete this source?')) {
      await deleteSource(sourceId);
      await loadData();
    }
  }

  async function handleUpdateSource(sourceId, updates) {
    await updateSource(sourceId, updates);
    await loadData();
  }

  function handleSelectSource(sourceId) {
    const newSelected = new Set(selectedSources);
    if (newSelected.has(sourceId)) {
      newSelected.delete(sourceId);
    } else {
      newSelected.add(sourceId);
    }
    setSelectedSources(newSelected);
  }

  function handleExportBibliography() {
    const sourcesToExport = selectedSources.size > 0
      ? sources.filter(s => selectedSources.has(s.id))
      : filteredSources;

    const bibliography = exportBibliography(sourcesToExport, citationStyle);

    // Download as text file
    const blob = new Blob([bibliography], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bibliography-${citationStyle}-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleExportJSON() {
    const sourcesToExport = selectedSources.size > 0
      ? sources.filter(s => selectedSources.has(s.id))
      : filteredSources;

    const json = JSON.stringify(sourcesToExport, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `research-sources-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Research Library</h1>
          <div className="header-stats">
            <span className="stat">{sources.length} Sources</span>
            {conflicts.length > 0 && (
              <span className="stat conflicts">{conflicts.length} Conflicts</span>
            )}
          </div>
        </div>

        <nav className="dashboard-nav">
          <button
            className={activeView === 'library' ? 'active' : ''}
            onClick={() => setActiveView('library')}
          >
            Library
          </button>
          <button
            className={activeView === 'timeline' ? 'active' : ''}
            onClick={() => setActiveView('timeline')}
          >
            Timeline
          </button>
          {conflicts.length > 0 && (
            <button
              className={activeView === 'conflicts' ? 'active' : ''}
              onClick={() => setActiveView('conflicts')}
            >
              Conflicts ({conflicts.length})
            </button>
          )}
        </nav>
      </header>

      <div className="dashboard-main">
        {activeView === 'library' && (
          <>
            <div className="toolbar">
              <div className="search-box">
                <input
                  type="text"
                  placeholder="Search sources..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="filters">
                {tags.length > 0 && (
                  <select
                    value={selectedTag || ''}
                    onChange={(e) => setSelectedTag(e.target.value || null)}
                  >
                    <option value="">All Tags</option>
                    {tags.map(tag => (
                      <option key={tag.id} value={tag.name}>{tag.name}</option>
                    ))}
                  </select>
                )}

                <select value={citationStyle} onChange={(e) => setCitationStyle(e.target.value)}>
                  {CITATION_STYLES.map(style => (
                    <option key={style} value={style}>{style}</option>
                  ))}
                </select>
              </div>

              <div className="actions">
                <button onClick={handleExportBibliography} className="btn-primary">
                  Export Bibliography
                </button>
                <button onClick={handleExportJSON} className="btn-secondary">
                  Export JSON
                </button>
              </div>
            </div>

            {selectedSources.size > 0 && (
              <div className="selection-banner">
                <span>{selectedSources.size} sources selected</span>
                <button onClick={() => setSelectedSources(new Set())}>Clear</button>
              </div>
            )}

            <div className="source-grid">
              {filteredSources.length > 0 ? (
                filteredSources.map(source => (
                  <SourceCard
                    key={source.id}
                    source={source}
                    citationStyle={citationStyle}
                    isSelected={selectedSources.has(source.id)}
                    onSelect={handleSelectSource}
                    onDelete={handleDeleteSource}
                    onUpdate={handleUpdateSource}
                  />
                ))
              ) : (
                <div className="empty-state">
                  <h3>No sources found</h3>
                  <p>
                    {searchQuery || selectedTag
                      ? 'Try adjusting your filters'
                      : 'Start browsing the web to automatically track sources!'}
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {activeView === 'timeline' && (
          <Timeline sources={sources} />
        )}

        {activeView === 'conflicts' && (
          <ConflictPanel conflicts={conflicts} sources={sources} />
        )}
      </div>
    </div>
  );
}
