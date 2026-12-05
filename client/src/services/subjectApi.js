import api, { normalizeApiError } from './api';

const unwrap = async (promise) => {
  try {
    const response = await promise;
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
};

const subjectApi = {
  getSubjects: (params) => unwrap(api.get('/subjects', { params })),
  getSubjectById: (id) => unwrap(api.get(`/subjects/${id}`)),
  createSubject: (payload) => unwrap(api.post('/subjects', payload)),
  updateSubject: (id, payload) => unwrap(api.put(`/subjects/${id}`, payload)),
  deleteSubject: (id) => unwrap(api.delete(`/subjects/${id}`)),
};

export default subjectApi;
