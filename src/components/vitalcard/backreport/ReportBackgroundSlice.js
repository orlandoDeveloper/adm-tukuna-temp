import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    selectedAccount: {},
    selectedCompany: {},
};

const reportBackgroundSlice = createSlice({
    name: 'reportBackground',
    initialState,
    reducers: {
        setSelectedAccount(state, action) {
            state.selectedAccount = action.payload;
        },
        setSelectedCompany(state, action) {
            state.selectedCompany = action.payload;
        },
    },
});

export const { setSelectedAccount, setSelectedCompany } = reportBackgroundSlice.actions;

export default reportBackgroundSlice.reducer;
