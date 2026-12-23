
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
    enrollInCourse,
    getMyEnrollments,
    completeLesson,
} from "../../services/enrollment.api";

// Enroll in a course
export const enrollCourseAsync = createAsyncThunk(
    "enrollment/enrollCourse",
    async ({ courseId, batchId }, { rejectWithValue }) => {
        try {
            const res = await enrollInCourse(courseId, batchId);
            return res.data;
        } catch (err) {
            return rejectWithValue(
                err.response?.data?.message || "Failed to enroll"
            );
        }
    }
);

// Fetch logged-in student's enrollments
export const fetchMyEnrollments = createAsyncThunk(
    "enrollment/fetchMyEnrollments",
    async (_, { rejectWithValue }) => {
        try {
            const res = await getMyEnrollments();
            return res.data;
        } catch (err) {
            return rejectWithValue(
                err.response?.data?.message || "Failed to load enrollments"
            );
        }
    }
);

// Mark a lesson as completed
export const completeLessonAsync = createAsyncThunk(
    "enrollment/completeLesson",
    async ({ enrollmentId, lessonId }, { rejectWithValue }) => {
        try {
            const res = await completeLesson(enrollmentId, lessonId);
            return res.data;
        } catch (err) {
            return rejectWithValue(
                err.response?.data?.message || "Failed to complete lesson"
            );
        }
    }
);

const enrollmentSlice = createSlice({
    name: "enrollment",

    initialState: {
        enrollments: [],
        loading: false,
        enrolling: false,
        error: null,
        success: null,
    },

    reducers: {
        clearError: (state) => {
            state.error = null;
        },

        clearSuccess: (state) => {
            state.success = null;
        },
    },

    extraReducers: (builder) => {
        builder
            // Enroll Course
            .addCase(enrollCourseAsync.pending, (state) => {
                state.enrolling = true;
                state.error = null;
                state.success = null;
            })
            .addCase(enrollCourseAsync.fulfilled, (state, action) => {
                state.enrolling = false;
                state.success = "Successfully enrolled!";

                if (action.payload) {
                    state.enrollments.push(action.payload);
                }
            })
            .addCase(enrollCourseAsync.rejected, (state, action) => {
                state.enrolling = false;
                state.error = action.payload || "Failed to enroll";
            })

            // Fetch My Enrollments
            .addCase(fetchMyEnrollments.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchMyEnrollments.fulfilled, (state, action) => {
                state.loading = false;

                // res.data is already the payload.
                // Do not access action.payload.data again.
                state.enrollments = action.payload;
            })
            .addCase(fetchMyEnrollments.rejected, (state, action) => {
                state.loading = false;
                state.error =
                    action.payload || "Failed to load enrollments";
            })

            // Complete Lesson
            .addCase(completeLessonAsync.pending, (state) => {
                state.error = null;
                state.success = null;
            })
            .addCase(completeLessonAsync.fulfilled, (state, action) => {
                state.success = "Lesson marked complete!";

                const updated = action.payload;

                if (!updated) return;

                const idx = state.enrollments.findIndex(
                    (enrollment) => enrollment._id === updated._id
                );

                if (idx !== -1) {
                    state.enrollments[idx] = updated;
                } else {
                    state.enrollments.push(updated);
                }
            })
            .addCase(completeLessonAsync.rejected, (state, action) => {
                state.error =
                    action.payload || "Failed to complete lesson";
            });
    },
});

export const { clearError, clearSuccess } = enrollmentSlice.actions;

export default enrollmentSlice.reducer;
