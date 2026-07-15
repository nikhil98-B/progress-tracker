export default function ProgressCircle({ completed = 0, total = 0 }) {
  const ratio = total > 0 ? completed / total : 0;
  const percent = Math.round(ratio * 100);

  const size = 140;
  const stroke = 10;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - ratio * circumference;

  return (
    <div className="progress-circle-wrap">
      <svg width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#1c211d"
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#39ff88"
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
        <text
          x="50%"
          y="46%"
          textAnchor="middle"
          fill="#39ff88"
          fontSize="26"
          fontWeight="700"
        >
          {percent}%
        </text>
        <text x="50%" y="62%" textAnchor="middle" fill="#8b958a" fontSize="11">
          TODAY
        </text>
      </svg>
      <div className="progress-circle-caption">
        {completed} / {total} habits
      </div>
    </div>
  );
}
