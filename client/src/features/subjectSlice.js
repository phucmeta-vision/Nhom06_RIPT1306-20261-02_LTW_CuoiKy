import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import subjectApi from '../services/subjectApi';

export const fetchSubjects = createAsyncThunk(
  'subjects/fetchSubjects',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await subjectApi.getSubjects(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Không thể tải danh sách môn học');
    }
  }
);

export const createSubject = createAsyncThunk(
  'subjects/createSubject',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await subjectApi.createSubject(payload);
      return response.data.subject;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const updateSubject = createAsyncThunk(
  'subjects/updateSubject',
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      const response = await subjectApi.updateSubject(id, payload);
      return response.data.subject;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const deleteSubject = createAsyncThunk(
  'subjects/deleteSubject',
  async (id, { rejectWithValue }) => {
    try {
      await subjectApi.deleteSubject(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.message || 'Không thể xóa môn học');
    }
  }
);

const initialState = {
  items: [],
  pagination: {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  },
  summary: {
    totalSubjects: 0,
    activeSubjects: 0,
    inactiveSubjects: 0,
  },
  loading: false,
  submitting: false,
  error: null,
};

const subjectSlice = createSlice({
  name: 'subjects',
  initialState,
  reducers: {
    clearSubjectError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubjects.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSubjects.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items || [];
        state.pagination = action.payload.pagination || initialState.pagination;
        state.summary = action.payload.summary || initialState.summary;
      })
      .addCase(fetchSubjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Không thể tải danh sách môn học';
      })
      .addCase(createSubject.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createSubject.fulfilled, (state, action) => {
        state.submitting = false;
        state.items = [action.payload, ...state.items];
        state.summary.totalSubjects += 1;
        if (action.payload.status === 'active') {
          state.summary.activeSubjects += 1;
        } else {
          state.summary.inactiveSubjects += 1;
        }
      })
      .addCase(createSubject.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload?.message || 'Không thể tạo môn học';
      })
      .addCase(updateSubject.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateSubject.fulfilled, (state, action) => {
        state.submitting = false;
        state.items = state.items.map((item) =>
          item._id === action.payload._id ? action.payload : item
        );
      })
      .addCase(updateSubject.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload?.message || 'Không thể cập nhật môn học';
      })
      .addCase(deleteSubject.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(deleteSubject.fulfilled, (state, action) => {
        state.submitting = false;
        state.items = state.items.filter((item) => item._id !== action.payload);
      })
      .addCase(deleteSubject.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload || 'Không thể xóa môn học';
      });
  },
});

export const { clearSubjectError } = subjectSlice.actions;
export default subjectSlice.reducer;
