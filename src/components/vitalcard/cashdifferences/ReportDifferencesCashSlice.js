import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    selectedEmployee: {},
};

const reportDifferenceCashSlice = createSlice({
    name: 'reportDifferenceCash',
    initialState,
    reducers: {
        setSelectedEmployee(state, action) {
            state.selectedEmployee = action.payload;
        },
    },
});

export const { setSelectedEmployee } = reportDifferenceCashSlice.actions;

export default reportDifferenceCashSlice.reducer;
