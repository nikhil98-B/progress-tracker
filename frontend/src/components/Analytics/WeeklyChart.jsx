import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

/**
 * heatmapData: raw heatmap entries [{date, count, level}]
 * Renders completions for the current week, Sun-Sat.
 */
export default function WeeklyChart({ heatmapData = [] }) {
  const today = new Date();
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - today.getDay());

  const byDate = Object.fromEntries(heatmapData.map((d) => [d.date, d.count]));

  const data = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    return {
      day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i],
      completions: byDate[iso] || 0,
    };
  });

  return (
    <div className="card">
      <div className="label-caps" style={{ marginBottom: 12 }}>
        Weekly Completions
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1c211d" vertical={false} />
          <XAxis dataKey="day" stroke="#5b655a" fontSize={11} tickLine={false} axisLine={false} />
          <YAxis stroke="#5b655a" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{ background: '#121613', border: '1px solid #22271f', borderRadius: 8, fontSize: 12 }}
            cursor={{ fill: 'rgba(57,255,136,0.05)' }}
          />
          <Bar dataKey="completions" fill="#39ff88" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
