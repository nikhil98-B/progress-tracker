export default function BadgeGrid({ badges = [] }) {
  return (
    <div className="card">
      <div className="label-caps" style={{ marginBottom: 14 }}>
        Achievements
      </div>
      <div className="badge-grid">
        {badges.map((b) => (
          <div key={b.label} className={`badge-tile ${b.unlocked ? 'badge-unlocked' : ''}`}>
            <div className="badge-icon">{b.icon}</div>
            <div className="badge-label">{b.label}</div>
            <div className="badge-threshold">{b.threshold} day streak</div>
          </div>
        ))}
      </div>
    </div>
  );
}
