// Citation formatting utility for various academic styles

// Format a source into APA style citation
function formatAPA(source) {
  const { author, title, publishDate, url, siteName, accessDate } = source;

  let citation = '';

  // Author
  if (author) {
    citation += `${author}. `;
  }

  // Year
  if (publishDate) {
    const year = new Date(publishDate).getFullYear();
    citation += `(${year}). `;
  } else {
    citation += '(n.d.). ';
  }

  // Title
  if (title) {
    citation += `${title}. `;
  }

  // Site name
  if (siteName) {
    citation += `${siteName}. `;
  }

  // URL and access date
  if (url) {
    const accessDateStr = accessDate ? new Date(accessDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    citation += `Retrieved ${accessDateStr}, from ${url}`;
  }

  return citation;
}

// Format a source into MLA style citation
function formatMLA(source) {
  const { author, title, siteName, publishDate, url, accessDate } = source;

  let citation = '';

  // Author
  if (author) {
    citation += `${author}. `;
  }

  // Title
  if (title) {
    citation += `"${title}." `;
  }

  // Site name
  if (siteName) {
    citation += `${siteName}, `;
  }

  // Publish date
  if (publishDate) {
    const date = new Date(publishDate);
    citation += `${date.getDate()} ${date.toLocaleDateString('en-US', { month: 'short' })} ${date.getFullYear()}, `;
  }

  // URL
  if (url) {
    citation += `${url}. `;
  }

  // Access date
  if (accessDate) {
    const date = new Date(accessDate);
    citation += `Accessed ${date.getDate()} ${date.toLocaleDateString('en-US', { month: 'short' })} ${date.getFullYear()}.`;
  } else {
    const date = new Date();
    citation += `Accessed ${date.getDate()} ${date.toLocaleDateString('en-US', { month: 'short' })} ${date.getFullYear()}.`;
  }

  return citation;
}

// Format a source into Chicago style citation
function formatChicago(source) {
  const { author, title, siteName, publishDate, url, accessDate } = source;

  let citation = '';

  // Author
  if (author) {
    citation += `${author}. `;
  }

  // Title
  if (title) {
    citation += `"${title}." `;
  }

  // Site name
  if (siteName) {
    citation += `${siteName}. `;
  }

  // Publish date
  if (publishDate) {
    const date = new Date(publishDate);
    citation += `${date.toLocaleDateString('en-US', { month: 'long' })} ${date.getDate()}, ${date.getFullYear()}. `;
  }

  // URL and access date
  if (url) {
    citation += `${url}`;
    if (accessDate) {
      const date = new Date(accessDate);
      citation += ` (accessed ${date.toLocaleDateString('en-US', { month: 'long' })} ${date.getDate()}, ${date.getFullYear()})`;
    } else {
      const date = new Date();
      citation += ` (accessed ${date.toLocaleDateString('en-US', { month: 'long' })} ${date.getDate()}, ${date.getFullYear()})`;
    }
    citation += '.';
  }

  return citation;
}

// Format a source into Harvard style citation
function formatHarvard(source) {
  const { author, title, publishDate, url, siteName, accessDate } = source;

  let citation = '';

  // Author and year
  if (author) {
    citation += `${author} `;
  }

  if (publishDate) {
    const year = new Date(publishDate).getFullYear();
    citation += `${year}, `;
  } else {
    citation += 'n.d., ';
  }

  // Title
  if (title) {
    citation += `${title}, `;
  }

  // Site name
  if (siteName) {
    citation += `${siteName}, `;
  }

  // URL
  citation += 'viewed ';
  if (accessDate) {
    const date = new Date(accessDate);
    citation += `${date.getDate()} ${date.toLocaleDateString('en-US', { month: 'long' })} ${date.getFullYear()}`;
  } else {
    const date = new Date();
    citation += `${date.getDate()} ${date.toLocaleDateString('en-US', { month: 'long' })} ${date.getFullYear()}`;
  }

  if (url) {
    citation += `, <${url}>`;
  }

  citation += '.';

  return citation;
}

// Format a source into IEEE style citation
function formatIEEE(source) {
  const { author, title, siteName, publishDate, url, accessDate } = source;

  let citation = '';

  // Author
  if (author) {
    citation += `${author}, `;
  }

  // Title
  if (title) {
    citation += `"${title}," `;
  }

  // Site name
  if (siteName) {
    citation += `${siteName}, `;
  }

  // Publish date
  if (publishDate) {
    const date = new Date(publishDate);
    citation += `${date.toLocaleDateString('en-US', { month: 'short' })} ${date.getDate()}, ${date.getFullYear()}. `;
  }

  // URL and access date
  if (url) {
    citation += `[Online]. Available: ${url}. `;
  }

  if (accessDate) {
    const date = new Date(accessDate);
    citation += `[Accessed: ${date.toLocaleDateString('en-US', { month: 'short' })} ${date.getDate()}, ${date.getFullYear()}]`;
  } else {
    const date = new Date();
    citation += `[Accessed: ${date.toLocaleDateString('en-US', { month: 'short' })} ${date.getDate()}, ${date.getFullYear()}]`;
  }

  return citation;
}

// Main function to format citation based on style
export function formatCitation(source, style = 'APA') {
  const formatters = {
    APA: formatAPA,
    MLA: formatMLA,
    Chicago: formatChicago,
    Harvard: formatHarvard,
    IEEE: formatIEEE,
  };

  const formatter = formatters[style] || formatAPA;
  return formatter(source);
}

// Export bibliography for multiple sources
export function exportBibliography(sources, style = 'APA') {
  const citations = sources.map(source => formatCitation(source, style));
  return citations.join('\n\n');
}

// Supported citation styles
export const CITATION_STYLES = ['APA', 'MLA', 'Chicago', 'Harvard', 'IEEE'];
