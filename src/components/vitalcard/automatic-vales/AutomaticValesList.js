/**
 * Created by Patricio Martinez on 1/6/2021
 * Propouse: funcionalidad migrada de vales automaticos
 */

import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRefresh } from 'react-admin';
import moment from 'moment';
import HeaderMaster from './HeaderMaster';
import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import { setIsLoadingButton, setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';
import simpleGet from '../../../services/simpleGet';
import { VITAL_CARD_PRC_FARMACIAS, VITAL_CARD_PRC_TIPOSVALES } from '../../../api-router/api-router';
import paramsExtension from '../../../tools/paramsExtension';
import EmployeeList from './EmployeeList';

const AutomaticValesList = () => {
    const dispatch = useDispatch();
    const refresh = useRefresh();
    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);
    const [vales, setVales] = useState([]);
    const [pharmacies, setPharmacies] = useState([]);
    const [query, setQuery] = useState(null);
    const [showButtonAdd, setShowButtonAdd] = useState(false);

    useEffect(() => {
        getVales();
        const today = new Date();
        const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        console.log(lastDayOfMonth);
    }, []);

    const getVales = () => {
        simpleGet(VITAL_CARD_PRC_TIPOSVALES).then((result) => {
            if (result.tiposVales?.length) {
                setVales(result.tiposVales);
            }
        }).catch((e) => {
            console.error(e);
        });
    };

    const onCallback = (props) => {
        refresh();
        if (props === null) {
            setShowButtonAdd(false);
        }
        // const newProps = { ...props, uuid: uuid() };
        setQuery(props);
    };

    const onSelectBusinessAndSucursal = () => {
        dispatch(setIsLoadingButton(true));
        const param = {
            empresa: idEmpresa,
            sucursal: idSucursal,
        };
        simpleGet(paramsExtension(VITAL_CARD_PRC_FARMACIAS, param)).then((result) => {
            dispatch(setIsLoadingButton(false));
            dispatch(setShowModalEmpreSucur(false));
            if (result.farmacias?.length) {
                setPharmacies(result.farmacias);
            }
        }).catch((e) => {
            console.error(e);
        });
    };

    const showButtonAddEmploye = (props) => {
        setShowButtonAdd(props);
    };

    useEffect(() => (() => {
        localStorage.removeItem('esquema');
        localStorage.removeItem('sucursal');
    }), []);

    const changePageStateLocal = (pageSate) => {
        console.log('PS->', pageSate);
        const refresh = { pageSate };
        const statePage = { pageSate };
        // setQuery(props);
        // props.changePageState(pageSate);
        // setDialogCreateState(statePage);
    };

    return (
        <>
            <DialogBranchCompany onLoadFarmacys={onSelectBusinessAndSucursal} />
            <HeaderMaster vales={vales} pharmacies={pharmacies} callback={onCallback} showButtonAdd={showButtonAdd} />
            {query !== null ? <EmployeeList query={query} showButtonAddEmploye={showButtonAddEmploye}
                changePageState={changePageStateLocal}/> : null }
        </>
    );
};
export default AutomaticValesList;
