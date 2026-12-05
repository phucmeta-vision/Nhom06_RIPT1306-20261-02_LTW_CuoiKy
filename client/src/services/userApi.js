import api, { normalizeApiError } from './api';

const unwrap = async (promise) => {
  try {
    const response = await promise;
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
};

const userApi = {
  getUsers: (params) => unwrap(api.get('/users', { params })),
  getUserById: (id) => unwrap(api.get(`/users/${id}`)),
  createUser: (payload) => unwrap(api.post('/users', payload)),
  updateUser: (id, payload) => unwrap(api.put(`/users/${id}`, payload)),
  updateUserStatus: (id, status) =>
    unwrap(api.patch(`/users/${id}/status`, { status })),
};

export default userApi;
