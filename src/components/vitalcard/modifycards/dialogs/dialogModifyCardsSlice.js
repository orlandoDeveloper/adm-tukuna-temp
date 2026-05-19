import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    selectedPlace: {},
};

const dialogModifyCardsSlice = createSlice({
    name: 'placeSlice',
    initialState,
    reducers: {
        setSelectedPlace(state, action) {
            state.selectedPlace = action.payload;
        },
    },
});

export const { selectedPlace } = dialogModifyCardsSlice.actions;

export default dialogModifyCardsSlice.reducer;
