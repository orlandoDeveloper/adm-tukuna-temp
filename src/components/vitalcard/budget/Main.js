/**
 * Created by Patricio Martinez on 29/7/2021
 * Propouse:
 */

import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { SimpleForm, useRefresh } from 'react-admin';
import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import { setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';
import SelectArea from './SelectArea';
import BudgetList from './BudgetList';
import database from '../../../tools/bd-utils';

const Main = () => {
    const refresh = useRefresh();
    const dispatch = useDispatch();
    const [filterToBudget, setFilterToBudget] = useState(null);
    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);

    const componentCallback = (callback) => {
        refresh();
        setFilterToBudget({
            mes: callback.mes,
            anio: callback.anio,
            farmacia: callback.farmacia,
            capa: callback.capa,
            canal: callback.canal,
            empresa: idEmpresa,
            sucursal: idSucursal,
        });
        console.log(filterToBudget);
    };

    const onSelectBusinessAndSucursal = () => {
        dispatch(setShowModalEmpreSucur(false));
    };

    return (
        <>
            <DialogBranchCompany onLoadFarmacys={onSelectBusinessAndSucursal} />
            <SimpleForm toolbar={null} onSubmit={null}>
                <SelectArea seleccion={{
                    empresa: idEmpresa,
                    sucursal: idSucursal,
                }} componentCallback={componentCallback}
                />
            </SimpleForm>
            {
                filterToBudget ? <BudgetList filter={filterToBudget} /> : null
            }
        </>
    );
};
export default Main;
