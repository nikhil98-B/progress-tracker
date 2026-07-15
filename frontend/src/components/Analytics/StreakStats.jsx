export default function StreakStats({ analytics }) {
  if (!analytics) return null;

  const stats = [
    { label: 'Current Streak', value: `${analytics.currentStreak} days`, key: 'current' },
    { label: 'Longest Streak', value: `${analytics.longestStreak} days`, key: 'longest' },
    { label: 'Weekly %', value: `${analytics.weeklyProgress}%`, key: 'weekly' },
    { label: 'Monthly Consistency', value: `${analytics.monthlyConsistency}%`, key: 'monthly' },
  ];

  return (
    <div className="grid stat-grid">
      {stats.map((s) => (
        <div className="card" key={s.key}>
          <div className="label-caps">{s.label}</div>
          <div className="stat-value">{s.value}</div>
        </div>
      ))}
    </div>
  );
}
