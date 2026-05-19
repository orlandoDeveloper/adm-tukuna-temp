import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    empresaId: 0,
    empresaNombre: '',
    razonSocialEmpresa: '',
};

const dialogBusinessSlice = createSlice({
    name: 'dialogBusiness',
    initialState,
    reducers: {
        setEmpresaId(state, action) {
            state.empresaId = action.payload;
        },
        setEmpresaNombre(state, action) {
            state.empresaNombre = action.payload;
        },
        setRazonSocialEmpresa(state, action) {
            state.razonSocialEmpresa = action.payload;
        },
    },
});

export const { setEmpresaId, setEmpresaNombre, setRazonSocialEmpresa } = dialogBusinessSlice.actions;

export default dialogBusinessSlice.reducer;
