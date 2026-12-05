export const getToken = () => localStorage.getItem('token');
export const setToken = (token) => localStorage.setItem('token', token);

export const getUser = () => {
  const u = localStorage.getItem('user');
  try {
    return u ? JSON.parse(u) : null;
  } catch (e) {
    return null;
  }
};

export const setUser = (user) => localStorage.setItem('user', JSON.stringify(user));

export const clearToken = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};
