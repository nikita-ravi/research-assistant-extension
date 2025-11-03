// Storage utility for managing research sources and data

export const StorageKeys = {
  SOURCES: 'research_sources',
  TAGS: 'research_tags',
  PROJECTS: 'research_projects',
  HIGHLIGHTS: 'research_highlights',
  CONFLICTS: 'research_conflicts',
  SETTINGS: 'research_settings',
};

// Get all sources
export async function getAllSources() {
  const result = await chrome.storage.local.get(StorageKeys.SOURCES);
  return result[StorageKeys.SOURCES] || [];
}

// Get a single source by ID
export async function getSource(sourceId) {
  const sources = await getAllSources();
  return sources.find(s => s.id === sourceId);
}

// Save a new source
export async function saveSource(source) {
  const sources = await getAllSources();

  // Check if source already exists (by URL)
  const existingIndex = sources.findIndex(s => s.url === source.url);

  if (existingIndex >= 0) {
    // Update existing source
    sources[existingIndex] = {
      ...sources[existingIndex],
      ...source,
      lastVisited: new Date().toISOString(),
      visitCount: (sources[existingIndex].visitCount || 1) + 1,
    };
  } else {
    // Add new source
    const newSource = {
      ...source,
      id: generateId(),
      dateAdded: new Date().toISOString(),
      lastVisited: new Date().toISOString(),
      visitCount: 1,
      tags: source.tags || [],
      notes: source.notes || '',
      highlights: source.highlights || [],
      readingStatus: source.readingStatus || 'to-read', // to-read, reading, completed
      readingTime: source.readingTime || 0,
      projectId: source.projectId || null,
      summary: source.summary || null,
      keyFindings: source.keyFindings || [],
    };
    sources.push(newSource);
  }

  await chrome.storage.local.set({ [StorageKeys.SOURCES]: sources });
  return sources[existingIndex] || sources[sources.length - 1];
}

// Update an existing source
export async function updateSource(sourceId, updates) {
  const sources = await getAllSources();
  const index = sources.findIndex(s => s.id === sourceId);

  if (index >= 0) {
    sources[index] = { ...sources[index], ...updates };
    await chrome.storage.local.set({ [StorageKeys.SOURCES]: sources });
    return sources[index];
  }

  return null;
}

// Delete a source
export async function deleteSource(sourceId) {
  const sources = await getAllSources();
  const filtered = sources.filter(s => s.id !== sourceId);
  await chrome.storage.local.set({ [StorageKeys.SOURCES]: filtered });
}

// Get all tags
export async function getAllTags() {
  const result = await chrome.storage.local.get(StorageKeys.TAGS);
  return result[StorageKeys.TAGS] || [];
}

// Add a new tag
export async function addTag(tagName, color = '#3B82F6') {
  const tags = await getAllTags();

  if (!tags.find(t => t.name === tagName)) {
    tags.push({
      id: generateId(),
      name: tagName,
      color,
      createdAt: new Date().toISOString(),
    });
    await chrome.storage.local.set({ [StorageKeys.TAGS]: tags });
  }

  return tags;
}

// Get all projects
export async function getAllProjects() {
  const result = await chrome.storage.local.get(StorageKeys.PROJECTS);
  return result[StorageKeys.PROJECTS] || [];
}

// Add a new project
export async function addProject(projectName, description = '') {
  const projects = await getAllProjects();

  const newProject = {
    id: generateId(),
    name: projectName,
    description,
    createdAt: new Date().toISOString(),
    sourceIds: [],
  };

  projects.push(newProject);
  await chrome.storage.local.set({ [StorageKeys.PROJECTS]: projects });

  return newProject;
}

// Add source to project
export async function addSourceToProject(projectId, sourceId) {
  const projects = await getAllProjects();
  const project = projects.find(p => p.id === projectId);

  if (project && !project.sourceIds.includes(sourceId)) {
    project.sourceIds.push(sourceId);
    await chrome.storage.local.set({ [StorageKeys.PROJECTS]: projects });
  }
}

// Remove source from project
export async function removeSourceFromProject(projectId, sourceId) {
  const projects = await getAllProjects();
  const project = projects.find(p => p.id === projectId);

  if (project) {
    project.sourceIds = project.sourceIds.filter(id => id !== sourceId);
    await chrome.storage.local.set({ [StorageKeys.PROJECTS]: projects });
  }
}

// Update project
export async function updateProject(projectId, updates) {
  const projects = await getAllProjects();
  const index = projects.findIndex(p => p.id === projectId);

  if (index >= 0) {
    projects[index] = { ...projects[index], ...updates };
    await chrome.storage.local.set({ [StorageKeys.PROJECTS]: projects });
    return projects[index];
  }

  return null;
}

