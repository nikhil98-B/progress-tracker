import { useState } from 'react';

const ICON_OPTIONS = ['✅', '💪', '📚', '💻', '🧘', '🏃', '🎯', '✍️', '🥗', '😴'];

export default function TaskForm({ onCreate }) {
  const [title, setTitle] = useState('');
  const [icon, setIcon] = useState('✅');
  const [goalPerWeek, setGoalPerWeek] = useState(7);
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await onCreate({ title: title.trim(), icon, goalPerWeek: Number(goalPerWeek) });
      setTitle('');
      setIcon('✅');
      setGoalPerWeek(7);
      setOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) {
    return (
      <button className="btn btn-primary" onClick={() => setOpen(true)}>
        + Add daily habit
      </button>
    );
  }

  return (
    <form className="task-form fade-in" onSubmit={handleSubmit}>
      <div className="task-form-row">
        <select className="input icon-select" value={icon} onChange={(e) => setIcon(e.target.value)}>
          {ICON_OPTIONS.map((ic) => (
            <option key={ic} value={ic}>
              {ic}
            </option>
          ))}
        </select>
        <input
          className="input"
          placeholder="e.g. Gym, Read 20 pages"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
        />
        <input
          className="input goal-input"
          type="number"
          min="1"
          max="7"
          value={goalPerWeek}
          onChange={(e) => setGoalPerWeek(e.target.value)}
          title="Days per week goal"
        />
      </div>
      <div className="task-form-actions">
        <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Adding…' : 'Add habit'}
        </button>
      </div>
    </form>
  );
}
