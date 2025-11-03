// AI-powered analysis for conflict detection and source comparison

let aiSession = null;

// Initialize Chrome's built-in AI
export async function initializeAI() {
  try {
    // Check if AI is available
    if (!('ai' in self) || !self.ai?.languageModel) {
      console.warn('Chrome AI not available. Using fallback analysis.');
      return null;
    }

    // Create AI session
    aiSession = await self.ai.languageModel.create({
      systemPrompt: 'You are a research assistant that helps identify conflicts, contradictions, and inconsistencies between different sources of information. You provide clear, concise analysis.',
    });

    return aiSession;
  } catch (error) {
    console.error('Failed to initialize AI:', error);
    return null;
  }
}

// Analyze if two sources conflict
export async function analyzeConflict(source1, source2) {
  try {
    if (!aiSession) {
      await initializeAI();
    }

    if (!aiSession) {
      return fallbackConflictAnalysis(source1, source2);
    }

    const prompt = `Analyze these two sources and determine if they contain conflicting information:

SOURCE 1:
Title: ${source1.title}
Content: ${source1.content || source1.description || 'No content available'}

SOURCE 2:
Title: ${source2.title}
Content: ${source2.content || source2.description || 'No content available'}

Do these sources contradict each other? If yes, explain the specific contradictions. If no, briefly explain why they're compatible.

Format your response as JSON:
{
  "hasConflict": true/false,
  "conflictType": "direct contradiction" | "different conclusions" | "conflicting data" | "none",
  "explanation": "Brief explanation",
  "severity": "high" | "medium" | "low"
}`;

    const response = await aiSession.prompt(prompt);

    try {
      // Extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (parseError) {
      console.warn('Failed to parse AI response, using fallback');
    }

    return fallbackConflictAnalysis(source1, source2);
  } catch (error) {
    console.error('Conflict analysis failed:', error);
    return fallbackConflictAnalysis(source1, source2);
  }
}

// Analyze multiple sources for conflicts
export async function analyzeMultipleSources(sources, newSource) {
  const conflicts = [];

  for (const existingSource of sources) {
    // Only compare sources on similar topics
    if (hasSimilarTopics(existingSource, newSource)) {
      const analysis = await analyzeConflict(existingSource, newSource);

      if (analysis.hasConflict) {
        conflicts.push({
          source1Id: existingSource.id,
          source2Id: newSource.id,
          ...analysis,
        });
      }
    }
  }

  return conflicts;
}

// Check if sources are about similar topics
function hasSimilarTopics(source1, source2) {
  // Check for keyword overlap
  const keywords1 = new Set([
    ...(source1.keywords || []),
    ...extractKeywordsFromText(source1.title + ' ' + (source1.description || '')),
  ]);

  const keywords2 = new Set([
    ...(source2.keywords || []),
    ...extractKeywordsFromText(source2.title + ' ' + (source2.description || '')),
  ]);

  // Calculate Jaccard similarity
  const intersection = new Set([...keywords1].filter(x => keywords2.has(x)));
  const union = new Set([...keywords1, ...keywords2]);

  const similarity = intersection.size / union.size;
  return similarity > 0.1; // 10% overlap threshold
}

// Extract keywords from text (simple version)
function extractKeywordsFromText(text) {
  if (!text) return [];

  // Remove common words and split
  const commonWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been', 'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those']);

  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(word => word.length > 3 && !commonWords.has(word))
    .slice(0, 20);
}

// Fallback conflict analysis (rule-based)
function fallbackConflictAnalysis(source1, source2) {
  const text1 = (source1.title + ' ' + (source1.description || '')).toLowerCase();
  const text2 = (source2.title + ' ' + (source2.description || '')).toLowerCase();

  // Look for explicit contradiction words
  const contradictionIndicators = [
    { words: ['not', 'no', "doesn't", "don't"], opposite: ['yes', 'does', 'is'] },
    { words: ['false', 'incorrect', 'wrong'], opposite: ['true', 'correct', 'right'] },
    { words: ['increase', 'rise', 'grow'], opposite: ['decrease', 'fall', 'decline'] },
  ];

  for (const indicator of contradictionIndicators) {
    const hasIndicator1 = indicator.words.some(word => text1.includes(word));
    const hasIndicator2 = indicator.opposite.some(word => text2.includes(word));
    const hasOpposite1 = indicator.opposite.some(word => text1.includes(word));
    const hasOpposite2 = indicator.words.some(word => text2.includes(word));

    if ((hasIndicator1 && hasIndicator2) || (hasOpposite1 && hasOpposite2)) {
      return {
        hasConflict: true,
        conflictType: 'direct contradiction',
        explanation: 'Sources contain contradictory statements',
        severity: 'medium',
      };
    }
  }

  return {
    hasConflict: false,
    conflictType: 'none',
    explanation: 'No obvious conflicts detected',
    severity: 'low',
  };
}

