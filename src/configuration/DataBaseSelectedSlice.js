import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    selectDataBase: '',
};

const dataBaseSelectedSlice = createSlice({
    name: 'dataBaseSelected',
    initialState,
    reducers: {
        setSelectDataBase(state, action) {
            state.selectDataBase = action.payload;
        },
    },
});

export const {
    setSelectDataBase,
} = dataBaseSelectedSlice.actions;

export default dataBaseSelectedSlice.reducer;
