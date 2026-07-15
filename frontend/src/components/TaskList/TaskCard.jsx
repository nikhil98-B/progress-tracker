import { useState } from 'react';

export default function TaskCard({ task, isCompletedToday, onToggle, onDelete }) {
  const [busy, setBusy] = useState(false);

  const handleToggle = async () => {
    setBusy(true);
    try {
      await onToggle(task.id, !isCompletedToday);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`task-card ${isCompletedToday ? 'task-card-done' : ''}`}>
      <button className="task-check" onClick={handleToggle} disabled={busy} aria-label="Toggle complete">
        {busy ? <div className="spinner" /> : isCompletedToday ? '✓' : ''}
      </button>
      <span className="task-icon">{task.icon}</span>
      <div className="task-info">
        <span className="task-title">{task.title}</span>
        <span className="task-goal">{task.goalPerWeek}x / week goal</span>
      </div>
      <button className="btn-icon task-delete" onClick={() => onDelete(task.id)} aria-label="Delete task">
        ✕
      </button>
    </div>
  );
}
