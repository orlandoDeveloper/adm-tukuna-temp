import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    allowedPages: [],
};

const webSocketClientSlice = createSlice({
    name: 'menu',
    initialState,
    reducers: {
        setAllowedPages(state, action) {
            state.allowedPages = action.payload;
        },
    },
});

export const { setAllowedPages } = webSocketClientSlice.actions;

export default webSocketClientSlice.reducer;
