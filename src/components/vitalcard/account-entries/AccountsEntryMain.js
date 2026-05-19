/**
 * Created by Patricio Martinez on 9/6/2021
 * Propouse: Funcionadliad para la consulta de asientos contables
 */

import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import { setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';
import HeaderAccountsEntryList from './HeaderAccountsEntryList';

const AccountsEntryMain = () => {
    const dispatch = useDispatch();
    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);
    const [empresa, setEmpresa] = useState(0);
    const [sucursal, setSucursal] = useState(0);

    const onSelectBusinessAndSucursal = () => {
        setEmpresa(idEmpresa);
        setSucursal(idSucursal);
        dispatch(setShowModalEmpreSucur(false));
    };

    useEffect(() => (() => {
        localStorage.removeItem('esquema');
        localStorage.removeItem('sucursal');
    }), []);

    return (
        <>
            <DialogBranchCompany onLoadFarmacys={onSelectBusinessAndSucursal}/>
            {
                empresa ? <HeaderAccountsEntryList selection={{ empresa, sucursal }} /> : null
            }
        </>
    );
};
export default AccountsEntryMain;
