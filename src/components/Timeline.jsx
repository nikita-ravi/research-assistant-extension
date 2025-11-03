import React, { useMemo } from 'react';
import { format, parseISO, startOfDay, differenceInDays } from 'date-fns';

export default function Timeline({ sources }) {
  // Group sources by date
  const timeline = useMemo(() => {
    const grouped = {};

    sources.forEach(source => {
      const date = startOfDay(parseISO(source.dateAdded));
      const dateKey = format(date, 'yyyy-MM-dd');

      if (!grouped[dateKey]) {
        grouped[dateKey] = {
          date: dateKey,
          sources: [],
        };
      }

      grouped[dateKey].sources.push(source);
    });

    // Convert to array and sort by date (newest first)
    return Object.values(grouped).sort((a, b) =>
      new Date(b.date) - new Date(a.date)
    );
  }, [sources]);

  function formatTimelineDate(dateString) {
    const date = parseISO(dateString);
    const today = startOfDay(new Date());
    const daysAgo = differenceInDays(today, date);

    if (daysAgo === 0) return 'Today';
    if (daysAgo === 1) return 'Yesterday';
    if (daysAgo < 7) return `${daysAgo} days ago`;

    return format(date, 'MMMM d, yyyy');
  }

  return (
    <div className="timeline">
      <div className="timeline-header">
        <h2>Research Timeline</h2>
        <p className="timeline-subtitle">
          See how your research evolved over time
        </p>
      </div>

      <div className="timeline-content">
        {timeline.length > 0 ? (
          timeline.map((day, index) => (
            <div key={day.date} className="timeline-day">
              <div className="timeline-marker">
                <div className="marker-dot"></div>
                {index < timeline.length - 1 && <div className="marker-line"></div>}
              </div>

              <div className="timeline-day-content">
                <div className="timeline-date">
                  <h3>{formatTimelineDate(day.date)}</h3>
                  <span className="source-count">
                    {day.sources.length} source{day.sources.length !== 1 ? 's' : ''}
                  </span>
                </div>

                <div className="timeline-sources">
                  {day.sources.map(source => (
                    <div key={source.id} className="timeline-source-item">
                      <a href={source.url} target="_blank" rel="noopener noreferrer">
                        <div className="timeline-source-title">{source.title}</div>
                        {source.author && (
                          <div className="timeline-source-author">By {source.author}</div>
                        )}
                        <div className="timeline-source-url">
                          {source.siteName || new URL(source.url).hostname}
                        </div>
                      </a>
                      {source.visitCount > 1 && (
                        <div className="visit-indicator">
                          Visited {source.visitCount} times
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="timeline-empty">
            <h3>No sources yet</h3>
            <p>Start researching to build your timeline!</p>
          </div>
        )}
      </div>
    </div>
  );
}
