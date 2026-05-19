import * as React from 'react';
import { useEffect, useState } from 'react';
import {
    Datagrid,
    ListContextProvider,
    TextField,
    Pagination, useTranslate, useNotify, Loading,
} from 'react-admin';
import {
    Button, Dialog, DialogContent, DialogTitle, Grid, TextField as TextFieldUi, DialogActions,
} from '@material-ui/core';

import keyBy from 'lodash/keyBy';
import {
    VITAL_CARD_PRC_IN_TF_PLAN_CUENTAS,
} from '../../../../api-router/api-router';
import { notifyLevel } from '../../../../configuration/commons';

const PlanCuentasDialog = ({
    openModal, closeModal, setObject,
}) => {
    const translate = useTranslate();
    const notify = useNotify();
    const user = JSON.parse(localStorage.getItem('user'));

    // Modal plan cuentas - Listado de plan cuentas
    const [planCuentaList, setPlanCuentaList] = useState([]);
    const [planCuentaSelectedID, setPlanCuentaSelectedID] = useState([]);
    const [planCuentaSelected, setPlanCuentaSelected] = useState({});

    // Modal plan cuentas - Buscador
    const [codigo, setCodigo] = useState(null);
    const [descripcion, setDescripcion] = useState(null);

    // Modal plan cuentas - Paginador
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(5);
    const [total, setTotal] = useState(0);

    // Modal plan cuentas - Controles visuales
    const [isEnabledSelect, setIsEnabledSelect] = useState(true);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (openModal) {
            getList();
        }
    }, [page, perPage, codigo, descripcion, openModal]);

    const getList = () => {
        const request = {};
        if (codigo) {
            request.cuenta = codigo;
        }
        if (descripcion) {
            request.descripcion = descripcion;
        }

        const filterString = JSON.stringify(request);
        const params = new URLSearchParams(
            {
                filter: filterString,
                page: page - 1,
                size: perPage,
            },
        );
        setLoading(true);
        fetch(`${VITAL_CARD_PRC_IN_TF_PLAN_CUENTAS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                setTotal(response.headers.get('size'));
                if (!response.ok) {
                    throw Error(response.statusText);
                }
                return response.json();
            })
            .then((json) => {
                setTotal(json.length);
                setPlanCuentaList(json.planCuentas);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const selectPlanCuenta = (event) => {
        setObject(planCuentaSelected);
        closeModal();
    };

    const onToggleItemTable = (id, event) => {
        const isSelected = planCuentaSelectedID.findIndex((data) => data === id) !== -1;
        if (isSelected) {
            const record = planCuentaSelectedID.filter((data) => data !== id);
            setPlanCuentaSelectedID(record);
            setIsEnabledSelect(true);
        } else {
            setPlanCuentaSelectedID([id]);
            const index = planCuentaList.findIndex((data) => data.id === id);
            setPlanCuentaSelected(planCuentaList[index]);
            setIsEnabledSelect(false);
        }
    };

    return <>
        <Dialog open={openModal} fullWidth maxWidth={'md'} onClose={closeModal}>
            <DialogTitle>{translate('intf.fields.planCuentas')}</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={6}>
                        <TextFieldUi label={translate('intf.fields.codigo')} size="small"
                            value ={codigo} onChange={(e) => setCodigo(e.target.value)} fullWidth/>
                    </Grid>
                    <Grid item md={6}>
                        <TextFieldUi label={translate('intf.fields.descripcion')} size="small"
                            value ={descripcion} onChange={(e) => setDescripcion(e.target.value)} fullWidth/>
                    </Grid>
                    <Grid item md={12}>
                        {
                            loading ? <Loading /> : <ListContextProvider value={{
                                data: keyBy(planCuentaList, 'id'),
                                ids: planCuentaList.map(({ id }) => id),
                                currentSort: { field: 'id', order: 'DESC' },
                                basePath: '/',
                                selectedIds: planCuentaSelectedID,
                            }}>
                                <Datagrid hasBulkActions={true} onToggleItem={onToggleItemTable}>
                                    <TextField source="codigo" label={translate('intf.fields.codigo')}/>
                                    <TextField source="descripcion" label={translate('intf.fields.descripcion')}/>
                                    <TextField source="posteo" label={translate('intf.fields.posteo')}/>
                                    <TextField source="moneda" label={translate('intf.fields.moneda')}/>
                                </Datagrid>
                                <Pagination
                                    page={page}
                                    perPage={perPage}
                                    setPage={setPage}
                                    total={total}
                                    setPerPage={setPerPage}
                                />
                            </ListContextProvider >}
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button type="button" color='primary' variant="contained" disabled={isEnabledSelect} onClick={selectPlanCuenta}>{translate('intf.actions.seleccionar')}</Button>
                <Button onClick={closeModal} variant="contained">{translate('intf.actions.cancelar')}</Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default PlanCuentasDialog;
