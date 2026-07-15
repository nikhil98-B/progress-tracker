import axiosInstance from './axiosInstance';

export const signup = async (name, email, password) => {
  const { data } = await axiosInstance.post('/api/auth/signup', { name, email, password });
  return data;
};

export const login = async (email, password) => {
  const { data } = await axiosInstance.post('/api/auth/login', { email, password });
  return data;
};

export const googleLogin = async (idToken) => {
  const { data } = await axiosInstance.post('/api/auth/google', { id_token: idToken });
  return data;
};

export const getMe = async () => {
  const { data } = await axiosInstance.get('/api/auth/me');
  return data;
};
