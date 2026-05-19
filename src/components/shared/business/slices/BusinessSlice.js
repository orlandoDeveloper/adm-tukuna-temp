import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    businessId: undefined,
};

const businessSlice = createSlice({
    name: 'businessSlice',
    initialState,
    reducers: {
        setBusinessSlice(state, action) {
            state.businessId = action.payload;
        },
    },
});

export const { setBusinessSlice } = businessSlice.actions;

export default businessSlice.reducer;
