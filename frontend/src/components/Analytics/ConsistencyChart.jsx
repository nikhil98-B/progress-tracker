import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function ConsistencyChart({ heatmapData = [] }) {
  const byDate = Object.fromEntries(heatmapData.map((d) => [d.date, d.count]));

  const today = new Date();
  const data = [];
  let runningActive = 0;

  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    if (byDate[iso] > 0) runningActive += 1;
    const daysSoFar = 30 - i;
    data.push({
      date: `${d.getMonth() + 1}/${d.getDate()}`,
      consistency: Math.round((runningActive / daysSoFar) * 100),
    });
  }

  return (
    <div className="card">
      <div className="label-caps" style={{ marginBottom: 12 }}>
        30-Day Consistency
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="consistencyFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#39ff88" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#39ff88" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1c211d" vertical={false} />
          <XAxis dataKey="date" stroke="#5b655a" fontSize={10} tickLine={false} axisLine={false} interval={4} />
          <YAxis stroke="#5b655a" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} />
          <Tooltip
            contentStyle={{ background: '#121613', border: '1px solid #22271f', borderRadius: 8, fontSize: 12 }}
          />
          <Area type="monotone" dataKey="consistency" stroke="#39ff88" fill="url(#consistencyFill)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
