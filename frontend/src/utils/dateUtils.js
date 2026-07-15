export const todayISO = () => new Date().toISOString().slice(0, 10);

export const formatReadable = (isoDate) => {
  const d = new Date(isoDate + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const dayLabel = (dayIndex) => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dayIndex];

export const monthLabel = (monthIndex) =>
  ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][monthIndex];

/** Builds the last `weeks` weeks of dates (Sun-Sat columns), oldest first — GitHub heatmap style. */
export function buildHeatmapGrid(weeks = 53) {
  const today = new Date();
  const end = new Date(today);
  // roll forward to the coming Saturday so the last column is complete
  end.setDate(end.getDate() + (6 - end.getDay()));

  const start = new Date(end);
  start.setDate(start.getDate() - weeks * 7 + 1);

  const columns = [];
  const cursor = new Date(start);
  for (let w = 0; w < weeks; w++) {
    const column = [];
    for (let d = 0; d < 7; d++) {
      column.push(new Date(cursor).toISOString().slice(0, 10));
      cursor.setDate(cursor.getDate() + 1);
    }
    columns.push(column);
  }
  return columns;
}
