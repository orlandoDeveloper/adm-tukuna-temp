import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    centroCostosId: 0,
};

const centroCostosSlice = createSlice({
    name: 'centroCostosSlice',
    initialState,
    reducers: {
        setCentroCostosSlice(state, action) {
            state.centroCostosId = action.payload;
        },
    },
});

export const { setCentroCostosSlice } = centroCostosSlice.actions;

export default centroCostosSlice.reducer;
