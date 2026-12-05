import api, { normalizeApiError } from './api';

const unwrap = async (promise) => {
  try {
    const response = await promise;
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
};

const authApi = {
  login: (credentials) => unwrap(api.post('/auth/login', credentials)),
  register: (payload) => unwrap(api.post('/auth/register', payload)),
  getMe: () => unwrap(api.get('/auth/me')),
};

export default authApi;