// Delete project
export async function deleteProject(projectId) {
  const projects = await getAllProjects();
  const filtered = projects.filter(p => p.id !== projectId);
  await chrome.storage.local.set({ [StorageKeys.PROJECTS]: filtered });
}

// Save a highlight
export async function saveHighlight(sourceId, highlight) {
  const result = await chrome.storage.local.get(StorageKeys.HIGHLIGHTS);
  const highlights = result[StorageKeys.HIGHLIGHTS] || [];

  const newHighlight = {
    id: generateId(),
    sourceId,
    text: highlight.text,
    context: highlight.context,
    createdAt: new Date().toISOString(),
    color: highlight.color || 'yellow',
  };

  highlights.push(newHighlight);
  await chrome.storage.local.set({ [StorageKeys.HIGHLIGHTS]: highlights });

  return newHighlight;
}

// Get highlights for a source
export async function getHighlightsForSource(sourceId) {
  const result = await chrome.storage.local.get(StorageKeys.HIGHLIGHTS);
  const highlights = result[StorageKeys.HIGHLIGHTS] || [];
  return highlights.filter(h => h.sourceId === sourceId);
}

// Save detected conflicts
export async function saveConflict(conflict) {
  const result = await chrome.storage.local.get(StorageKeys.CONFLICTS);
  const conflicts = result[StorageKeys.CONFLICTS] || [];

  conflicts.push({
    id: generateId(),
    ...conflict,
    detectedAt: new Date().toISOString(),
  });

  await chrome.storage.local.set({ [StorageKeys.CONFLICTS]: conflicts });
}

// Get all conflicts
export async function getAllConflicts() {
  const result = await chrome.storage.local.get(StorageKeys.CONFLICTS);
  return result[StorageKeys.CONFLICTS] || [];
}

// Get settings
export async function getSettings() {
  const result = await chrome.storage.local.get(StorageKeys.SETTINGS);
  return result[StorageKeys.SETTINGS] || {
    autoTrack: true,
    citationStyle: 'APA',
    conflictDetection: true,
    excludedDomains: [],
  };
}

// Update settings
export async function updateSettings(settings) {
  await chrome.storage.local.set({ [StorageKeys.SETTINGS]: settings });
}

// Helper function to generate unique IDs
function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Search sources
export async function searchSources(query) {
  const sources = await getAllSources();
  const lowerQuery = query.toLowerCase();

  return sources.filter(source =>
    source.title?.toLowerCase().includes(lowerQuery) ||
    source.author?.toLowerCase().includes(lowerQuery) ||
    source.url?.toLowerCase().includes(lowerQuery) ||
    source.notes?.toLowerCase().includes(lowerQuery) ||
    source.tags?.some(tag => tag.toLowerCase().includes(lowerQuery))
  );
}

// Get related sources based on tags, keywords, and topic similarity
export async function getRelatedSources(sourceId, limit = 5) {
  const sources = await getAllSources();
  const targetSource = sources.find(s => s.id === sourceId);

  if (!targetSource) return [];

  // Calculate similarity scores
  const scored = sources
    .filter(s => s.id !== sourceId)
    .map(source => ({
      source,
      score: calculateSimilarity(targetSource, source),
    }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored.map(item => ({
    ...item.source,
    relationshipScore: item.score,
  }));
}

// Calculate similarity between two sources
function calculateSimilarity(source1, source2) {
  let score = 0;

  // Tag overlap (high weight)
  const tags1 = new Set(source1.tags || []);
  const tags2 = new Set(source2.tags || []);
  const tagOverlap = [...tags1].filter(t => tags2.has(t)).length;
  score += tagOverlap * 10;

  // Same project (very high weight)
  if (source1.projectId && source1.projectId === source2.projectId) {
    score += 20;
  }

  // Keyword overlap
  const keywords1 = new Set(source1.keywords || []);
  const keywords2 = new Set(source2.keywords || []);
  const keywordOverlap = [...keywords1].filter(k => keywords2.has(k)).length;
  score += keywordOverlap * 5;

  // Same author
  if (source1.author && source2.author &&
      source1.author.toLowerCase() === source2.author.toLowerCase()) {
    score += 15;
  }

  // Title word overlap
  const titleWords1 = extractSignificantWords(source1.title);
  const titleWords2 = extractSignificantWords(source2.title);
  const titleOverlap = titleWords1.filter(w => titleWords2.includes(w)).length;
  score += titleOverlap * 3;

  return score;
}

// Extract significant words from text
function extractSignificantWords(text) {
  if (!text) return [];

  const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from']);

  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(word => word.length > 3 && !stopWords.has(word));
}
