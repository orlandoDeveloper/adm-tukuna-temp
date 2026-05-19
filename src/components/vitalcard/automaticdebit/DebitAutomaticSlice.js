import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    dataDateDebits: {},
    openDialogFile: false,
};

const debitAutomaticSlice = createSlice({
    name: 'debitAutomatic',
    initialState,
    reducers: {
        setdataDateDebits(state, action) {
            state.dataDateDebits = action.payload;
        },
        setopenDialogFile(state, action) {
            state.openDialogFile = action.payload;
        },
    },
});

export const { setdataDateDebits, setopenDialogFile } = debitAutomaticSlice.actions;

export default debitAutomaticSlice.reducer;
