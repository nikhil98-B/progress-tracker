import { useMemo, useState } from 'react';
import { buildHeatmapGrid, dayLabel, monthLabel, formatReadable } from '../../utils/dateUtils';
import { levelColor } from '../../utils/colorScale';
import './heatmap.css';

/**
 * heatmapData: array of { date: 'YYYY-MM-DD', count, level } from the API.
 * Only days with activity come back from the backend — everything else
 * defaults to level 0 (no activity).
 */
export default function ContributionHeatmap({ heatmapData = [] }) {
  const [hovered, setHovered] = useState(null);

  const dataByDate = useMemo(() => {
    const map = {};
    heatmapData.forEach((d) => {
      map[d.date] = d;
    });
    return map;
  }, [heatmapData]);

  const columns = useMemo(() => buildHeatmapGrid(53), []);

  // Figure out which columns deserve a month label (first column that
  // starts a new month)
  const monthMarkers = useMemo(() => {
    const markers = [];
    let lastMonth = -1;
    columns.forEach((col, i) => {
      const m = new Date(col[0] + 'T00:00:00').getMonth();
      if (m !== lastMonth) {
        markers.push({ index: i, label: monthLabel(m) });
        lastMonth = m;
      }
    });
    return markers;
  }, [columns]);

  return (
    <div className="heatmap-wrap">
      <div className="heatmap-scroll">
        <div className="heatmap-months">
          {monthMarkers.map((m) => (
            <span key={m.index} style={{ left: `${m.index * 13}px` }}>
              {m.label}
            </span>
          ))}
        </div>
        <div className="heatmap-body">
          <div className="heatmap-daylabels">
            {[1, 3, 5].map((d) => (
              <span key={d} style={{ gridRow: d + 1 }}>
                {dayLabel(d)}
              </span>
            ))}
          </div>
          <div className="heatmap-grid">
            {columns.map((col, ci) => (
              <div className="heatmap-col" key={ci}>
                {col.map((dateStr) => {
                  const entry = dataByDate[dateStr];
                  const level = entry?.level ?? 0;
                  const isFuture = dateStr > new Date().toISOString().slice(0, 10);
                  return (
                    <div
                      key={dateStr}
                      className="heatmap-cell"
                      style={{
                        background: isFuture ? 'transparent' : levelColor(level),
                        border: isFuture ? '1px solid #1a1f1c' : 'none',
                      }}
                      onMouseEnter={() => setHovered({ dateStr, count: entry?.count ?? 0 })}
                      onMouseLeave={() => setHovered(null)}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="heatmap-footer">
        <span className="heatmap-tooltip-static">
          {hovered
            ? `${hovered.count} task${hovered.count === 1 ? '' : 's'} completed on ${formatReadable(hovered.dateStr)}`
            : 'Hover a square to see daily detail'}
        </span>
        <div className="heatmap-legend">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((l) => (
            <div key={l} className="legend-swatch" style={{ background: levelColor(l) }} />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
