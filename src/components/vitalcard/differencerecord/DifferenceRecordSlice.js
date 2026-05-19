import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    dataDateEmployes: {},

};

const differenceRecordSlice = createSlice({
    name: 'differentRecord',
    initialState,
    reducers: {
        setDataDateEmployes(state, action) {
            state.dataDateEmployes = action.payload;
        },

    },
});

export const { setDataDateEmployes } = differenceRecordSlice.actions;

export default differenceRecordSlice.reducer;
