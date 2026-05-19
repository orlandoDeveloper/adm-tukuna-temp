import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    selectedEmployee: {},
};

const closeBoxSlice = createSlice({
    name: 'closeBoxSlice',
    initialState,
    reducers: {
        setSelectedEmployee(state, action) {
            state.selectedEmployee = action.payload;
        },
    },
});

export const { setSelectedEmployee } = closeBoxSlice.actions;

export default closeBoxSlice.reducer;
