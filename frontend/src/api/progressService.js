import axiosInstance from './axiosInstance';

export const toggleTaskCompletion = async (taskId, date, completed) => {
  const { data } = await axiosInstance.post('/api/progress/toggle', { taskId, date, completed });
  return data;
};

export const getTodayProgress = async () => {
  const { data } = await axiosInstance.get('/api/progress/today');
  return data;
};

export const getHeatmap = async () => {
  const { data } = await axiosInstance.get('/api/progress/heatmap');
  return data;
};

export const getAnalytics = async () => {
  const { data } = await axiosInstance.get('/api/analytics');
  return data;
};

export const getBadges = async () => {
  const { data } = await axiosInstance.get('/api/analytics/badges');
  return data;
};
