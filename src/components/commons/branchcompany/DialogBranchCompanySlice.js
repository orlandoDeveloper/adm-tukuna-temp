import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    empresaId: 0,
    sucursalId: 0,
    nombreEmresa: '',
    nombreSucursal: '',
    showModalEmpreSucur: true,
    isLoadingButton: false,
};

const dialogBranchCompanySlice = createSlice({
    name: 'dialogBranchCompany',
    initialState,
    reducers: {
        setEmpresaId(state, action) {
            state.empresaId = action.payload;
        },
        setSucursalId(state, action) {
            state.sucursalId = action.payload;
        },
        setNombreEmresa(state, action) {
            state.nombreEmresa = action.payload;
        },
        setNombreSucursal(state, action) {
            state.nombreSucursal = action.payload;
        },
        setShowModalEmpreSucur(state, action) {
            state.showModalEmpreSucur = action.payload;
        },
        setIsLoadingButton(state, action) {
            state.isLoadingButton = action.payload;
        },

    },
});

export const {
    setEmpresaId, setSucursalId, setNombreEmresa, setNombreSucursal, setShowModalEmpreSucur, setIsLoadingButton,
} = dialogBranchCompanySlice.actions;

export default dialogBranchCompanySlice.reducer;
