import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api, { getApiErrorMessage } from '../services/api';

// Danh sách đề thi của giảng viên (nghiệp vụ chính) quản lý bằng Redux Toolkit.
export const fetchExams = createAsyncThunk(
  'exams/fetchExams',
  async (params = {}, { rejectWithValue }) => {
    try {
      const res = await api.get('/exams', { params });
      return { items: res.data.data || [], pagination: res.data.pagination };
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  }
);

export const deleteExam = createAsyncThunk(
  'exams/deleteExam',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/exams/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  }
);

const defaultPagination = { total: 0, totalPages: 1, limit: 10 };

const examSlice = createSlice({
  name: 'exams',
  initialState: { items: [], pagination: defaultPagination, loading: false, error: '', notice: '' },
  reducers: {
    clearExamMessages: (state) => {
      state.error = '';
      state.notice = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExams.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(fetchExams.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.pagination = action.payload.pagination || defaultPagination;
      })
      .addCase(fetchExams.rejected, (state, action) => {
        state.loading = false;
        state.items = [];
        state.error = action.payload || 'Không thể tải danh sách đề thi.';
      })
      .addCase(deleteExam.fulfilled, (state, action) => {
        state.items = state.items.filter((e) => e._id !== action.payload);
        state.notice = 'Đã xóa đề thi.';
      })
      .addCase(deleteExam.rejected, (state, action) => {
        state.error = action.payload || 'Không thể xóa đề thi.';
      });
  },
});

export const { clearExamMessages } = examSlice.actions;
export default examSlice.reducer;