// Summarize a source
export async function summarizeSource(source) {
  try {
    if (!aiSession) {
      await initializeAI();
    }

    if (!aiSession) {
      return fallbackSummarize(source);
    }

    const prompt = `Summarize this source in 2-3 sentences:

Title: ${source.title}
Content: ${source.content || source.description || 'No content available'}

Provide a clear, concise summary focusing on the main points.`;

    const summary = await aiSession.prompt(prompt);
    return summary.trim();
  } catch (error) {
    console.error('Summarization failed:', error);
    return fallbackSummarize(source);
  }
}

// Fallback summarization
function fallbackSummarize(source) {
  const description = source.description || source.title;
  if (description.length <= 200) return description;
  return description.substring(0, 200) + '...';
}

// Extract main claims from a source
export async function extractClaims(source) {
  try {
    if (!aiSession) {
      await initializeAI();
    }

    if (!aiSession) {
      return [];
    }

    const prompt = `Extract the main claims or arguments from this source:

Title: ${source.title}
Content: ${source.content || source.description || 'No content available'}

List 3-5 key claims or arguments. Format as a JSON array of strings.`;

    const response = await aiSession.prompt(prompt);

    try {
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (parseError) {
      // Fallback: split by newlines
      return response
        .split('\n')
        .filter(line => line.trim().length > 0)
        .slice(0, 5);
    }

    return [];
  } catch (error) {
    console.error('Claim extraction failed:', error);
    return [];
  }
}

// Extract key findings from a research paper
export async function extractKeyFindings(source) {
  try {
    if (!aiSession) {
      await initializeAI();
    }

    if (!aiSession) {
      return fallbackExtractKeyFindings(source);
    }

    const prompt = `Analyze this research paper and extract the key findings:

Title: ${source.title}
Author: ${source.author || 'Unknown'}
Content: ${source.content || source.description || 'No content available'}

Extract 3-5 key findings, results, or conclusions from this paper. For each finding, provide:
- The finding/result
- Its significance

Format as JSON array:
[
  {
    "finding": "Brief description of the finding",
    "significance": "Why this matters"
  }
]`;

    const response = await aiSession.prompt(prompt);

    try {
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const findings = JSON.parse(jsonMatch[0]);
        return findings.slice(0, 5); // Max 5 findings
      }
    } catch (parseError) {
      console.warn('Failed to parse AI response for key findings');
    }

    return fallbackExtractKeyFindings(source);
  } catch (error) {
    console.error('Key findings extraction failed:', error);
    return fallbackExtractKeyFindings(source);
  }
}

// Fallback key findings extraction
function fallbackExtractKeyFindings(source) {
  // Simple heuristic: look for sentences with result/finding keywords
  const content = source.content || source.description || '';
  const sentences = content.match(/[^.!?]+[.!?]+/g) || [];

  const findingKeywords = ['found', 'showed', 'demonstrated', 'revealed', 'concluded', 'resulted', 'indicates', 'suggests'];

  const findings = sentences
    .filter(sentence => {
      const lower = sentence.toLowerCase();
      return findingKeywords.some(keyword => lower.includes(keyword));
    })
    .slice(0, 3)
    .map(finding => ({
      finding: finding.trim(),
      significance: 'Key research finding'
    }));

  if (findings.length === 0) {
    return [{
      finding: source.description || 'No detailed findings available',
      significance: 'Summary of research'
    }];
  }

  return findings;
}

// Destroy AI session
export async function destroyAI() {
  if (aiSession) {
    try {
      await aiSession.destroy();
    } catch (error) {
      console.error('Failed to destroy AI session:', error);
    }
    aiSession = null;
  }
}
