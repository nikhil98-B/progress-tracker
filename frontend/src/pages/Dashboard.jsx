import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Layout/Navbar';
import ContributionHeatmap from '../components/Heatmap/ContributionHeatmap';
import TaskCard from '../components/TaskList/TaskCard';
import TaskForm from '../components/TaskList/TaskForm';
import StreakStats from '../components/Analytics/StreakStats';
import WeeklyChart from '../components/Analytics/WeeklyChart';
import ConsistencyChart from '../components/Analytics/ConsistencyChart';
import BadgeGrid from '../components/Badges/BadgeGrid';
import ProgressCircle from '../components/ProgressCircle';
import QuoteOfDay from '../components/QuoteOfDay';

import * as taskService from '../api/taskService';
import * as progressService from '../api/progressService';
import { todayISO } from '../utils/dateUtils';
import './dashboard.css';

export default function Dashboard() {
  const { user } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [today, setToday] = useState(null);
  const [heatmap, setHeatmap] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    const [taskList, todayProgress, heatmapData, analyticsData, badgeData] = await Promise.all([
      taskService.getTasks(),
      progressService.getTodayProgress(),
      progressService.getHeatmap(),
      progressService.getAnalytics(),
      progressService.getBadges(),
    ]);
    setTasks(taskList);
    setToday(todayProgress);
    setHeatmap(heatmapData);
    setAnalytics(analyticsData);
    setBadges(badgeData);
  }, []);

  useEffect(() => {
    setLoading(true);
    loadAll().finally(() => setLoading(false));
  }, [loadAll]);

  const handleCreateTask = async (payload) => {
    const newTask = await taskService.createTask(payload);
    setTasks((prev) => [...prev, newTask]);
  };

  const handleDeleteTask = async (taskId) => {
    await taskService.deleteTask(taskId);
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleToggleTask = async (taskId, completed) => {
    const date = todayISO();
    const updated = await progressService.toggleTaskCompletion(taskId, date, completed);
    setToday(updated);
    // Refresh derived stats since a toggle changes streaks/heatmap/analytics
    const [heatmapData, analyticsData, badgeData] = await Promise.all([
      progressService.getHeatmap(),
      progressService.getAnalytics(),
      progressService.getBadges(),
    ]);
    setHeatmap(heatmapData);
    setAnalytics(analyticsData);
    setBadges(badgeData);
  };

  if (loading) {
    return (
      <div className="app-shell">
        <Navbar />
        <div className="full-page-center">
          <div className="spinner" />
        </div>
      </div>
    );
  }

  const completedIds = new Set(today?.completedTaskIds || []);

  return (
    <div className="app-shell">
      <Navbar />

      <main className="container dashboard-main" id="dashboard-export-area">
        <div className="dashboard-header fade-in">
          <div>
            <div className="label-caps">Welcome back</div>
            <h1 className="dashboard-greeting">
              Hey <span className="accent-text">{user?.name?.split(' ')[0] || 'there'}</span>, keep the streak alive.
            </h1>
          </div>
          <QuoteOfDay />
        </div>

        <StreakStats analytics={analytics} />

        <div className="card fade-in" style={{ marginTop: 16 }}>
          <div className="label-caps" style={{ marginBottom: 4 }}>
            Contribution / year
          </div>
          <div style={{ fontWeight: 600, marginBottom: 16 }}>Consistency map</div>
          <ContributionHeatmap heatmapData={heatmap} />
        </div>

        <div className="dashboard-grid">
          <div className="card fade-in">
            <div className="progress-today-header">
              <ProgressCircle completed={today?.tasksCompleted ?? 0} total={today?.totalTasks ?? 0} />
            </div>
          </div>

          <div className="card fade-in">
            <div className="task-list-header">
              <div>
                <div className="label-caps">Daily Habits</div>
                <div style={{ fontWeight: 600 }}>Today's grid</div>
              </div>
              <TaskForm onCreate={handleCreateTask} />
            </div>

            <div className="task-list">
              {tasks.length === 0 ? (
                <p className="task-empty">No habits yet. Add your first one above.</p>
              ) : (
                tasks.map((t) => (
                  <TaskCard
                    key={t.id}
                    task={t}
                    isCompletedToday={completedIds.has(t.id)}
                    onToggle={handleToggleTask}
                    onDelete={handleDeleteTask}
                  />
                ))
              )}
            </div>
          </div>
        </div>

        <div className="dashboard-charts">
          <WeeklyChart heatmapData={heatmap} />
          <ConsistencyChart heatmapData={heatmap} />
          <div className="card">
            <div className="label-caps">Weekly Goal</div>
            <div className="stat-value">
              {analytics?.weeklyGoalCompletions ?? 0} / {analytics?.weeklyGoalTarget ?? 7}
            </div>
            <div className="weekly-goal-bar">
              <div
                className="weekly-goal-fill"
                style={{
                  width: `${Math.min(
                    100,
                    ((analytics?.weeklyGoalCompletions ?? 0) / (analytics?.weeklyGoalTarget ?? 7)) * 100
                  )}%`,
                }}
              />
            </div>
          </div>
        </div>

        <BadgeGrid badges={badges} />
      </main>
    </div>
  );
}
