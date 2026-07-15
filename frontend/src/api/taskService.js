import axiosInstance from './axiosInstance';

export const getTasks = async () => {
  const { data } = await axiosInstance.get('/api/tasks');
  return data;
};

export const createTask = async (task) => {
  const { data } = await axiosInstance.post('/api/tasks', task);
  return data;
};

export const updateTask = async (taskId, updates) => {
  const { data } = await axiosInstance.patch(`/api/tasks/${taskId}`, updates);
  return data;
};

export const deleteTask = async (taskId) => {
  const { data } = await axiosInstance.delete(`/api/tasks/${taskId}`);
  return data;
};
