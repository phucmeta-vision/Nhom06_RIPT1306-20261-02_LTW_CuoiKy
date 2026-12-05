import { configureStore } from '@reduxjs/toolkit';
import subjectReducer from './subjectSlice';
import examReducer from './examSlice';

const store = configureStore({
  reducer: {
    subjects: subjectReducer,
    exams: examReducer,
  },
});

export default store;
