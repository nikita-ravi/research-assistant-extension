// Extract metadata from web pages for citation purposes

// Extract metadata from the current page
export function extractMetadata(document, url) {
  const metadata = {
    url: url || window.location.href,
    accessDate: new Date().toISOString(),
  };

  // Extract title
  metadata.title = extractTitle(document);

  // Extract author
  metadata.author = extractAuthor(document);

  // Extract publish date
  metadata.publishDate = extractPublishDate(document);

  // Extract site name
  metadata.siteName = extractSiteName(document);

  // Extract description
  metadata.description = extractDescription(document);

  // Extract keywords
  metadata.keywords = extractKeywords(document);

  // Extract article type
  metadata.type = extractType(document);

  // Extract language
  metadata.language = extractLanguage(document);

  // Extract favicon
  metadata.favicon = extractFavicon(document, url);

  // Assess source quality
  metadata.qualityFlags = assessSourceQuality(metadata, document);

  // Calculate reading time (will be updated when content is extracted)
  metadata.readingTime = 0;

  return metadata;
}

// Extract title from various sources
function extractTitle(document) {
  // Try Open Graph
  let title = getMetaContent(document, 'property', 'og:title');
  if (title) return title;

  // Try Twitter Card
  title = getMetaContent(document, 'name', 'twitter:title');
  if (title) return title;

  // Try meta title
  title = getMetaContent(document, 'name', 'title');
  if (title) return title;

  // Try document title
  title = document.title;
  if (title) return title;

  // Try h1
  const h1 = document.querySelector('h1');
  if (h1) return h1.textContent.trim();

  return 'Untitled';
}

// Extract author
function extractAuthor(document) {
  // Try common author meta tags
  let author = getMetaContent(document, 'name', 'author');
  if (author) return author;

  author = getMetaContent(document, 'property', 'article:author');
  if (author) return author;

  author = getMetaContent(document, 'name', 'twitter:creator');
  if (author) return author;

  // Try citation_author (common in academic papers)
  author = getMetaContent(document, 'name', 'citation_author');
  if (author) return author;

  // Try DC.Creator (Dublin Core)
  author = getMetaContent(document, 'name', 'DC.Creator');
  if (author) return author;

  // Try JSON-LD structured data
  const jsonLd = extractJsonLd(document);
  if (jsonLd && jsonLd.author) {
    if (typeof jsonLd.author === 'string') return jsonLd.author;
    if (jsonLd.author.name) return jsonLd.author.name;
    if (Array.isArray(jsonLd.author) && jsonLd.author.length > 0) {
      const firstAuthor = jsonLd.author[0];
      if (typeof firstAuthor === 'string') return firstAuthor;
      if (firstAuthor.name) return firstAuthor.name;
    }
  }

  // PubMed/NCBI specific
  const pubmedAuthor = document.querySelector('.authors-list, .contrib-group, .authors .given-names, .fm-author');
  if (pubmedAuthor) {
    const authorText = pubmedAuthor.textContent.trim();
    if (authorText) return authorText.split(',')[0].trim(); // Get first author
  }

  // arXiv specific
  const arxivAuthor = document.querySelector('.authors a');
  if (arxivAuthor) return arxivAuthor.textContent.trim();

  // IEEE specific
  const ieeeAuthor = document.querySelector('.authors-info .author, .document-authors .author');
  if (ieeeAuthor) return ieeeAuthor.textContent.trim();

  // Try common author class names
  const authorElement = document.querySelector('.author, .by-author, .author-name, [rel="author"], .contributor, .article-author');
  if (authorElement) return authorElement.textContent.trim();

  return null;
}

