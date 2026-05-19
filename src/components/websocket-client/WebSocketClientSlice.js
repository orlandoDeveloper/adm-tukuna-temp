import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    files: [],
    jsonResponse: undefined,
    isWaitingResponse: false,
};

const webSocketClientSlice = createSlice({
    name: 'webSocket',
    initialState,
    reducers: {
        setFiles(state, action) {
            state.files = action.payload;
        },
        setJsonResponse(state, action) {
            state.jsonResponse = action.payload;
        },
        setIsWaitingResponse(state, action) {
            state.isWaitingResponse = action.payload;
        },
    },
});

export const { setFiles, setIsWaitingResponse, setJsonResponse } = webSocketClientSlice.actions;

export default webSocketClientSlice.reducer;
