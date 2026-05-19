import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    numeroTarjetaR: '',
    identificacionR: '',
    type: '',
};

const ProcessShowSlice = createSlice({
    name: 'returnParamShow',
    initialState,
    reducers: {
        setNumeroTarjetaR(state, action) {
            state.numeroTarjetaR = action.payload;
        },
        setIdentificacionR(state, action) {
            state.identificacionR = action.payload;
        },
        setType(state, action) {
            state.type = action.payload;
        },
    },
});

export const { setNumeroTarjetaR, setIdentificacionR, setType } = ProcessShowSlice.actions;

export default ProcessShowSlice.reducer;