// Extract publish date
function extractPublishDate(document) {
  // Try article:published_time
  let date = getMetaContent(document, 'property', 'article:published_time');
  if (date) return new Date(date).toISOString();

  // Try datePublished
  date = getMetaContent(document, 'property', 'datePublished');
  if (date) return new Date(date).toISOString();

  // Try citation_publication_date (academic papers)
  date = getMetaContent(document, 'name', 'citation_publication_date');
  if (date) return new Date(date).toISOString();

  // Try DC.Date (Dublin Core)
  date = getMetaContent(document, 'name', 'DC.Date');
  if (date) return new Date(date).toISOString();

  // Try citation_date
  date = getMetaContent(document, 'name', 'citation_date');
  if (date) return new Date(date).toISOString();

  // Try JSON-LD
  const jsonLd = extractJsonLd(document);
  if (jsonLd && jsonLd.datePublished) {
    return new Date(jsonLd.datePublished).toISOString();
  }

  // Try time element
  const timeElement = document.querySelector('time[datetime]');
  if (timeElement) {
    return new Date(timeElement.getAttribute('datetime')).toISOString();
  }

  // PubMed/NCBI specific
  const pubmedDate = document.querySelector('.cit, .citation-year, .published');
  if (pubmedDate) {
    const dateText = pubmedDate.textContent.match(/\d{4}/);
    if (dateText) {
      return new Date(`${dateText[0]}-01-01`).toISOString();
    }
  }

  return null;
}

// Extract site name
function extractSiteName(document) {
  // Try Open Graph
  let siteName = getMetaContent(document, 'property', 'og:site_name');
  if (siteName) return siteName;

  // Try Twitter
  siteName = getMetaContent(document, 'name', 'twitter:site');
  if (siteName) return siteName?.replace('@', '');

  // Try application name
  siteName = getMetaContent(document, 'name', 'application-name');
  if (siteName) return siteName;

  // Extract from hostname
  const hostname = new URL(document.location.href).hostname;
  return hostname.replace('www.', '').split('.')[0];
}

// Extract description
function extractDescription(document) {
  // Try Open Graph
  let description = getMetaContent(document, 'property', 'og:description');
  if (description) return description;

  // Try Twitter Card
  description = getMetaContent(document, 'name', 'twitter:description');
  if (description) return description;

  // Try meta description
  description = getMetaContent(document, 'name', 'description');
  if (description) return description;

  return null;
}

// Extract keywords
function extractKeywords(document) {
  const keywords = getMetaContent(document, 'name', 'keywords');
  if (keywords) {
    return keywords.split(',').map(k => k.trim());
  }
  return [];
}

// Extract type
function extractType(document) {
  const type = getMetaContent(document, 'property', 'og:type');
  return type || 'website';
}

// Extract language
function extractLanguage(document) {
  return document.documentElement.lang || 'en';
}

// Extract favicon
function extractFavicon(document, url) {
  // Try link[rel="icon"]
  const icon = document.querySelector('link[rel="icon"], link[rel="shortcut icon"]');
  if (icon) {
    const href = icon.getAttribute('href');
    if (href) {
      return new URL(href, url).href;
    }
  }

  // Default to /favicon.ico
  const baseUrl = new URL(url);
  return `${baseUrl.origin}/favicon.ico`;
}

// Extract JSON-LD structured data
function extractJsonLd(document) {
  const scripts = document.querySelectorAll('script[type="application/ld+json"]');
  for (const script of scripts) {
    try {
      const data = JSON.parse(script.textContent);
      if (data['@type'] === 'Article' || data['@type'] === 'NewsArticle' || data['@type'] === 'BlogPosting') {
        return data;
      }
    } catch (e) {
      // Ignore parsing errors
    }
  }
  return null;
}

// Helper to get meta content
function getMetaContent(document, attribute, value) {
  const element = document.querySelector(`meta[${attribute}="${value}"]`);
  return element ? element.getAttribute('content') : null;
}

// Assess source quality
function assessSourceQuality(metadata, document) {
  const flags = [];

  // Check for missing author
  if (!metadata.author) {
    flags.push({ type: 'warning', message: 'No author found' });
  }

  // Check for missing publish date
  if (!metadata.publishDate) {
    flags.push({ type: 'warning', message: 'No publish date found' });
  }

  // Check if source is old (more than 5 years)
  if (metadata.publishDate) {
    const publishYear = new Date(metadata.publishDate).getFullYear();
    const currentYear = new Date().getFullYear();
    if (currentYear - publishYear > 5) {
      flags.push({ type: 'info', message: `Source is ${currentYear - publishYear} years old` });
    }
  }

  // Check for suspicious domains
  const suspiciousTLDs = ['.xyz', '.click', '.top', '.review'];
  const url = new URL(metadata.url);
  if (suspiciousTLDs.some(tld => url.hostname.endsWith(tld))) {
    flags.push({ type: 'warning', message: 'Potentially unreliable domain' });
  }

  // Check for HTTPS
  if (!url.protocol.startsWith('https')) {
    flags.push({ type: 'info', message: 'Not using HTTPS' });
  }

  return flags;
}

// Extract main content text for AI analysis
export function extractMainContent(document) {
  // Try to find main content area
  const mainSelectors = [
    'article',
    '[role="main"]',
    'main',
    '.article-content',
    '.post-content',
    '.entry-content',
    '#content',
  ];

  for (const selector of mainSelectors) {
    const element = document.querySelector(selector);
    if (element) {
      return cleanText(element.textContent);
    }
  }

  // Fallback to body
  const body = document.body.cloneNode(true);

  // Remove script, style, nav, header, footer
  const elementsToRemove = body.querySelectorAll('script, style, nav, header, footer, aside');
  elementsToRemove.forEach(el => el.remove());

  return cleanText(body.textContent);
}

// Clean and normalize text
function cleanText(text) {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\n+/g, '\n')
    .trim()
    .substring(0, 10000); // Limit to 10k chars for AI processing
}

// Check if URL is from a research/academic domain
export function isResearchDomain(url) {
  const researchDomains = [
    // Academic publishers
    'pubmed.ncbi.nlm.nih.gov', 'ncbi.nlm.nih.gov', 'nih.gov',
    'arxiv.org',
    'scholar.google.com',
    'sciencedirect.com', 'elsevier.com',
    'springer.com', 'springerlink.com',
    'nature.com',
    'science.org', 'sciencemag.org',
    'wiley.com',
    'ieee.org', 'ieeexplore.ieee.org',
    'acm.org', 'dl.acm.org',
    'jstor.org',
    'plos.org',
    'biorxiv.org', 'medrxiv.org',
    'researchgate.net',
    'academia.edu',
    'semanticscholar.org',
    'microsoft.com/en-us/research',
    'papers.ssrn.com',
    'tandfonline.com',
    'sagepub.com',
    'bmj.com',
    'thelancet.com',
    'cell.com',
    'oup.com', // Oxford University Press
    'cambridge.org',
    'mdpi.com',
    // Wikipedia for research
    'wikipedia.org', 'wikimedia.org',
    // University domains (common patterns)
    '.edu', '.ac.uk', '.edu.au', '.ac.in',
  ];

  try {
    const hostname = new URL(url).hostname.toLowerCase();

    return researchDomains.some(domain => {
      if (domain.startsWith('.')) {
        // Match TLD patterns like .edu
        return hostname.endsWith(domain);
      }
      return hostname.includes(domain);
    });
  } catch {
    return false;
  }
}

// Calculate reading time from text content
// Average reading speed: 200-250 words per minute for academic content
export function calculateReadingTime(text) {
  if (!text) return 0;

  const words = text.trim().split(/\s+/).length;
  const wordsPerMinute = 200; // Academic reading speed
  const minutes = Math.ceil(words / wordsPerMinute);

  return minutes;
}

// Format reading time for display
export function formatReadingTime(minutes) {
  if (minutes === 0) return 'Unknown';
  if (minutes < 1) return '< 1 min';
  if (minutes === 1) return '1 min';
  if (minutes < 60) return `${minutes} min`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return hours === 1 ? '1 hour' : `${hours} hours`;
  }

  return `${hours}h ${remainingMinutes}m`;
}
